// Hotel.js - Modelo de hotel

const { executeQuery, executeStoredProcedure } = require('../config/database');

class Hotel {
    /**
     * Buscar hotel por ID
     */
    static async findById(id) {
        try {
            const query = `
                SELECT 
                    h.*,
                    u.Nombre + ' ' + u.Apellido as UsuarioCreacionNombre
                FROM Hoteles h
                LEFT JOIN Usuarios u ON h.UsuarioCreacionID = u.UsuarioID
                WHERE h.HotelID = @id AND h.Activo = 1
            `;
            
            const result = await executeQuery(query, { id });
            
            if (result[0]) {
                // Parsear servicios si existen
                if (result[0].Servicios) {
                    try {
                        result[0].Servicios = JSON.parse(result[0].Servicios);
                    } catch (e) {
                        result[0].Servicios = [];
                    }
                } else {
                    result[0].Servicios = [];
                }
            }
            
            return result[0] || null;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Crear nuevo hotel
     */
    static async create(hotelData, userId) {
        try {
            const query = `
                INSERT INTO Hoteles (
                    Nombre, Descripcion, Ubicacion, Latitud, Longitud,
                    Categoria, PrecioMin, PrecioMax, Telefono, Email,
                    SitioWeb, ImagenURL, Servicios, Habitaciones,
                    CheckIn, CheckOut, Wifi, Parking, Piscina, Spa,
                    Gimnasio, Restaurante, UsuarioCreacionID
                ) VALUES (
                    @nombre, @descripcion, @ubicacion, @latitud, @longitud,
                    @categoria, @precioMin, @precioMax, @telefono, @email,
                    @sitioWeb, @imagenURL, @servicios, @habitaciones,
                    @checkIn, @checkOut, @wifi, @parking, @piscina, @spa,
                    @gimnasio, @restaurante, @usuarioCreacionID
                );
                SELECT SCOPE_IDENTITY() AS HotelID;
            `;

            const params = {
                nombre: hotelData.nombre,
                descripcion: hotelData.descripcion || null,
                ubicacion: hotelData.ubicacion,
                latitud: hotelData.latitud || null,
                longitud: hotelData.longitud || null,
                categoria: hotelData.categoria || null,
                precioMin: hotelData.precioMin || null,
                precioMax: hotelData.precioMax || null,
                telefono: hotelData.telefono || null,
                email: hotelData.email || null,
                sitioWeb: hotelData.sitioWeb || null,
                imagenURL: hotelData.imagenURL || null,
                servicios: hotelData.servicios ? JSON.stringify(hotelData.servicios) : null,
                habitaciones: hotelData.habitaciones || null,
                checkIn: hotelData.checkIn || null,
                checkOut: hotelData.checkOut || null,
                wifi: hotelData.wifi ? 1 : 0,
                parking: hotelData.parking ? 1 : 0,
                piscina: hotelData.piscina ? 1 : 0,
                spa: hotelData.spa ? 1 : 0,
                gimnasio: hotelData.gimnasio ? 1 : 0,
                restaurante: hotelData.restaurante ? 1 : 0,
                usuarioCreacionID: userId
            };

            const result = await executeQuery(query, params);
            return await this.findById(result[0].HotelID);
        } catch (error) {
            throw error;
        }
    }

    /**
     * Actualizar hotel
     */
    static async update(id, hotelData) {
        try {
            const updateFields = [];
            const params = { id };

            // Campos básicos
            const fields = [
                'nombre', 'descripcion', 'ubicacion', 'latitud', 'longitud',
                'categoria', 'precioMin', 'precioMax', 'telefono', 'email',
                'sitioWeb', 'imagenURL', 'habitaciones', 'checkIn', 'checkOut',
                'wifi', 'parking', 'piscina', 'spa', 'gimnasio', 'restaurante'
            ];

            fields.forEach(field => {
                if (hotelData[field] !== undefined) {
                    updateFields.push(`${field.charAt(0).toUpperCase() + field.slice(1)} = @${field}`);
                    params[field] = hotelData[field];
                }
            });

            // Servicios (JSON)
            if (hotelData.servicios !== undefined) {
                updateFields.push('Servicios = @servicios');
                params.servicios = hotelData.servicios ? JSON.stringify(hotelData.servicios) : null;
            }

            if (updateFields.length === 0) {
                return await this.findById(id);
            }

            updateFields.push('FechaActualizacion = GETDATE()');

            const query = `
                UPDATE Hoteles 
                SET ${updateFields.join(', ')}
                WHERE HotelID = @id;
                
                SELECT * FROM Hoteles WHERE HotelID = @id;
            `;

            const result = await executeQuery(query, params);
            
            // Parsear servicios en la respuesta
            if (result[0] && result[0].Servicios) {
                try {
                    result[0].Servicios = JSON.parse(result[0].Servicios);
                } catch (e) {
                    result[0].Servicios = [];
                }
            }
            
            return result[0];
        } catch (error) {
            throw error;
        }
    }

    /**
     * Eliminar hotel (soft delete)
     */
    static async delete(id) {
        try {
            const query = `
                UPDATE Hoteles 
                SET Activo = 0, FechaActualizacion = GETDATE()
                WHERE HotelID = @id
            `;
            
            await executeQuery(query, { id });
            return true;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener todos los hoteles
     */
    static async findAll(filters = {}) {
        try {
            let query = `
                SELECT 
                    HotelID, Nombre, Descripcion, Ubicacion, 
                    Categoria, PrecioMin, PrecioMax, ImagenURL,
                    Calificacion, Wifi, Parking, Piscina, Spa,
                    Gimnasio, Restaurante
                FROM Hoteles 
                WHERE Activo = 1
            `;
            
            const params = {};

            // Filtros
            if (filters.categoria) {
                query += ' AND Categoria = @categoria';
                params.categoria = filters.categoria;
            }

            if (filters.ubicacion) {
                query += ' AND Ubicacion LIKE @ubicacion';
                params.ubicacion = `%${filters.ubicacion}%`;
            }

            if (filters.precioMin !== undefined) {
                query += ' AND PrecioMin >= @precioMin';
                params.precioMin = filters.precioMin;
            }

            if (filters.precioMax !== undefined) {
                query += ' AND PrecioMax <= @precioMax';
                params.precioMax = filters.precioMax;
            }

            // Filtros de servicios
            if (filters.wifi) {
                query += ' AND Wifi = 1';
            }

            if (filters.parking) {
                query += ' AND Parking = 1';
            }

            if (filters.piscina) {
                query += ' AND Piscina = 1';
            }

            // Ordenamiento
            let orderBy = 'Nombre';
            if (filters.orderBy === 'precio') {
                orderBy = 'PrecioMin';
            } else if (filters.orderBy === 'calificacion') {
                orderBy = 'Calificacion DESC';
            }

            // Paginación
            const page = parseInt(filters.page) || 1;
            const limit = parseInt(filters.limit) || 20;
            const offset = (page - 1) * limit;

            query += ` ORDER BY ${orderBy} 
                      OFFSET ${offset} ROWS 
                      FETCH NEXT ${limit} ROWS ONLY`;

            const hoteles = await executeQuery(query, params);
            
            // Parsear servicios para cada hotel
            return hoteles.map(hotel => {
                if (hotel.Servicios) {
                    try {
                        hotel.Servicios = JSON.parse(hotel.Servicios);
                    } catch (e) {
                        hotel.Servicios = [];
                    }
                } else {
                    hotel.Servicios = [];
                }
                return hotel;
            });
        } catch (error) {
            throw error;
        }
    }

    /**
     * Buscar hoteles
     */
    static async search(searchTerm, filters = {}) {
        try {
            let query = `
                SELECT 
                    HotelID, Nombre, Descripcion, Ubicacion, 
                    Categoria, PrecioMin, PrecioMax, ImagenURL,
                    Calificacion
                FROM Hoteles
                WHERE Activo = 1
                AND (Nombre LIKE @search OR 
                     Descripcion LIKE @search OR 
                     Ubicacion LIKE @search)
            `;

            const params = { search: `%${searchTerm}%` };

            if (filters.categoria) {
                query += ' AND Categoria = @categoria';
                params.categoria = filters.categoria;
            }

            query += ' ORDER BY Calificacion DESC, Nombre';

            return await executeQuery(query, params);
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener hoteles por categoría
     */
    static async findByCategory(categoria) {
        try {
            const query = `
                SELECT 
                    HotelID, Nombre, Ubicacion, ImagenURL,
                    Calificacion, Categoria,
                    CONCAT('S/', PrecioMin, ' - S/', PrecioMax) as Precio
                FROM Hoteles
                WHERE Activo = 1 AND Categoria = @categoria
                ORDER BY Calificacion DESC
            `;

            return await executeQuery(query, { categoria });
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener hoteles destacados
     */
    static async getFeatured(limit = 6) {
        try {
            const query = `
                SELECT TOP ${limit}
                    HotelID, Nombre, Descripcion, Ubicacion, 
                    ImagenURL, Calificacion, Categoria,
                    CONCAT('S/', PrecioMin, ' - S/', PrecioMax) as Precio
                FROM Hoteles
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
    static async updateRating(hotelId, newRating) {
        try {
            const hotel = await this.findById(hotelId);
            if (!hotel) {
                throw new Error('Hotel no encontrado');
            }

            const totalCalificaciones = hotel.TotalCalificaciones + 1;
            const calificacion = (
                (hotel.Calificacion * hotel.TotalCalificaciones) + newRating
            ) / totalCalificaciones;

            const query = `
                UPDATE Hoteles 
                SET Calificacion = @calificacion,
                    TotalCalificaciones = @totalCalificaciones,
                    FechaActualizacion = GETDATE()
                WHERE HotelID = @hotelId
            `;

            await executeQuery(query, {
                hotelId,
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
                    SUM(CASE WHEN Categoria = '5 Estrellas' THEN 1 ELSE 0 END) as cinco_estrellas,
                    SUM(CASE WHEN Categoria = '4 Estrellas' THEN 1 ELSE 0 END) as cuatro_estrellas,
                    SUM(CASE WHEN Categoria = '3 Estrellas' THEN 1 ELSE 0 END) as tres_estrellas,
                    SUM(CASE WHEN Categoria = 'Boutique' THEN 1 ELSE 0 END) as boutique,
                    SUM(CASE WHEN Categoria = 'Económico' THEN 1 ELSE 0 END) as economicos,
                    AVG(Calificacion) as promedio_calificacion,
                    COUNT(CASE WHEN CAST(FechaCreacion AS DATE) = CAST(GETDATE() AS DATE) THEN 1 END) as nuevos_hoy
                FROM Hoteles
                WHERE Activo = 1
            `;

            const result = await executeQuery(query);
            return result[0];
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener hoteles por ubicación
     */
    static async findByLocation(lat, lng, radius = 10, limit = 20) {
        try {
            // Fórmula de Haversine para calcular distancia
            const query = `
                SELECT TOP ${limit}
                    HotelID, Nombre, Ubicacion, ImagenURL,
                    Calificacion, Categoria, Latitud, Longitud,
                    (6371 * ACOS(
                        COS(RADIANS(@lat)) * COS(RADIANS(Latitud)) * 
                        COS(RADIANS(Longitud) - RADIANS(@lng)) + 
                        SIN(RADIANS(@lat)) * SIN(RADIANS(Latitud))
                    )) as DistanciaKm
                FROM Hoteles
                WHERE Activo = 1 
                AND Latitud IS NOT NULL 
                AND Longitud IS NOT NULL
                HAVING (6371 * ACOS(
                    COS(RADIANS(@lat)) * COS(RADIANS(Latitud)) * 
                    COS(RADIANS(Longitud) - RADIANS(@lng)) + 
                    SIN(RADIANS(@lat)) * SIN(RADIANS(Latitud))
                )) <= @radius
                ORDER BY DistanciaKm
            `;

            return await executeQuery(query, { lat, lng, radius });
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Hotel;