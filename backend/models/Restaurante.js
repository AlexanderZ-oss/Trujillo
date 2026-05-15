// Restaurante.js - Modelo de restaurante

const { executeQuery } = require('../config/database');

class Restaurante {
    /**
     * Buscar restaurante por ID
     */
    static async findById(id) {
        try {
            const query = `
                SELECT 
                    r.*,
                    u.Nombre + ' ' + u.Apellido as UsuarioCreacionNombre
                FROM Restaurantes r
                LEFT JOIN Usuarios u ON r.UsuarioCreacionID = u.UsuarioID
                WHERE r.RestauranteID = @id AND r.Activo = 1
            `;
            
            const result = await executeQuery(query, { id });
            
            if (result[0]) {
                // Parsear especialidades si existen
                if (result[0].Especialidades) {
                    try {
                        result[0].Especialidades = JSON.parse(result[0].Especialidades);
                    } catch (e) {
                        result[0].Especialidades = [];
                    }
                } else {
                    result[0].Especialidades = [];
                }
            }
            
            return result[0] || null;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Crear nuevo restaurante
     */
    static async create(restauranteData, userId) {
        try {
            const query = `
                INSERT INTO Restaurantes (
                    Nombre, Descripcion, Ubicacion, Latitud, Longitud,
                    TipoCocina, PrecioPromedio, Telefono, Email,
                    SitioWeb, ImagenURL, Especialidades, Horario,
                    Capacidad, Reservas, Delivery, Takeaway, Terraza,
                    Estacionamiento, Wifi, UsuarioCreacionID
                ) VALUES (
                    @nombre, @descripcion, @ubicacion, @latitud, @longitud,
                    @tipoCocina, @precioPromedio, @telefono, @email,
                    @sitioWeb, @imagenURL, @especialidades, @horario,
                    @capacidad, @reservas, @delivery, @takeaway, @terraza,
                    @estacionamiento, @wifi, @usuarioCreacionID
                );
                SELECT SCOPE_IDENTITY() AS RestauranteID;
            `;

            const params = {
                nombre: restauranteData.nombre,
                descripcion: restauranteData.descripcion || null,
                ubicacion: restauranteData.ubicacion,
                latitud: restauranteData.latitud || null,
                longitud: restauranteData.longitud || null,
                tipoCocina: restauranteData.tipoCocina || null,
                precioPromedio: restauranteData.precioPromedio || null,
                telefono: restauranteData.telefono || null,
                email: restauranteData.email || null,
                sitioWeb: restauranteData.sitioWeb || null,
                imagenURL: restauranteData.imagenURL || null,
                especialidades: restauranteData.especialidades ? JSON.stringify(restauranteData.especialidades) : null,
                horario: restauranteData.horario || null,
                capacidad: restauranteData.capacidad || null,
                reservas: restauranteData.reservas ? 1 : 0,
                delivery: restauranteData.delivery ? 1 : 0,
                takeaway: restauranteData.takeaway ? 1 : 0,
                terraza: restauranteData.terraza ? 1 : 0,
                estacionamiento: restauranteData.estacionamiento ? 1 : 0,
                wifi: restauranteData.wifi ? 1 : 0,
                usuarioCreacionID: userId
            };

            const result = await executeQuery(query, params);
            return await this.findById(result[0].RestauranteID);
        } catch (error) {
            throw error;
        }
    }

    /**
     * Actualizar restaurante
     */
    static async update(id, restauranteData) {
        try {
            const updateFields = [];
            const params = { id };

            // Campos básicos
            const fields = [
                'nombre', 'descripcion', 'ubicacion', 'latitud', 'longitud',
                'tipoCocina', 'precioPromedio', 'telefono', 'email',
                'sitioWeb', 'imagenURL', 'horario', 'capacidad',
                'reservas', 'delivery', 'takeaway', 'terraza',
                'estacionamiento', 'wifi'
            ];

            fields.forEach(field => {
                if (restauranteData[field] !== undefined) {
                    const dbField = field.charAt(0).toUpperCase() + field.slice(1);
                    updateFields.push(`${dbField} = @${field}`);
                    params[field] = restauranteData[field];
                }
            });

            // Especialidades (JSON)
            if (restauranteData.especialidades !== undefined) {
                updateFields.push('Especialidades = @especialidades');
                params.especialidades = restauranteData.especialidades ? 
                    JSON.stringify(restauranteData.especialidades) : null;
            }

            if (updateFields.length === 0) {
                return await this.findById(id);
            }

            updateFields.push('FechaActualizacion = GETDATE()');

            const query = `
                UPDATE Restaurantes 
                SET ${updateFields.join(', ')}
                WHERE RestauranteID = @id;
                
                SELECT * FROM Restaurantes WHERE RestauranteID = @id;
            `;

            const result = await executeQuery(query, params);
            
            // Parsear especialidades en la respuesta
            if (result[0] && result[0].Especialidades) {
                try {
                    result[0].Especialidades = JSON.parse(result[0].Especialidades);
                } catch (e) {
                    result[0].Especialidades = [];
                }
            }
            
            return result[0];
        } catch (error) {
            throw error;
        }
    }

    /**
     * Eliminar restaurante (soft delete)
     */
    static async delete(id) {
        try {
            const query = `
                UPDATE Restaurantes 
                SET Activo = 0, FechaActualizacion = GETDATE()
                WHERE RestauranteID = @id
            `;
            
            await executeQuery(query, { id });
            return true;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener todos los restaurantes
     */
    static async findAll(filters = {}) {
        try {
            let query = `
                SELECT 
                    RestauranteID, Nombre, Descripcion, Ubicacion, 
                    TipoCocina, PrecioPromedio, ImagenURL,
                    Calificacion, Horario, Reservas, Delivery,
                    Takeaway, Terraza, Estacionamiento, Wifi
                FROM Restaurantes 
                WHERE Activo = 1
            `;
            
            const params = {};

            // Filtros
            if (filters.tipoCocina) {
                query += ' AND TipoCocina = @tipoCocina';
                params.tipoCocina = filters.tipoCocina;
            }

            if (filters.ubicacion) {
                query += ' AND Ubicacion LIKE @ubicacion';
                params.ubicacion = `%${filters.ubicacion}%`;
            }

            if (filters.reservas) {
                query += ' AND Reservas = 1';
            }

            if (filters.delivery) {
                query += ' AND Delivery = 1';
            }

            // Ordenamiento
            let orderBy = 'Nombre';
            if (filters.orderBy === 'calificacion') {
                orderBy = 'Calificacion DESC';
            }

            // Paginación
            const page = parseInt(filters.page) || 1;
            const limit = parseInt(filters.limit) || 20;
            const offset = (page - 1) * limit;

            query += ` ORDER BY ${orderBy} 
                      OFFSET ${offset} ROWS 
                      FETCH NEXT ${limit} ROWS ONLY`;

            const restaurantes = await executeQuery(query, params);
            
            // Parsear especialidades para cada restaurante
            return restaurantes.map(restaurante => {
                if (restaurante.Especialidades) {
                    try {
                        restaurante.Especialidades = JSON.parse(restaurante.Especialidades);
                    } catch (e) {
                        restaurante.Especialidades = [];
                    }
                } else {
                    restaurante.Especialidades = [];
                }
                return restaurante;
            });
        } catch (error) {
            throw error;
        }
    }

    /**
     * Buscar restaurantes
     */
    static async search(searchTerm, filters = {}) {
        try {
            let query = `
                SELECT 
                    RestauranteID, Nombre, Descripcion, Ubicacion, 
                    TipoCocina, PrecioPromedio, ImagenURL,
                    Calificacion
                FROM Restaurantes
                WHERE Activo = 1
                AND (Nombre LIKE @search OR 
                     Descripcion LIKE @search OR 
                     Ubicacion LIKE @search OR
                     TipoCocina LIKE @search)
            `;

            const params = { search: `%${searchTerm}%` };

            if (filters.tipoCocina) {
                query += ' AND TipoCocina = @tipoCocina';
                params.tipoCocina = filters.tipoCocina;
            }

            query += ' ORDER BY Calificacion DESC, Nombre';

            return await executeQuery(query, params);
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener restaurantes por tipo de cocina
     */
    static async findByTipoCocina(tipoCocina) {
        try {
            const query = `
                SELECT 
                    RestauranteID, Nombre, Ubicacion, ImagenURL,
                    Calificacion, TipoCocina, PrecioPromedio,
                    Horario
                FROM Restaurantes
                WHERE Activo = 1 AND TipoCocina = @tipoCocina
                ORDER BY Calificacion DESC
            `;

            return await executeQuery(query, { tipoCocina });
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener restaurantes destacados
     */
    static async getFeatured(limit = 6) {
        try {
            const query = `
                SELECT TOP ${limit}
                    RestauranteID, Nombre, Descripcion, Ubicacion, 
                    ImagenURL, Calificacion, TipoCocina, PrecioPromedio
                FROM Restaurantes
                WHERE Activo = 1 AND Calificacion >= 4.0
                ORDER BY Calificacion DESC, FechaCreacion DESC
            `;

            return await executeQuery(query);
        } catch (error) {
            throw error;
        }
    }

    /**
     * Actualizar calificación
     */
    static async updateRating(restauranteId, newRating) {
        try {
            const restaurante = await this.findById(restauranteId);
            if (!restaurante) {
                throw new Error('Restaurante no encontrado');
            }

            const totalCalificaciones = restaurante.TotalCalificaciones + 1;
            const calificacion = (
                (restaurante.Calificacion * restaurante.TotalCalificaciones) + newRating
            ) / totalCalificaciones;

            const query = `
                UPDATE Restaurantes 
                SET Calificacion = @calificacion,
                    TotalCalificaciones = @totalCalificaciones,
                    FechaActualizacion = GETDATE()
                WHERE RestauranteID = @restauranteId
            `;

            await executeQuery(query, {
                restauranteId,
                calificacion,
                totalCalificaciones
            });

            return { calificacion, totalCalificaciones };
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener estadísticas
     */
    static async getStatistics() {
        try {
            const query = `
                SELECT 
                    COUNT(*) as total,
                    SUM(CASE WHEN TipoCocina = 'Peruana' THEN 1 ELSE 0 END) as peruana,
                    SUM(CASE WHEN TipoCocina = 'Marina' THEN 1 ELSE 0 END) as marina,
                    SUM(CASE WHEN TipoCocina = 'Norteña' THEN 1 ELSE 0 END) as nortena,
                    SUM(CASE WHEN TipoCocina = 'Internacional' THEN 1 ELSE 0 END) as internacional,
                    SUM(CASE WHEN TipoCocina = 'Vegetariana' THEN 1 ELSE 0 END) as vegetariana,
                    SUM(CASE WHEN TipoCocina = 'Parrilla' THEN 1 ELSE 0 END) as parrilla,
                    AVG(Calificacion) as promedio_calificacion,
                    COUNT(CASE WHEN CAST(FechaCreacion AS DATE) = CAST(GETDATE() AS DATE) THEN 1 END) as nuevos_hoy
                FROM Restaurantes
                WHERE Activo = 1
            `;

            const result = await executeQuery(query);
            return result[0];
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Restaurante;