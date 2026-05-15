// restauranteController.js - Controlador de restaurantes

const Restaurante = require('../models/Restaurante');
const { validationResult } = require('express-validator');

/**
 * @swagger
 * components:
 *   schemas:
 *     Restaurante:
 *       type: object
 *       required:
 *         - nombre
 *         - ubicacion
 *       properties:
 *         restauranteID:
 *           type: integer
 *           description: ID autoincremental del restaurante
 *         nombre:
 *           type: string
 *           description: Nombre del restaurante
 *         descripcion:
 *           type: string
 *           description: Descripción del restaurante
 *         ubicacion:
 *           type: string
 *           description: Ubicación del restaurante
 *         tipoCocina:
 *           type: string
 *           description: Tipo de cocina
 *         precioPromedio:
 *           type: string
 *           description: Precio promedio por persona
 *         calificacion:
 *           type: number
 *           description: Calificación promedio
 *         especialidades:
 *           type: array
 *           items:
 *             type: string
 *           description: Lista de especialidades
 */

class RestauranteController {
    /**
     * @swagger
     * /api/restaurantes:
     *   get:
     *     summary: Obtener lista de restaurantes
     *     tags: [Restaurantes]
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
     *         name: tipoCocina
     *         schema:
     *           type: string
     *         description: Filtrar por tipo de cocina
     *       - in: query
     *         name: ubicacion
     *         schema:
     *           type: string
     *         description: Filtrar por ubicación
     *     responses:
     *       200:
     *         description: Lista de restaurantes
     */
    async getRestaurantes(req, res, next) {
        try {
            const filters = req.query;
            const restaurantes = await Restaurante.findAll(filters);
            
            res.json({
                success: true,
                data: restaurantes,
                count: restaurantes.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/restaurantes/{id}:
     *   get:
     *     summary: Obtener restaurante por ID
     *     tags: [Restaurantes]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID del restaurante
     *     responses:
     *       200:
     *         description: Datos del restaurante
     *       404:
     *         description: Restaurante no encontrado
     */
    async getRestauranteById(req, res, next) {
        try {
            const restaurante = await Restaurante.findById(req.params.id);
            if (!restaurante) {
                return res.status(404).json({
                    success: false,
                    message: 'Restaurante no encontrado'
                });
            }

            res.json({
                success: true,
                data: restaurante
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/restaurantes:
     *   post:
     *     summary: Crear nuevo restaurante
     *     tags: [Restaurantes]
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
     *               tipoCocina:
     *                 type: string
     *               precioPromedio:
     *                 type: string
     *               especialidades:
     *                 type: array
     *                 items:
     *                   type: string
     *     responses:
     *       201:
     *         description: Restaurante creado exitosamente
     *       400:
     *         description: Error en los datos de entrada
     *       401:
     *         description: No autorizado
     */
    async createRestaurante(req, res, next) {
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

            const restauranteData = req.body;
            const restaurante = await Restaurante.create(restauranteData, req.user.id);

            res.status(201).json({
                success: true,
                message: 'Restaurante creado exitosamente',
                data: restaurante
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/restaurantes/{id}:
     *   put:
     *     summary: Actualizar restaurante
     *     tags: [Restaurantes]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID del restaurante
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
     *               tipoCocina:
     *                 type: string
     *     responses:
     *       200:
     *         description: Restaurante actualizado exitosamente
     *       401:
     *         description: No autorizado
     *       404:
     *         description: Restaurante no encontrado
     */
    async updateRestaurante(req, res, next) {
        try {
            // Verificar permisos
            if (!['admin', 'editor'].includes(req.user.rol)) {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador o editor.'
                });
            }

            const restaurante = await Restaurante.findById(req.params.id);
            if (!restaurante) {
                return res.status(404).json({
                    success: false,
                    message: 'Restaurante no encontrado'
                });
            }

            const updatedRestaurante = await Restaurante.update(req.params.id, req.body);

            res.json({
                success: true,
                message: 'Restaurante actualizado exitosamente',
                data: updatedRestaurante
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/restaurantes/{id}:
     *   delete:
     *     summary: Eliminar restaurante
     *     tags: [Restaurantes]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID del restaurante
     *     responses:
     *       200:
     *         description: Restaurante eliminado exitosamente
     *       401:
     *         description: No autorizado (solo admin)
     *       404:
     *         description: Restaurante no encontrado
     */
    async deleteRestaurante(req, res, next) {
        try {
            // Verificar permisos (solo admin puede eliminar)
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            const restaurante = await Restaurante.findById(req.params.id);
            if (!restaurante) {
                return res.status(404).json({
                    success: false,
                    message: 'Restaurante no encontrado'
                });
            }

            await Restaurante.delete(req.params.id);

            res.json({
                success: true,
                message: 'Restaurante eliminado exitosamente'
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/restaurantes/search:
     *   get:
     *     summary: Buscar restaurantes
     *     tags: [Restaurantes]
     *     parameters:
     *       - in: query
     *         name: q
     *         required: true
     *         schema:
     *           type: string
     *         description: Término de búsqueda
     *       - in: query
     *         name: tipoCocina
     *         schema:
     *           type: string
     *         description: Filtrar por tipo de cocina
     *     responses:
     *       200:
     *         description: Resultados de búsqueda
     */
    async searchRestaurantes(req, res, next) {
        try {
            const { q, tipoCocina } = req.query;
            
            if (!q) {
                return res.status(400).json({
                    success: false,
                    message: 'Término de búsqueda requerido'
                });
            }

            const filters = {};
            if (tipoCocina) filters.tipoCocina = tipoCocina;

            const resultados = await Restaurante.search(q, filters);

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
     * /api/restaurantes/tipo/{tipoCocina}:
     *   get:
     *     summary: Obtener restaurantes por tipo de cocina
     *     tags: [Restaurantes]
     *     parameters:
     *       - in: path
     *         name: tipoCocina
     *         required: true
     *         schema:
     *           type: string
     *         description: Tipo de cocina
     *     responses:
     *       200:
     *         description: Restaurantes del tipo especificado
     */
    async getRestaurantesByTipoCocina(req, res, next) {
        try {
            const restaurantes = await Restaurante.findByTipoCocina(req.params.tipoCocina);

            res.json({
                success: true,
                data: restaurantes,
                count: restaurantes.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/restaurantes/destacados:
     *   get:
     *     summary: Obtener restaurantes destacados
     *     tags: [Restaurantes]
     *     parameters:
     *       - in: query
     *         name: limit
     *         schema:
     *           type: integer
     *         description: Cantidad de restaurantes a devolver
     *     responses:
     *       200:
     *         description: Restaurantes destacados
     */
    async getRestaurantesDestacados(req, res, next) {
        try {
            const limit = parseInt(req.query.limit) || 6;
            const restaurantes = await Restaurante.getFeatured(limit);

            res.json({
                success: true,
                data: restaurantes,
                count: restaurantes.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/restaurantes/estadisticas:
     *   get:
     *     summary: Obtener estadísticas de restaurantes
     *     tags: [Restaurantes]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Estadísticas de restaurantes
     *       401:
     *         description: No autorizado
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

            const estadisticas = await Restaurante.getStatistics();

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
     * /api/restaurantes/{id}/calificar:
     *   post:
     *     summary: Calificar restaurante
     *     tags: [Restaurantes]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID del restaurante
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
     *         description: Restaurante no encontrado
     */
    async calificarRestaurante(req, res, next) {
        try {
            const restauranteId = req.params.id;
            const { calificacion, comentario } = req.body;

            if (!calificacion || calificacion < 1 || calificacion > 5) {
                return res.status(400).json({
                    success: false,
                    message: 'La calificación debe estar entre 1 y 5'
                });
            }

            const restaurante = await Restaurante.findById(restauranteId);
            if (!restaurante) {
                return res.status(404).json({
                    success: false,
                    message: 'Restaurante no encontrado'
                });
            }

            // Actualizar calificación del restaurante
            const resultado = await Restaurante.updateRating(restauranteId, calificacion);

            // Guardar comentario si existe
            if (comentario) {
                console.log('Comentario para restaurante:', restauranteId, comentario);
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

    /**
     * @swagger
     * /api/restaurantes/{id}/reservar:
     *   post:
     *     summary: Reservar mesa en restaurante
     *     tags: [Restaurantes]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID del restaurante
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - fecha
     *               - hora
     *               - personas
     *             properties:
     *               fecha:
     *                 type: string
     *                 format: date
     *               hora:
     *                 type: string
     *                 format: time
     *               personas:
     *                 type: integer
     *               comentarios:
     *                 type: string
     *     responses:
     *       200:
     *         description: Reserva creada exitosamente
     *       400:
     *         description: Datos de reserva inválidos
     *       404:
     *         description: Restaurante no encontrado
     */
    async reservarMesa(req, res, next) {
        try {
            const restauranteId = req.params.id;
            const { fecha, hora, personas, comentarios } = req.body;

            // Validar datos de reserva
            if (!fecha || !hora || !personas) {
                return res.status(400).json({
                    success: false,
                    message: 'Fecha, hora y número de personas son requeridos'
                });
            }

            const restaurante = await Restaurante.findById(restauranteId);
            if (!restaurante) {
                return res.status(404).json({
                    success: false,
                    message: 'Restaurante no encontrado'
                });
            }

            // Verificar si el restaurante acepta reservas
            if (!restaurante.Reservas) {
                return res.status(400).json({
                    success: false,
                    message: 'Este restaurante no acepta reservas'
                });
            }

            // Aquí implementarías la lógica de reserva
            // Por ahora simulamos una reserva exitosa
            const codigoReserva = 'RES-' + Date.now().toString(36).toUpperCase();

            res.json({
                success: true,
                message: 'Reserva creada exitosamente',
                data: {
                    codigoReserva,
                    restaurante: restaurante.Nombre,
                    fecha,
                    hora,
                    personas,
                    estado: 'pendiente'
                }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new RestauranteController();