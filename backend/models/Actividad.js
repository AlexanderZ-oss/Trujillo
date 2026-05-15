// Actividad.js - Modelo de actividad

const { executeQuery } = require('../config/database');

class Actividad {
    /**
     * Buscar actividad por ID
     */
    static async findById(id) {
        try {
            const query = `
                SELECT 
                    a.*,
                    u.Nombre + ' ' + u.Apellido as UsuarioCreacionNombre
                FROM Actividades a
                LEFT JOIN Usuarios u ON a.UsuarioCreacionID = u.UsuarioID
                WHERE a.ActividadID = @id AND a.Activo = 1
            `;
            
            const result = await executeQuery(query, { id });
            return result[0] || null;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Crear nueva actividad
     */
    static async create(actividadData, userId) {
        try {
            const query = `
                INSERT INTO Actividades (
                    Titulo, Descripcion, Ubicacion, Latitud, Longitud,
                    Categoria, Mes, FechaEspecifica, HoraInicio, HoraFin,
                    Precio, ImagenURL, Organizador, Contacto, SitioWeb,
                    Detalles, Recomendaciones, EsGratuito, RequiereRegistro,
                    Cupos, CuposDisponibles, UsuarioCreacionID
                ) VALUES (
                    @titulo, @descripcion, @ubicacion, @latitud, @longitud,
                    @categoria, @mes, @fechaEspecifica, @horaInicio, @horaFin,
                    @precio, @imagenURL, @organizador, @contacto, @sitioWeb,
                    @detalles, @recomendaciones, @esGratuito, @requiereRegistro,
                    @cupos, @cuposDisponibles, @usuarioCreacionID
                );
                SELECT SCOPE_IDENTITY() AS ActividadID;
            `;

            const params = {
                titulo: actividadData.titulo,
                descripcion: actividadData.descripcion || null,
                ubicacion: actividadData.ubicacion,
                latitud: actividadData.latitud || null,
                longitud: actividadData.longitud || null,
                categoria: actividadData.categoria || null,
                mes: actividadData.mes || null,
                fechaEspecifica: actividadData.fechaEspecifica || null,
                horaInicio: actividadData.horaInicio || null,
                horaFin: actividadData.horaFin || null,
                precio: actividadData.precio || null,
                imagenURL: actividadData.imagenURL || null,
                organizador: actividadData.organizador || null,
                contacto: actividadData.contacto || null,
                sitioWeb: actividadData.sitioWeb || null,
                detalles: actividadData.detalles || null,
                recomendaciones: actividadData.recomendaciones || null,
                esGratuito: actividadData.esGratuito ? 1 : 0,
                requiereRegistro: actividadData.requiereRegistro ? 1 : 0,
                cupos: actividadData.cupos || null,
                cuposDisponibles: actividadData.cuposDisponibles || actividadData.cupos || null,
                usuarioCreacionID: userId
            };

            const result = await executeQuery(query, params);
            return await this.findById(result[0].ActividadID);
        } catch (error) {
            throw error;
        }
    }

    /**
     * Actualizar actividad
     */
    static async update(id, actividadData) {
        try {
            const updateFields = [];
            const params = { id };

            // Campos básicos
            const fields = [
                'titulo', 'descripcion', 'ubicacion', 'latitud', 'longitud',
                'categoria', 'mes', 'fechaEspecifica', 'horaInicio', 'horaFin',
                'precio', 'imagenURL', 'organizador', 'contacto', 'sitioWeb',
                'detalles', 'recomendaciones', 'esGratuito', 'requiereRegistro',
                'cupos', 'cuposDisponibles'
            ];

            fields.forEach(field => {
                if (actividadData[field] !== undefined) {
                    const dbField = field.charAt(0).toUpperCase() + field.slice(1);
                    updateFields.push(`${dbField} = @${field}`);
                    params[field] = actividadData[field];
                }
            });

            if (updateFields.length === 0) {
                return await this.findById(id);
            }

            updateFields.push('FechaActualizacion = GETDATE()');

            const query = `
                UPDATE Actividades 
                SET ${updateFields.join(', ')}
                WHERE ActividadID = @id;
                
                SELECT * FROM Actividades WHERE ActividadID = @id;
            `;

            const result = await executeQuery(query, params);
            return result[0];
        } catch (error) {
            throw error;
        }
    }

    /**
     * Eliminar actividad (soft delete)
     */
    static async delete(id) {
        try {
            const query = `
                UPDATE Actividades 
                SET Activo = 0, FechaActualizacion = GETDATE()
                WHERE ActividadID = @id
            `;
            
            await executeQuery(query, { id });
            return true;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener todas las actividades
     */
    static async findAll(filters = {}) {
        try {
            let query = `
                SELECT 
                    ActividadID, Titulo, Descripcion, Ubicacion, 
                    Categoria, Mes, FechaEspecifica, HoraInicio, HoraFin,
                    Precio, ImagenURL, EsGratuito, RequiereRegistro,
                    Cupos, CuposDisponibles, FechaCreacion
                FROM Actividades 
                WHERE Activo = 1
            `;
            
            const params = {};

            // Filtros
            if (filters.categoria) {
                query += ' AND Categoria = @categoria';
                params.categoria = filters.categoria;
            }

            if (filters.mes) {
                query += ' AND Mes = @mes';
                params.mes = filters.mes;
            }

            if (filters.fechaDesde) {
                query += ' AND (FechaEspecifica >= @fechaDesde OR Mes IS NOT NULL)';
                params.fechaDesde = filters.fechaDesde;
            }

            if (filters.fechaHasta) {
                query += ' AND (FechaEspecifica <= @fechaHasta OR Mes IS NOT NULL)';
                params.fechaHasta = filters.fechaHasta;
            }

            if (filters.gratuito !== undefined) {
                query += ' AND EsGratuito = @gratuito';
                params.gratuito = filters.gratuito ? 1 : 0;
            }

            // Ordenamiento
            let orderBy = 'FechaEspecifica DESC, Titulo';
            if (filters.orderBy === 'titulo') {
                orderBy = 'Titulo';
            } else if (filters.orderBy === 'categoria') {
                orderBy = 'Categoria, Titulo';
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
     * Buscar actividades
     */
    static async search(searchTerm, filters = {}) {
        try {
            let query = `
                SELECT 
                    ActividadID, Titulo, Descripcion, Ubicacion, 
                    Categoria, Mes, FechaEspecifica, Precio, ImagenURL
                FROM Actividades
                WHERE Activo = 1
                AND (Titulo LIKE @search OR 
                     Descripcion LIKE @search OR 
                     Ubicacion LIKE @search OR
                     Categoria LIKE @search)
            `;

            const params = { search: `%${searchTerm}%` };

            if (filters.categoria) {
                query += ' AND Categoria = @categoria';
                params.categoria = filters.categoria;
            }

            if (filters.mes) {
                query += ' AND Mes = @mes';
                params.mes = filters.mes;
            }

            query += ' ORDER BY FechaEspecifica DESC, Titulo';

            return await executeQuery(query, params);
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener actividades por mes
     */
    static async findByMonth(mes) {
        try {
            const query = `
                SELECT 
                    ActividadID, Titulo, Ubicacion, ImagenURL,
                    Categoria, FechaEspecifica, HoraInicio, Precio,
                    CASE 
                        WHEN FechaEspecifica IS NOT NULL THEN 
                            FORMAT(FechaEspecifica, 'dd MMM')
                        ELSE 
                            'Todo el mes'
                    END as FechaDisplay
                FROM Actividades
                WHERE Activo = 1 AND Mes = @mes
                ORDER BY 
                    CASE WHEN FechaEspecifica IS NOT NULL THEN 0 ELSE 1 END,
                    FechaEspecifica, Titulo
            `;

            return await executeQuery(query, { mes });
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener actividades por categoría
     */
    static async findByCategory(categoria) {
        try {
            const query = `
                SELECT 
                    ActividadID, Titulo, Descripcion, Ubicacion, 
                    ImagenURL, Categoria, FechaEspecifica, Precio
                FROM Actividades
                WHERE Activo = 1 AND Categoria = @categoria
                ORDER BY FechaEspecifica DESC, Titulo
            `;

            return await executeQuery(query, { categoria });
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener actividades próximas
     */
    static async getUpcoming(limit = 10) {
        try {
            const query = `
                SELECT TOP ${limit}
                    ActividadID, Titulo, Descripcion, Ubicacion, 
                    ImagenURL, Categoria, FechaEspecifica, HoraInicio,
                    Precio, EsGratuito
                FROM Actividades
                WHERE Activo = 1 
                AND (FechaEspecifica >= CAST(GETDATE() AS DATE) OR FechaEspecifica IS NULL)
                ORDER BY 
                    CASE WHEN FechaEspecifica IS NOT NULL THEN 0 ELSE 1 END,
                    FechaEspecifica, Titulo
            `;

            return await executeQuery(query);
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener actividades destacadas
     */
    static async getFeatured(limit = 6) {
        try {
            const query = `
                SELECT TOP ${limit}
                    ActividadID, Titulo, Descripcion, Ubicacion, 
                    ImagenURL, Categoria, FechaEspecifica, Precio
                FROM Actividades
                WHERE Activo = 1 
                AND FechaEspecifica >= CAST(GETDATE() AS DATE)
                ORDER BY FechaCreacion DESC
            `;

            return await executeQuery(query);
        } catch (error) {
            throw error;
        }
    }

    /**
     * Actualizar cupos disponibles
     */
    static async updateAvailability(actividadId, reservados) {
        try {
            const actividad = await this.findById(actividadId);
            if (!actividad) {
                throw new Error('Actividad no encontrada');
            }

            const nuevosCupos = actividad.CuposDisponibles - reservados;
            if (nuevosCupos < 0) {
                throw new Error('No hay cupos disponibles suficientes');
            }

            const query = `
                UPDATE Actividades 
                SET CuposDisponibles = @nuevosCupos,
                    FechaActualizacion = GETDATE()
                WHERE ActividadID = @actividadId
            `;

            await executeQuery(query, {
                actividadId,
                nuevosCupos
            });

            return nuevosCupos;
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
                    SUM(CASE WHEN Categoria = 'Festival' THEN 1 ELSE 0 END) as festivales,
                    SUM(CASE WHEN Categoria = 'Cultural' THEN 1 ELSE 0 END) as culturales,
                    SUM(CASE WHEN Categoria = 'Religioso' THEN 1 ELSE 0 END) as religiosos,
                    SUM(CASE WHEN Categoria = 'Deportivo' THEN 1 ELSE 0 END) as deportivos,
                    SUM(CASE WHEN Categoria = 'Musical' THEN 1 ELSE 0 END) as musicales,
                    SUM(CASE WHEN Categoria = 'Gastronómico' THEN 1 ELSE 0 END) as gastronomicos,
                    SUM(CASE WHEN EsGratuito = 1 THEN 1 ELSE 0 END) as gratuitos,
                    COUNT(CASE WHEN CAST(FechaCreacion AS DATE) = CAST(GETDATE() AS DATE) THEN 1 END) as nuevos_hoy
                FROM Actividades
                WHERE Activo = 1
            `;

            const result = await executeQuery(query);
            return result[0];
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener calendario de actividades
     */
    static async getCalendar(year, month) {
        try {
            const query = `
                SELECT 
                    ActividadID, Titulo, Categoria,
                    FechaEspecifica, HoraInicio, Ubicacion,
                    CASE 
                        WHEN DAY(FechaEspecifica) IS NOT NULL THEN DAY(FechaEspecifica)
                        ELSE NULL 
                    END as Dia
                FROM Actividades
                WHERE Activo = 1 
                AND (
                    (FechaEspecifica IS NOT NULL AND 
                     YEAR(FechaEspecifica) = @year AND 
                     MONTH(FechaEspecifica) = @month) OR
                    (Mes IS NOT NULL AND Mes = @monthName)
                )
                ORDER BY 
                    CASE WHEN FechaEspecifica IS NOT NULL THEN 0 ELSE 1 END,
                    FechaEspecifica, Titulo
            `;

            const monthNames = [
                'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
                'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
            ];
            const monthName = monthNames[month - 1];

            return await executeQuery(query, { year, month, monthName });
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Actividad;