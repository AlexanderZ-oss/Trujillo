// Diversion.js - Modelo de diversión

const { executeQuery } = require('../config/database');

class Diversion {
    /**
     * Buscar diversión por ID
     */
    static async findById(id) {
        try {
            const query = `
                SELECT 
                    d.*,
                    u.Nombre + ' ' + u.Apellido as UsuarioCreacionNombre
                FROM Diversion d
                LEFT JOIN Usuarios u ON d.UsuarioCreacionID = u.UsuarioID
                WHERE d.DiversionID = @id AND d.Activo = 1
            `;
            
            const result = await executeQuery(query, { id });
            
            if (result[0]) {
                // Parsear música y características si existen
                if (result[0].Musica) {
                    try {
                        result[0].Musica = JSON.parse(result[0].Musica);
                    } catch (e) {
                        result[0].Musica = [];
                    }
                } else {
                    result[0].Musica = [];
                }
                
                if (result[0].Caracteristicas) {
                    try {
                        result[0].Caracteristicas = JSON.parse(result[0].Caracteristicas);
                    } catch (e) {
                        result[0].Caracteristicas = [];
                    }
                } else {
                    result[0].Caracteristicas = [];
                }
                
                if (result[0].Artistas) {
                    try {
                        result[0].Artistas = JSON.parse(result[0].Artistas);
                    } catch (e) {
                        result[0].Artistas = [];
                    }
                } else {
                    result[0].Artistas = [];
                }
            }
            
            return result[0] || null;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Crear nueva diversión
     */
    static async create(diversionData, userId) {
        try {
            const query = `
                INSERT INTO Diversion (
                    Nombre, Descripcion, Ubicacion, Latitud, Longitud,
                    Tipo, Categoria, Horario, Precio, ImagenURL,
                    EdadMinima, Musica, Capacidad, Telefono, Email,
                    SitioWeb, Caracteristicas, FechaEvento, HoraEvento,
                    Artistas, UsuarioCreacionID
                ) VALUES (
                    @nombre, @descripcion, @ubicacion, @latitud, @longitud,
                    @tipo, @categoria, @horario, @precio, @imagenURL,
                    @edadMinima, @musica, @capacidad, @telefono, @email,
                    @sitioWeb, @caracteristicas, @fechaEvento, @horaEvento,
                    @artistas, @usuarioCreacionID
                );
                SELECT SCOPE_IDENTITY() AS DiversionID;
            `;

            const params = {
                nombre: diversionData.nombre,
                descripcion: diversionData.descripcion || null,
                ubicacion: diversionData.ubicacion,
                latitud: diversionData.latitud || null,
                longitud: diversionData.longitud || null,
                tipo: diversionData.tipo || null,
                categoria: diversionData.categoria || null,
                horario: diversionData.horario || null,
                precio: diversionData.precio || null,
                imagenURL: diversionData.imagenURL || null,
                edadMinima: diversionData.edadMinima || 18,
                musica: diversionData.musica ? JSON.stringify(diversionData.musica) : null,
                capacidad: diversionData.capacidad || null,
                telefono: diversionData.telefono || null,
                email: diversionData.email || null,
                sitioWeb: diversionData.sitioWeb || null,
                caracteristicas: diversionData.caracteristicas ? JSON.stringify(diversionData.caracteristicas) : null,
                fechaEvento: diversionData.fechaEvento || null,
                horaEvento: diversionData.horaEvento || null,
                artistas: diversionData.artistas ? JSON.stringify(diversionData.artistas) : null,
                usuarioCreacionID: userId
            };

            const result = await executeQuery(query, params);
            return await this.findById(result[0].DiversionID);
        } catch (error) {
            throw error;
        }
    }

    /**
     * Actualizar diversión
     */
    static async update(id, diversionData) {
        try {
            const updateFields = [];
            const params = { id };

            // Campos básicos
            const fields = [
                'nombre', 'descripcion', 'ubicacion', 'latitud', 'longitud',
                'tipo', 'categoria', 'horario', 'precio', 'imagenURL',
                'edadMinima', 'capacidad', 'telefono', 'email', 'sitioWeb',
                'fechaEvento', 'horaEvento'
            ];

            fields.forEach(field => {
                if (diversionData[field] !== undefined) {
                    const dbField = field.charAt(0).toUpperCase() + field.slice(1);
                    updateFields.push(`${dbField} = @${field}`);
                    params[field] = diversionData[field];
                }
            });

            // Campos JSON
            if (diversionData.musica !== undefined) {
                updateFields.push('Musica = @musica');
                params.musica = diversionData.musica ? JSON.stringify(diversionData.musica) : null;
            }

            if (diversionData.caracteristicas !== undefined) {
                updateFields.push('Caracteristicas = @caracteristicas');
                params.caracteristicas = diversionData.caracteristicas ? 
                    JSON.stringify(diversionData.caracteristicas) : null;
            }

            if (diversionData.artistas !== undefined) {
                updateFields.push('Artistas = @artistas');
                params.artistas = diversionData.artistas ? JSON.stringify(diversionData.artistas) : null;
            }

            if (updateFields.length === 0) {
                return await this.findById(id);
            }

            updateFields.push('FechaActualizacion = GETDATE()');

            const query = `
                UPDATE Diversion 
                SET ${updateFields.join(', ')}
                WHERE DiversionID = @id;
                
                SELECT * FROM Diversion WHERE DiversionID = @id;
            `;

            const result = await executeQuery(query, params);
            
            // Parsear campos JSON en la respuesta
            if (result[0]) {
                ['Musica', 'Caracteristicas', 'Artistas'].forEach(field => {
                    if (result[0][field]) {
                        try {
                            result[0][field] = JSON.parse(result[0][field]);
                        } catch (e) {
                            result[0][field] = [];
                        }
                    } else {
                        result[0][field] = [];
                    }
                });
            }
            
            return result[0];
        } catch (error) {
            throw error;
        }
    }

    /**
     * Eliminar diversión (soft delete)
     */
    static async delete(id) {
        try {
            const query = `
                UPDATE Diversion 
                SET Activo = 0, FechaActualizacion = GETDATE()
                WHERE DiversionID = @id
            `;
            
            await executeQuery(query, { id });
            return true;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener todas las diversiones
     */
    static async findAll(filters = {}) {
        try {
            let query = `
                SELECT 
                    DiversionID, Nombre, Descripcion, Ubicacion, 
                    Tipo, Categoria, Horario, Precio, ImagenURL,
                    EdadMinima, Capacidad, FechaEvento, HoraEvento
                FROM Diversion 
                WHERE Activo = 1
            `;
            
            const params = {};

            // Filtros
            if (filters.categoria) {
                query += ' AND Categoria = @categoria';
                params.categoria = filters.categoria;
            }

            if (filters.tipo) {
                query += ' AND Tipo = @tipo';
                params.tipo = filters.tipo;
            }

            if (filters.ubicacion) {
                query += ' AND Ubicacion LIKE @ubicacion';
                params.ubicacion = `%${filters.ubicacion}%`;
            }

            if (filters.fechaDesde) {
                query += ' AND (FechaEvento >= @fechaDesde OR FechaEvento IS NULL)';
                params.fechaDesde = filters.fechaDesde;
            }

            if (filters.fechaHasta) {
                query += ' AND (FechaEvento <= @fechaHasta OR FechaEvento IS NULL)';
                params.fechaHasta = filters.fechaHasta;
            }

            // Ordenamiento
            let orderBy = 'Categoria, Tipo, Nombre';
            if (filters.orderBy === 'fecha') {
                orderBy = 'FechaEvento DESC, Nombre';
            }

            // Paginación
            const page = parseInt(filters.page) || 1;
            const limit = parseInt(filters.limit) || 20;
            const offset = (page - 1) * limit;

            query += ` ORDER BY ${orderBy} 
                      OFFSET ${offset} ROWS 
                      FETCH NEXT ${limit} ROWS ONLY`;

            return await executeQuery(query, params);
        } catch (error) {
            throw error;
        }
    }

    /**
     * Buscar diversiones
     */
    static async search(searchTerm, filters = {}) {
        try {
            let query = `
                SELECT 
                    DiversionID, Nombre, Descripcion, Ubicacion, 
                    Tipo, Categoria, Horario, Precio, ImagenURL,
                    FechaEvento, HoraEvento
                FROM Diversion
                WHERE Activo = 1
                AND (Nombre LIKE @search OR 
                     Descripcion LIKE @search OR 
                     Ubicacion LIKE @search OR
                     Tipo LIKE @search)
            `;

            const params = { search: `%${searchTerm}%` };

            if (filters.categoria) {
                query += ' AND Categoria = @categoria';
                params.categoria = filters.categoria;
            }

            if (filters.tipo) {
                query += ' AND Tipo = @tipo';
                params.tipo = filters.tipo;
            }

            query += ' ORDER BY Categoria, Tipo, Nombre';

            return await executeQuery(query, params);
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener diversiones por categoría
     */
    static async findByCategory(categoria) {
        try {
            const query = `
                SELECT 
                    DiversionID, Nombre, Ubicacion, ImagenURL,
                    Tipo, Categoria, Horario, Precio, EdadMinima,
                    FechaEvento, HoraEvento
                FROM Diversion
                WHERE Activo = 1 AND Categoria = @categoria
                ORDER BY Tipo, Nombre
            `;

            return await executeQuery(query, { categoria });
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener diversiones por tipo
     */
    static async findByType(tipo) {
        try {
            const query = `
                SELECT 
                    DiversionID, Nombre, Ubicacion, ImagenURL,
                    Tipo, Categoria, Horario, Precio
                FROM Diversion
                WHERE Activo = 1 AND Tipo = @tipo
                ORDER BY Nombre
            `;

            return await executeQuery(query, { tipo });
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener eventos próximos
     */
    static async getUpcomingEvents(limit = 10) {
        try {
            const query = `
                SELECT TOP ${limit}
                    DiversionID, Nombre, Descripcion, Ubicacion, 
                    ImagenURL, Tipo, Categoria, FechaEvento, HoraEvento,
                    Precio, EdadMinima
                FROM Diversion
                WHERE Activo = 1 
                AND FechaEvento >= CAST(GETDATE() AS DATE)
                ORDER BY FechaEvento, HoraEvento, Nombre
            `;

            return await executeQuery(query);
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener eventos destacados
     */
    static async getFeatured(limit = 6) {
        try {
            const query = `
                SELECT TOP ${limit}
                    DiversionID, Nombre, Descripcion, Ubicacion, 
                    ImagenURL, Tipo, Categoria, FechaEvento, Precio
                FROM Diversion
                WHERE Activo = 1 
                AND FechaEvento >= CAST(GETDATE() AS DATE)
                ORDER BY FechaCreacion DESC
            `;

            return await executeQuery(query);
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
                    SUM(CASE WHEN Categoria = 'discotecas' THEN 1 ELSE 0 END) as discotecas,
                    SUM(CASE WHEN Categoria = 'bares' THEN 1 ELSE 0 END) as bares,
                    SUM(CASE WHEN Categoria = 'conciertos' THEN 1 ELSE 0 END) as conciertos,
                    SUM(CASE WHEN Categoria = 'eventos' THEN 1 ELSE 0 END) as eventos,
                    SUM(CASE WHEN Tipo = 'Discoteca' THEN 1 ELSE 0 END) as tipo_discoteca,
                    SUM(CASE WHEN Tipo = 'Bar' THEN 1 ELSE 0 END) as tipo_bar,
                    SUM(CASE WHEN Tipo = 'Concierto' THEN 1 ELSE 0 END) as tipo_concierto,
                    SUM(CASE WHEN Tipo = 'Festival' THEN 1 ELSE 0 END) as tipo_festival,
                    COUNT(CASE WHEN CAST(FechaCreacion AS DATE) = CAST(GETDATE() AS DATE) THEN 1 END) as nuevos_hoy,
                    COUNT(CASE WHEN FechaEvento >= CAST(GETDATE() AS DATE) THEN 1 END) as eventos_futuros
                FROM Diversion
                WHERE Activo = 1
            `;

            const result = await executeQuery(query);
            return result[0];
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener eventos por fecha
     */
    static async getByDate(date) {
        try {
            const query = `
                SELECT 
                    DiversionID, Nombre, Ubicacion, ImagenURL,
                    Tipo, Categoria, HoraEvento, Precio, EdadMinima,
                    Descripcion
                FROM Diversion
                WHERE Activo = 1 
                AND FechaEvento = @date
                ORDER BY HoraEvento, Tipo, Nombre
            `;

            return await executeQuery(query, { date });
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener eventos recurrentes (sin fecha específica)
     */
    static async getRecurrent() {
        try {
            const query = `
                SELECT 
                    DiversionID, Nombre, Ubicacion, ImagenURL,
                    Tipo, Categoria, Horario, Precio, EdadMinima
                FROM Diversion
                WHERE Activo = 1 
                AND FechaEvento IS NULL
                ORDER BY Categoria, Tipo, Nombre
            `;

            return await executeQuery(query);
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Diversion;