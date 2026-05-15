// actividadController.js - Controlador de actividades

const Actividad = require('../models/Actividad');
const { validationResult } = require('express-validator');

/**
 * @swagger
 * components:
 *   schemas:
 *     Actividad:
 *       type: object
 *       required:
 *         - titulo
 *         - ubicacion
 *       properties:
 *         actividadID:
 *           type: integer
 *           description: ID autoincremental de la actividad
 *         titulo:
 *           type: string
 *           description: Título de la actividad
 *         descripcion:
 *           type: string
 *           description: Descripción de la actividad
 *         ubicacion:
 *           type: string
 *           description: Ubicación de la actividad
 *         categoria:
 *           type: string
 *           description: Categoría de la actividad
 *         mes:
 *           type: string
 *           description: Mes de la actividad
 *         fechaEspecifica:
 *           type: string
 *           format: date
 *           description: Fecha específica de la actividad
 *         precio:
 *           type: string
 *           description: Precio de la actividad
 */

class ActividadController {
    /**
     * @swagger
     * /api/actividades:
     *   get:
     *     summary: Obtener lista de actividades
     *     tags: [Actividades]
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
     *         name: mes
     *         schema:
     *           type: string
     *         description: Filtrar por mes
     *     responses:
     *       200:
     *         description: Lista de actividades
     */
    async getActividades(req, res, next) {
        try {
            const filters = req.query;
            const actividades = await Actividad.findAll(filters);
            
            res.json({
                success: true,
                data: actividades,
                count: actividades.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/actividades/{id}:
     *   get:
     *     summary: Obtener actividad por ID
     *     tags: [Actividades]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID de la actividad
     *     responses:
     *       200:
     *         description: Datos de la actividad
     *       404:
     *         description: Actividad no encontrada
     */
    async getActividadById(req, res, next) {
        try {
            const actividad = await Actividad.findById(req.params.id);
            if (!actividad) {
                return res.status(404).json({
                    success: false,
                    message: 'Actividad no encontrada'
                });
            }

            res.json({
                success: true,
                data: actividad
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/actividades:
     *   post:
     *     summary: Crear nueva actividad
     *     tags: [Actividades]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - titulo
     *               - ubicacion
     *             properties:
     *               titulo:
     *                 type: string
     *               descripcion:
     *                 type: string
     *               ubicacion:
     *                 type: string
     *               categoria:
     *                 type: string
     *               mes:
     *                 type: string
     *               fechaEspecifica:
     *                 type: string
     *                 format: date
     *               precio:
     *                 type: string
     *     responses:
     *       201:
     *         description: Actividad creada exitosamente
     *       400:
     *         description: Error en los datos de entrada
     *       401:
     *         description: No autorizado
     */
    async createActividad(req, res, next) {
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

            const actividadData = req.body;
            const actividad = await Actividad.create(actividadData, req.user.id);

            res.status(201).json({
                success: true,
                message: 'Actividad creada exitosamente',
                data: actividad
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/actividades/{id}:
     *   put:
     *     summary: Actualizar actividad
     *     tags: [Actividades]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID de la actividad
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               titulo:
     *                 type: string
     *               descripcion:
     *                 type: string
     *               ubicacion:
     *                 type: string
     *               categoria:
     *                 type: string
     *     responses:
     *       200:
     *         description: Actividad actualizada exitosamente
     *       401:
     *         description: No autorizado
     *       404:
     *         description: Actividad no encontrada
     */
    async updateActividad(req, res, next) {
        try {
            // Verificar permisos
            if (!['admin', 'editor'].includes(req.user.rol)) {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador o editor.'
                });
            }

            const actividad = await Actividad.findById(req.params.id);
            if (!actividad) {
                return res.status(404).json({
                    success: false,
                    message: 'Actividad no encontrada'
                });
            }

            const updatedActividad = await Actividad.update(req.params.id, req.body);

            res.json({
                success: true,
                message: 'Actividad actualizada exitosamente',
                data: updatedActividad
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/actividades/{id}:
     *   delete:
     *     summary: Eliminar actividad
     *     tags: [Actividades]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID de la actividad
     *     responses:
     *       200:
     *         description: Actividad eliminada exitosamente
     *       401:
     *         description: No autorizado (solo admin)
     *       404:
     *         description: Actividad no encontrada
     */
    async deleteActividad(req, res, next) {
        try {
            // Verificar permisos (solo admin puede eliminar)
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            const actividad = await Actividad.findById(req.params.id);
            if (!actividad) {
                return res.status(404).json({
                    success: false,
                    message: 'Actividad no encontrada'
                });
            }

            await Actividad.delete(req.params.id);

            res.json({
                success: true,
                message: 'Actividad eliminada exitosamente'
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/actividades/search:
     *   get:
     *     summary: Buscar actividades
     *     tags: [Actividades]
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
     *         name: mes
     *         schema:
     *           type: string
     *         description: Filtrar por mes
     *     responses:
     *       200:
     *         description: Resultados de búsqueda
     */
    async searchActividades(req, res, next) {
        try {
            const { q, categoria, mes } = req.query;
            
            if (!q) {
                return res.status(400).json({
                    success: false,
                    message: 'Término de búsqueda requerido'
                });
            }

            const filters = {};
            if (categoria) filters.categoria = categoria;
            if (mes) filters.mes = mes;

            const resultados = await Actividad.search(q, filters);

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
     * /api/actividades/mes/{mes}:
     *   get:
     *     summary: Obtener actividades por mes
     *     tags: [Actividades]
     *     parameters:
     *       - in: path
     *         name: mes
     *         required: true
     *         schema:
     *           type: string
     *         description: Mes (enero, febrero, etc.)
     *     responses:
     *       200:
     *         description: Actividades del mes especificado
     */
    async getActividadesByMonth(req, res, next) {
        try {
            const actividades = await Actividad.findByMonth(req.params.mes);

            res.json({
                success: true,
                data: actividades,
                count: actividades.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/actividades/categoria/{categoria}:
     *   get:
     *     summary: Obtener actividades por categoría
     *     tags: [Actividades]
     *     parameters:
     *       - in: path
     *         name: categoria
     *         required: true
     *         schema:
     *           type: string
     *         description: Categoría de actividad
     *     responses:
     *       200:
     *         description: Actividades de la categoría especificada
     */
    async getActividadesByCategory(req, res, next) {
        try {
            const actividades = await Actividad.findByCategory(req.params.categoria);

            res.json({
                success: true,
                data: actividades,
                count: actividades.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/actividades/proximas:
     *   get:
     *     summary: Obtener actividades próximas
     *     tags: [Actividades]
     *     parameters:
     *       - in: query
     *         name: limit
     *         schema:
     *           type: integer
     *         description: Cantidad de actividades a devolver
     *     responses:
     *       200:
     *         description: Actividades próximas
     */
    async getActividadesProximas(req, res, next) {
        try {
            const limit = parseInt(req.query.limit) || 10;
            const actividades = await Actividad.getUpcoming(limit);

            res.json({
                success: true,
                data: actividades,
                count: actividades.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/actividades/destacadas:
     *   get:
     *     summary: Obtener actividades destacadas
     *     tags: [Actividades]
     *     parameters:
     *       - in: query
     *         name: limit
     *         schema:
     *           type: integer
     *         description: Cantidad de actividades a devolver
     *     responses:
     *       200:
     *         description: Actividades destacadas
     */
    async getActividadesDestacadas(req, res, next) {
        try {
            const limit = parseInt(req.query.limit) || 6;
            const actividades = await Actividad.getFeatured(limit);

            res.json({
                success: true,
                data: actividades,
                count: actividades.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/actividades/calendario/{year}/{month}:
     *   get:
     *     summary: Obtener calendario de actividades
     *     tags: [Actividades]
     *     parameters:
     *       - in: path
     *         name: year
     *         required: true
     *         schema:
     *           type: integer
     *         description: Año
     *       - in: path
     *         name: month
     *         required: true
     *         schema:
     *           type: integer
     *         description: Mes (1-12)
     *     responses:
     *       200:
     *         description: Calendario de actividades
     */
    async getCalendario(req, res, next) {
        try {
            const { year, month } = req.params;
            const actividades = await Actividad.getCalendar(parseInt(year), parseInt(month));

            res.json({
                success: true,
                data: actividades,
                count: actividades.length
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/actividades/estadisticas:
     *   get:
     *     summary: Obtener estadísticas de actividades
     *     tags: [Actividades]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Estadísticas de actividades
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

            const estadisticas = await Actividad.getStatistics();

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
     * /api/actividades/{id}/registrar:
     *   post:
     *     summary: Registrar en actividad
     *     tags: [Actividades]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID de la actividad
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
     *               comentarios:
     *                 type: string
     *     responses:
     *       200:
     *         description: Registro creado exitosamente
     *       400:
     *         description: No hay cupos disponibles
     *       404:
     *         description: Actividad no encontrada
     */
    async registrarActividad(req, res, next) {
        try {
            const actividadId = req.params.id;
            const { personas, comentarios } = req.body;

            if (!personas || personas < 1) {
                return res.status(400).json({
                    success: false,
                    message: 'Número de personas inválido'
                });
            }

            const actividad = await Actividad.findById(actividadId);
            if (!actividad) {
                return res.status(404).json({
                    success: false,
                    message: 'Actividad no encontrada'
                });
            }

            // Verificar si requiere registro
            if (!actividad.RequiereRegistro) {
                return res.status(400).json({
                    success: false,
                    message: 'Esta actividad no requiere registro'
                });
            }

            // Verificar cupos disponibles
            if (actividad.CuposDisponibles !== null && actividad.CuposDisponibles < personas) {
                return res.status(400).json({
                    success: false,
                    message: 'No hay cupos disponibles suficientes'
                });
            }

            // Actualizar cupos si es necesario
            if (actividad.CuposDisponibles !== null) {
                await Actividad.updateAvailability(actividadId, personas);
            }

            // Generar código de registro
            const codigoRegistro = 'REG-' + Date.now().toString(36).toUpperCase();

            res.json({
                success: true,
                message: 'Registro creado exitosamente',
                data: {
                    codigoRegistro,
                    actividad: actividad.Titulo,
                    personas,
                    estado: 'confirmado',
                    cuposRestantes: actividad.CuposDisponibles !== null ? 
                        actividad.CuposDisponibles - personas : null
                }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new ActividadController();