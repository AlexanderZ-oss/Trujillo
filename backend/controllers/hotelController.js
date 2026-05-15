// hotelController.js - Controlador de hoteles

const Hotel = require('../models/Hotel');
const { validationResult } = require('express-validator');

/**
 * @swagger
 * components:
 *   schemas:
 *     Hotel:
 *       type: object
 *       required:
 *         - nombre
 *         - ubicacion
 *       properties:
 *         hotelID:
 *           type: integer
 *           description: ID autoincremental del hotel
 *         nombre:
 *           type: string
 *           description: Nombre del hotel
 *         descripcion:
 *           type: string
 *           description: Descripción del hotel
 *         ubicacion:
 *           type: string
 *           description: Ubicación del hotel
 *         categoria:
 *           type: string
 *           description: Categoría del hotel
 *         precioMin:
 *           type: number
 *           description: Precio mínimo por noche
 *         precioMax:
 *           type: number
 *           description: Precio máximo por noche
 *         calificacion:
 *           type: number
 *           description: Calificación promedio
 *         servicios:
 *           type: array
 *           items:
 *             type: string
 *           description: Lista de servicios
 */

class HotelController {
    /**
     * @swagger
     * /api/hoteles:
     *   get:
     *     summary: Obtener lista de hoteles
     *     tags: [Hoteles]
     *     parameters:
     *       - in: query
     *         name: page
     *         schema:
     *           type: integer
     *         description: Número de página
     *       - in: query
     *         name: limit
     *         schema:
     *           type: integer
     *         description: Cantidad de items por página
     *       - in: query
     *         name: categoria
     *         schema:
     *           type: string
     *         description: Filtrar por categoría
     *       - in: query
     *         name: ubicacion
     *         schema:
     *           type: string
     *         description: Filtrar por ubicación
     *       - in: query
     *         name: precioMin
     *         schema:
     *           type: number
     *         description: Precio mínimo
     *       - in: query
     *         name: precioMax
     *         schema:
     *           type: number
     *         description: Precio máximo
     *     responses:
     *       200:
     *         description: Lista de hoteles
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                 data:
     *                   type: array
     *                   items:
     *                     $ref: '#/components/schemas/Hotel'
     */
    async getHoteles(req, res, next) {
        try {
            const filters = req.query;
            const hoteles = await Hotel.findAll(filters);
            
            res.json({
                success: true,
                data: hoteles,
                count: hoteles.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/hoteles/{id}:
     *   get:
     *     summary: Obtener hotel por ID
     *     tags: [Hoteles]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID del hotel
     *     responses:
     *       200:
     *         description: Datos del hotel
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Hotel'
     *       404:
     *         description: Hotel no encontrado
     */
    async getHotelById(req, res, next) {
        try {
            const hotel = await Hotel.findById(req.params.id);
            if (!hotel) {
                return res.status(404).json({
                    success: false,
                    message: 'Hotel no encontrado'
                });
            }

            res.json({
                success: true,
                data: hotel
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/hoteles:
     *   post:
     *     summary: Crear nuevo hotel
     *     tags: [Hoteles]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - nombre
     *               - ubicacion
     *             properties:
     *               nombre:
     *                 type: string
     *               descripcion:
     *                 type: string
     *               ubicacion:
     *                 type: string
     *               categoria:
     *                 type: string
     *               precioMin:
     *                 type: number
     *               precioMax:
     *                 type: number
     *               servicios:
     *                 type: array
     *                 items:
     *                   type: string
     *     responses:
     *       201:
     *         description: Hotel creado exitosamente
     *       400:
     *         description: Error en los datos de entrada
     *       401:
     *         description: No autorizado (solo admin/editor)
     */
    async createHotel(req, res, next) {
        try {
            // Verificar permisos
            if (!['admin', 'editor'].includes(req.user.rol)) {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador o editor.'
                });
            }

            // Validar datos de entrada
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    errors: errors.array()
                });
            }

            const hotelData = req.body;
            const hotel = await Hotel.create(hotelData, req.user.id);

            res.status(201).json({
                success: true,
                message: 'Hotel creado exitosamente',
                data: hotel
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/hoteles/{id}:
     *   put:
     *     summary: Actualizar hotel
     *     tags: [Hoteles]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID del hotel
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               nombre:
     *                 type: string
     *               descripcion:
     *                 type: string
     *               ubicacion:
     *                 type: string
     *               categoria:
     *                 type: string
     *     responses:
     *       200:
     *         description: Hotel actualizado exitosamente
     *       400:
     *         description: Error en los datos de entrada
     *       401:
     *         description: No autorizado
     *       404:
     *         description: Hotel no encontrado
     */
    async updateHotel(req, res, next) {
        try {
            // Verificar permisos
            if (!['admin', 'editor'].includes(req.user.rol)) {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador o editor.'
                });
            }

            const hotel = await Hotel.findById(req.params.id);
            if (!hotel) {
                return res.status(404).json({
                    success: false,
                    message: 'Hotel no encontrado'
                });
            }

            const updatedHotel = await Hotel.update(req.params.id, req.body);

            res.json({
                success: true,
                message: 'Hotel actualizado exitosamente',
                data: updatedHotel
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/hoteles/{id}:
     *   delete:
     *     summary: Eliminar hotel
     *     tags: [Hoteles]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID del hotel
     *     responses:
     *       200:
     *         description: Hotel eliminado exitosamente
     *       401:
     *         description: No autorizado (solo admin)
     *       404:
     *         description: Hotel no encontrado
     */
    async deleteHotel(req, res, next) {
        try {
            // Verificar permisos (solo admin puede eliminar)
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            const hotel = await Hotel.findById(req.params.id);
            if (!hotel) {
                return res.status(404).json({
                    success: false,
                    message: 'Hotel no encontrado'
                });
            }

            await Hotel.delete(req.params.id);

            res.json({
                success: true,
                message: 'Hotel eliminado exitosamente'
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/hoteles/search:
     *   get:
     *     summary: Buscar hoteles
     *     tags: [Hoteles]
     *     parameters:
     *       - in: query
     *         name: q
     *         required: true
     *         schema:
     *           type: string
     *         description: Término de búsqueda
     *       - in: query
     *         name: categoria
     *         schema:
     *           type: string
     *         description: Filtrar por categoría
     *     responses:
     *       200:
     *         description: Resultados de búsqueda
     */
    async searchHoteles(req, res, next) {
        try {
            const { q, categoria } = req.query;
            
            if (!q) {
                return res.status(400).json({
                    success: false,
                    message: 'Término de búsqueda requerido'
                });
            }

            const filters = {};
            if (categoria) filters.categoria = categoria;

            const resultados = await Hotel.search(q, filters);

            res.json({
                success: true,
                data: resultados,
                count: resultados.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/hoteles/categoria/{categoria}:
     *   get:
     *     summary: Obtener hoteles por categoría
     *     tags: [Hoteles]
     *     parameters:
     *       - in: path
     *         name: categoria
     *         required: true
     *         schema:
     *           type: string
     *         description: Categoría del hotel
     *     responses:
     *       200:
     *         description: Hoteles de la categoría especificada
     */
    async getHotelesByCategory(req, res, next) {
        try {
            const hoteles = await Hotel.findByCategory(req.params.categoria);

            res.json({
                success: true,
                data: hoteles,
                count: hoteles.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/hoteles/destacados:
     *   get:
     *     summary: Obtener hoteles destacados
     *     tags: [Hoteles]
     *     parameters:
     *       - in: query
     *         name: limit
     *         schema:
     *           type: integer
     *         description: Cantidad de hoteles a devolver
     *     responses:
     *       200:
     *         description: Hoteles destacados
     */
    async getHotelesDestacados(req, res, next) {
        try {
            const limit = parseInt(req.query.limit) || 6;
            const hoteles = await Hotel.getFeatured(limit);

            res.json({
                success: true,
                data: hoteles,
                count: hoteles.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/hoteles/ubicacion:
     *   get:
     *     summary: Obtener hoteles por ubicación
     *     tags: [Hoteles]
     *     parameters:
     *       - in: query
     *         name: lat
     *         required: true
     *         schema:
     *           type: number
     *         description: Latitud
     *       - in: query
     *         name: lng
     *         required: true
     *         schema:
     *           type: number
     *         description: Longitud
     *       - in: query
     *         name: radius
     *         schema:
     *           type: number
     *         description: Radio en kilómetros
     *     responses:
     *       200:
     *         description: Hoteles cercanos
     */
    async getHotelesByLocation(req, res, next) {
        try {
            const { lat, lng, radius = 10 } = req.query;

            if (!lat || !lng) {
                return res.status(400).json({
                    success: false,
                    message: 'Latitud y longitud son requeridas'
                });
            }

            const hoteles = await Hotel.findByLocation(
                parseFloat(lat),
                parseFloat(lng),
                parseFloat(radius)
            );

            res.json({
                success: true,
                data: hoteles,
                count: hoteles.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/hoteles/estadisticas:
     *   get:
     *     summary: Obtener estadísticas de hoteles
     *     tags: [Hoteles]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Estadísticas de hoteles
     *       401:
     *         description: No autorizado (solo admin/editor)
     */
    async getEstadisticas(req, res, next) {
        try {
            // Verificar permisos
            if (!['admin', 'editor'].includes(req.user.rol)) {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado'
                });
            }

            const estadisticas = await Hotel.getStatistics();

            res.json({
                success: true,
                data: estadisticas
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/hoteles/{id}/calificar:
     *   post:
     *     summary: Calificar hotel
     *     tags: [Hoteles]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID del hotel
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - calificacion
     *             properties:
     *               calificacion:
     *                 type: number
     *                 minimum: 1
     *                 maximum: 5
     *               comentario:
     *                 type: string
     *     responses:
     *       200:
     *         description: Calificación registrada
     *       400:
     *         description: Calificación inválida
     *       404:
     *         description: Hotel no encontrado
     */
    async calificarHotel(req, res, next) {
        try {
            const hotelId = req.params.id;
            const { calificacion, comentario } = req.body;

            if (!calificacion || calificacion < 1 || calificacion > 5) {
                return res.status(400).json({
                    success: false,
                    message: 'La calificación debe estar entre 1 y 5'
                });
            }

            const hotel = await Hotel.findById(hotelId);
            if (!hotel) {
                return res.status(404).json({
                    success: false,
                    message: 'Hotel no encontrado'
                });
            }

            // Actualizar calificación del hotel
            const resultado = await Hotel.updateRating(hotelId, calificacion);

            // Guardar comentario si existe
            if (comentario) {
                // Aquí podrías guardar el comentario en otra tabla
                console.log('Comentario para hotel:', hotelId, comentario);
            }

            res.json({
                success: true,
                message: 'Calificación registrada exitosamente',
                data: resultado
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new HotelController();