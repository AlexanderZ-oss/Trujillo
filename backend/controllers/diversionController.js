// diversionController.js - Controlador de diversión

const Diversion = require('../models/Diversion');
const { validationResult } = require('express-validator');

/**
 * @swagger
 * components:
 *   schemas:
 *     Diversion:
 *       type: object
 *       required:
 *         - nombre
 *         - ubicacion
 *       properties:
 *         diversionID:
 *           type: integer
 *           description: ID autoincremental de diversión
 *         nombre:
 *           type: string
 *           description: Nombre del lugar/evento
 *         descripcion:
 *           type: string
 *           description: Descripción
 *         ubicacion:
 *           type: string
 *           description: Ubicación
 *         tipo:
 *           type: string
 *           description: Tipo (Discoteca, Bar, Concierto, etc.)
 *         categoria:
 *           type: string
 *           description: Categoría (discotecas, bares, conciertos, eventos)
 *         precio:
 *           type: string
 *           description: Precio o rango de precios
 *         fechaEvento:
 *           type: string
 *           format: date
 *           description: Fecha del evento
 */

class DiversionController {
    /**
     * @swagger
     * /api/diversion:
     *   get:
     *     summary: Obtener lista de diversión
     *     tags: [Diversión]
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
     *         name: tipo
     *         schema:
     *           type: string
     *         description: Filtrar por tipo
     *     responses:
     *       200:
     *         description: Lista de diversión
     */
    async getDiversion(req, res, next) {
        try {
            const filters = req.query;
            const diversion = await Diversion.findAll(filters);
            
            res.json({
                success: true,
                data: diversion,
                count: diversion.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/diversion/{id}:
     *   get:
     *     summary: Obtener diversión por ID
     *     tags: [Diversión]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID de la diversión
     *     responses:
     *       200:
     *         description: Datos de la diversión
     *       404:
     *         description: Diversión no encontrada
     */
    async getDiversionById(req, res, next) {
        try {
            const diversion = await Diversion.findById(req.params.id);
            if (!diversion) {
                return res.status(404).json({
                    success: false,
                    message: 'Diversión no encontrada'
                });
            }

            res.json({
                success: true,
                data: diversion
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/diversion:
     *   post:
     *     summary: Crear nueva diversión
     *     tags: [Diversión]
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
     *               tipo:
     *                 type: string
     *               categoria:
     *                 type: string
     *               precio:
     *                 type: string
     *               fechaEvento:
     *                 type: string
     *                 format: date
     *     responses:
     *       201:
     *         description: Diversión creada exitosamente
     *       400:
     *         description: Error en los datos de entrada
     *       401:
     *         description: No autorizado
     */
    async createDiversion(req, res, next) {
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

            const diversionData = req.body;
            const diversion = await Diversion.create(diversionData, req.user.id);

            res.status(201).json({
                success: true,
                message: 'Diversión creada exitosamente',
                data: diversion
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/diversion/{id}:
     *   put:
     *     summary: Actualizar diversión
     *     tags: [Diversión]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID de la diversión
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
     *               tipo:
     *                 type: string
     *               categoria:
     *                 type: string
     *     responses:
     *       200:
     *         description: Diversión actualizada exitosamente
     *       401:
     *         description: No autorizado
     *       404:
     *         description: Diversión no encontrada
     */
    async updateDiversion(req, res, next) {
        try {
            // Verificar permisos
            if (!['admin', 'editor'].includes(req.user.rol)) {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador o editor.'
                });
            }

            const diversion = await Diversion.findById(req.params.id);
            if (!diversion) {
                return res.status(404).json({
                    success: false,
                    message: 'Diversión no encontrada'
                });
            }

            const updatedDiversion = await Diversion.update(req.params.id, req.body);

            res.json({
                success: true,
                message: 'Diversión actualizada exitosamente',
                data: updatedDiversion
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/diversion/{id}:
     *   delete:
     *     summary: Eliminar diversión
     *     tags: [Diversión]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID de la diversión
     *     responses:
     *       200:
     *         description: Diversión eliminada exitosamente
     *       401:
     *         description: No autorizado (solo admin)
     *       404:
     *         description: Diversión no encontrada
     */
    async deleteDiversion(req, res, next) {
        try {
            // Verificar permisos (solo admin puede eliminar)
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            const diversion = await Diversion.findById(req.params.id);
            if (!diversion) {
                return res.status(404).json({
                    success: false,
                    message: 'Diversión no encontrada'
                });
            }

            await Diversion.delete(req.params.id);

            res.json({
                success: true,
                message: 'Diversión eliminada exitosamente'
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/diversion/search:
     *   get:
     *     summary: Buscar diversión
     *     tags: [Diversión]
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
     *       - in: query
     *         name: tipo
     *         schema:
     *           type: string
     *         description: Filtrar por tipo
     *     responses:
     *       200:
     *         description: Resultados de búsqueda
     */
    async searchDiversion(req, res, next) {
        try {
            const { q, categoria, tipo } = req.query;
            
            if (!q) {
                return res.status(400).json({
                    success: false,
                    message: 'Término de búsqueda requerido'
                });
            }

            const filters = {};
            if (categoria) filters.categoria = categoria;
            if (tipo) filters.tipo = tipo;

            const resultados = await Diversion.search(q, filters);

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
     * /api/diversion/categoria/{categoria}:
     *   get:
     *     summary: Obtener diversión por categoría
     *     tags: [Diversión]
     *     parameters:
     *       - in: path
     *         name: categoria
     *         required: true
     *         schema:
     *           type: string
     *         description: Categoría (discotecas, bares, conciertos, eventos)
     *     responses:
     *       200:
     *         description: Diversión de la categoría especificada
     */
    async getDiversionByCategory(req, res, next) {
        try {
            const diversion = await Diversion.findByCategory(req.params.categoria);

            res.json({
                success: true,
                data: diversion,
                count: diversion.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/diversion/tipo/{tipo}:
     *   get:
     *     summary: Obtener diversión por tipo
     *     tags: [Diversión]
     *     parameters:
     *       - in: path
     *         name: tipo
     *         required: true
     *         schema:
     *           type: string
     *         description: Tipo (Discoteca, Bar, Concierto, etc.)
     *     responses:
     *       200:
     *         description: Diversión del tipo especificado
     */
    async getDiversionByType(req, res, next) {
        try {
            const diversion = await Diversion.findByType(req.params.tipo);

            res.json({
                success: true,
                data: diversion,
                count: diversion.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/diversion/eventos/proximos:
     *   get:
     *     summary: Obtener eventos próximos
     *     tags: [Diversión]
     *     parameters:
     *       - in: query
     *         name: limit
     *         schema:
     *           type: integer
     *         description: Cantidad de eventos a devolver
     *     responses:
     *       200:
     *         description: Eventos próximos
     */
    async getEventosProximos(req, res, next) {
        try {
            const limit = parseInt(req.query.limit) || 10;
            const eventos = await Diversion.getUpcomingEvents(limit);

            res.json({
                success: true,
                data: eventos,
                count: eventos.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/diversion/destacados:
     *   get:
     *     summary: Obtener diversión destacada
     *     tags: [Diversión]
     *     parameters:
     *       - in: query
     *         name: limit
     *         schema:
     *           type: integer
     *         description: Cantidad de items a devolver
     *     responses:
     *       200:
     *         description: Diversión destacada
     */
    async getDiversionDestacada(req, res, next) {
        try {
            const limit = parseInt(req.query.limit) || 6;
            const diversion = await Diversion.getFeatured(limit);

            res.json({
                success: true,
                data: diversion,
                count: diversion.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/diversion/fecha/{date}:
     *   get:
     *     summary: Obtener eventos por fecha
     *     tags: [Diversión]
     *     parameters:
     *       - in: path
     *         name: date
     *         required: true
     *         schema:
     *           type: string
     *           format: date
     *         description: Fecha (YYYY-MM-DD)
     *     responses:
     *       200:
     *         description: Eventos de la fecha especificada
     */
    async getEventosByDate(req, res, next) {
        try {
            const eventos = await Diversion.getByDate(req.params.date);

            res.json({
                success: true,
                data: eventos,
                count: eventos.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/diversion/recurrentes:
     *   get:
     *     summary: Obtener diversión recurrente
     *     tags: [Diversión]
     *     description: Obtiene lugares de diversión sin fecha específica (ej. discotecas, bares)
     *     responses:
     *       200:
     *         description: Diversión recurrente
     */
    async getDiversionRecurrente(req, res, next) {
        try {
            const diversion = await Diversion.getRecurrent();

            res.json({
                success: true,
                data: diversion,
                count: diversion.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/diversion/estadisticas:
     *   get:
     *     summary: Obtener estadísticas de diversión
     *     tags: [Diversión]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Estadísticas de diversión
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

            const estadisticas = await Diversion.getStatistics();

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
     * /api/diversion/{id}/reservar:
     *   post:
     *     summary: Reservar entrada/espacio
     *     tags: [Diversión]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID de la diversión
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - personas
     *             properties:
     *               personas:
     *                 type: integer
     *               fecha:
     *                 type: string
     *                 format: date
     *               hora:
     *                 type: string
     *                 format: time
     *               comentarios:
     *                 type: string
     *     responses:
     *       200:
     *         description: Reserva creada exitosamente
     *       400:
     *         description: Datos de reserva inválidos
     *       404:
     *         description: Diversión no encontrada
     */
    async reservarEntrada(req, res, next) {
        try {
            const diversionId = req.params.id;
            const { personas, fecha, hora, comentarios } = req.body;

            if (!personas || personas < 1) {
                return res.status(400).json({
                    success: false,
                    message: 'Número de personas inválido'
                });
            }

            const diversion = await Diversion.findById(diversionId);
            if (!diversion) {
                return res.status(404).json({
                    success: false,
                    message: 'Diversión no encontrada'
                });
            }

            // Verificar edad mínima
            const userAge = req.user.edad || 25; // Esto vendría del perfil del usuario
            if (userAge < diversion.EdadMinima) {
                return res.status(400).json({
                    success: false,
                    message: `Edad mínima requerida: ${diversion.EdadMinima} años`
                });
            }

            // Generar código de reserva
            const codigoReserva = 'EVT-' + Date.now().toString(36).toUpperCase();

            res.json({
                success: true,
                message: 'Reserva creada exitosamente',
                data: {
                    codigoReserva,
                    diversion: diversion.Nombre,
                    tipo: diversion.Tipo,
                    personas,
                    fecha: fecha || diversion.FechaEvento,
                    hora: hora || diversion.HoraEvento,
                    estado: 'pendiente',
                    precio: diversion.Precio
                }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new DiversionController();