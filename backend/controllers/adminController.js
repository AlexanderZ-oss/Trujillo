// adminController.js - Controlador de administración

const Usuario = require('../models/Usuario');
const Hotel = require('../models/Hotel');
const Restaurante = require('../models/Restaurante');
const Actividad = require('../models/Actividad');
const Diversion = require('../models/Diversion');
const { executeStoredProcedure } = require('../config/database');

/**
 * @swagger
 * tags:
 *   name: Administración
 *   description: Endpoints para administración del sistema
 */

class AdminController {
    /**
     * @swagger
     * /api/admin/dashboard:
     *   get:
     *     summary: Obtener estadísticas del dashboard
     *     tags: [Administración]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Estadísticas del sistema
     *       401:
     *         description: No autorizado (solo admin)
     */
    async getDashboardStats(req, res, next) {
        try {
            // Verificar permisos
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            // Obtener estadísticas generales
            const stats = await executeStoredProcedure('ObtenerEstadisticas');

            // Obtener estadísticas específicas
            const [usuariosStats, hotelesStats, restaurantesStats, actividadesStats, diversionStats] = await Promise.all([
                Usuario.getStatistics(),
                Hotel.getStatistics(),
                Restaurante.getStatistics(),
                Actividad.getStatistics(),
                Diversion.getStatistics()
            ]);

            res.json({
                success: true,
                data: {
                    general: stats[0],
                    usuarios: usuariosStats,
                    hoteles: hotelesStats,
                    restaurantes: restaurantesStats,
                    actividades: actividadesStats,
                    diversion: diversionStats
                }
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/admin/usuarios:
     *   get:
     *     summary: Obtener lista de usuarios (admin)
     *     tags: [Administración]
     *     security:
     *       - bearerAuth: []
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
     *         name: rol
     *         schema:
     *           type: string
     *         description: Filtrar por rol
     *       - in: query
     *         name: estado
     *         schema:
     *           type: string
     *         description: Filtrar por estado
     *       - in: query
     *         name: search
     *         schema:
     *           type: string
     *         description: Buscar por nombre, apellido o email
     *     responses:
     *       200:
     *         description: Lista de usuarios
     *       401:
     *         description: No autorizado (solo admin)
     */
    async getUsuarios(req, res, next) {
        try {
            // Verificar permisos
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            const filters = req.query;
            const [usuarios, total] = await Promise.all([
                Usuario.findAll(filters),
                Usuario.count(filters)
            ]);

            res.json({
                success: true,
                data: usuarios,
                pagination: {
                    page: parseInt(filters.page) || 1,
                    limit: parseInt(filters.limit) || 20,
                    total,
                    pages: Math.ceil(total / (parseInt(filters.limit) || 20))
                }
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/admin/usuarios/{id}:
     *   get:
     *     summary: Obtener usuario por ID (admin)
     *     tags: [Administración]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID del usuario
     *     responses:
     *       200:
     *         description: Datos del usuario
     *       401:
     *         description: No autorizado (solo admin)
     *       404:
     *         description: Usuario no encontrado
     */
    async getUsuarioById(req, res, next) {
        try {
            // Verificar permisos
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            const usuario = await Usuario.findById(req.params.id);
            if (!usuario) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }

            // Obtener actividad reciente
            const actividadReciente = await Usuario.getRecentActivity(req.params.id, 10);

            res.json({
                success: true,
                data: {
                    ...usuario,
                    actividadReciente
                }
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/admin/usuarios/{id}:
     *   put:
     *     summary: Actualizar usuario (admin)
     *     tags: [Administración]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID del usuario
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               nombre:
     *                 type: string
     *               apellido:
     *                 type: string
     *               telefono:
     *                 type: string
     *               fechaNacimiento:
     *                 type: string
     *                 format: date
     *               rol:
     *                 type: string
     *               estado:
     *                 type: string
     *               newsletter:
     *                 type: boolean
     *     responses:
     *       200:
     *         description: Usuario actualizado exitosamente
     *       401:
     *         description: No autorizado (solo admin)
     */
    async updateUsuario(req, res, next) {
        try {
            // Verificar permisos
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            const updatedUser = await Usuario.update(req.params.id, req.body);

            // Registrar actividad
            await executeStoredProcedure('RegistrarLogin', {
                UsuarioID: req.user.id,
                IPAddress: req.ip,
                UserAgent: req.headers['user-agent'],
                Accion: 'admin-update-user',
                Detalles: `Usuario ${req.params.id} actualizado por admin`,
                Exitoso: 1
            });

            res.json({
                success: true,
                message: 'Usuario actualizado exitosamente',
                data: updatedUser
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/admin/usuarios/{id}:
     *   delete:
     *     summary: Eliminar usuario (admin)
     *     tags: [Administración]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID del usuario
     *     responses:
     *       200:
     *         description: Usuario eliminado exitosamente
     *       401:
     *         description: No autorizado (solo admin)
     */
    async deleteUsuario(req, res, next) {
        try {
            // Verificar permisos
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            // No permitir eliminar a sí mismo
            if (parseInt(req.params.id) === req.user.id) {
                return res.status(400).json({
                    success: false,
                    message: 'No puedes eliminar tu propia cuenta'
                });
            }

            await Usuario.delete(req.params.id);

            // Registrar actividad
            await executeStoredProcedure('RegistrarLogin', {
                UsuarioID: req.user.id,
                IPAddress: req.ip,
                UserAgent: req.headers['user-agent'],
                Accion: 'admin-delete-user',
                Detalles: `Usuario ${req.params.id} eliminado por admin`,
                Exitoso: 1
            });

            res.json({
                success: true,
                message: 'Usuario eliminado exitosamente'
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/admin/usuarios/{id}/reset-password:
     *   post:
     *     summary: Resetear contraseña de usuario (admin)
     *     tags: [Administración]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: integer
     *         description: ID del usuario
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - newPassword
     *             properties:
     *               newPassword:
     *                 type: string
     *     responses:
     *       200:
     *         description: Contraseña reseteada exitosamente
     *       401:
     *         description: No autorizado (solo admin)
     */
    async resetUserPassword(req, res, next) {
        try {
            // Verificar permisos
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            const { newPassword } = req.body;
            
            if (!newPassword || newPassword.length < 6) {
                return res.status(400).json({
                    success: false,
                    message: 'La contraseña debe tener al menos 6 caracteres'
                });
            }

            await Usuario.updatePassword(req.params.id, newPassword);

            // Registrar actividad
            await executeStoredProcedure('RegistrarLogin', {
                UsuarioID: req.user.id,
                IPAddress: req.ip,
                UserAgent: req.headers['user-agent'],
                Accion: 'admin-reset-password',
                Detalles: `Contraseña de usuario ${req.params.id} reseteada por admin`,
                Exitoso: 1
            });

            res.json({
                success: true,
                message: 'Contraseña reseteada exitosamente'
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/admin/logs:
     *   get:
     *     summary: Obtener logs de acceso
     *     tags: [Administración]
     *     security:
     *       - bearerAuth: []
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
     *         name: usuarioID
     *         schema:
     *           type: integer
     *         description: Filtrar por ID de usuario
     *       - in: query
     *         name: accion
     *         schema:
     *           type: string
     *         description: Filtrar por acción
     *       - in: query
     *         name: fechaDesde
     *         schema:
     *           type: string
     *           format: date
     *         description: Filtrar desde fecha
     *       - in: query
     *         name: fechaHasta
     *         schema:
     *           type: string
     *           format: date
     *         description: Filtrar hasta fecha
     *     responses:
     *       200:
     *         description: Logs de acceso
     *       401:
     *         description: No autorizado (solo admin)
     */
    async getLogs(req, res, next) {
        try {
            // Verificar permisos
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            const { page = 1, limit = 50, usuarioID, accion, fechaDesde, fechaHasta } = req.query;
            const offset = (page - 1) * limit;

            let query = `
                SELECT 
                    l.*,
                    u.Nombre + ' ' + u.Apellido as UsuarioNombre,
                    u.Email as UsuarioEmail
                FROM LogsAcceso l
                LEFT JOIN Usuarios u ON l.UsuarioID = u.UsuarioID
                WHERE 1=1
            `;

            const params = {};

            if (usuarioID) {
                query += ' AND l.UsuarioID = @usuarioID';
                params.usuarioID = parseInt(usuarioID);
            }

            if (accion) {
                query += ' AND l.Accion LIKE @accion';
                params.accion = `%${accion}%`;
            }

            if (fechaDesde) {
                query += ' AND CAST(l.Fecha AS DATE) >= @fechaDesde';
                params.fechaDesde = fechaDesde;
            }

            if (fechaHasta) {
                query += ' AND CAST(l.Fecha AS DATE) <= @fechaHasta';
                params.fechaHasta = fechaHasta;
            }

            query += ` ORDER BY l.Fecha DESC 
                      OFFSET ${offset} ROWS 
                      FETCH NEXT ${limit} ROWS ONLY`;

            // Contar total
            let countQuery = `
                SELECT COUNT(*) as total 
                FROM LogsAcceso l
                WHERE 1=1
            `;

            if (usuarioID) countQuery += ' AND l.UsuarioID = @usuarioID';
            if (accion) countQuery += ' AND l.Accion LIKE @accion';
            if (fechaDesde) countQuery += ' AND CAST(l.Fecha AS DATE) >= @fechaDesde';
            if (fechaHasta) countQuery += ' AND CAST(l.Fecha AS DATE) <= @fechaHasta';

            const { executeQuery } = require('../config/database');
            const [logs, totalResult] = await Promise.all([
                executeQuery(query, params),
                executeQuery(countQuery, params)
            ]);

            const total = totalResult[0].total;

            res.json({
                success: true,
                data: logs,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / parseInt(limit))
                }
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/admin/backup:
     *   post:
     *     summary: Crear backup de la base de datos
     *     tags: [Administración]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Backup creado exitosamente
     *       401:
     *         description: No autorizado (solo admin)
     */
    async createBackup(req, res, next) {
        try {
            // Verificar permisos
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            // En una implementación real, aquí se ejecutaría el comando de backup
            // Por ahora simulamos la creación del backup
            const backupFileName = `backup_${new Date().toISOString().replace(/[:.]/g, '-')}.bak`;

            // Registrar actividad
            await executeStoredProcedure('RegistrarLogin', {
                UsuarioID: req.user.id,
                IPAddress: req.ip,
                UserAgent: req.headers['user-agent'],
                Accion: 'create-backup',
                Detalles: `Backup creado: ${backupFileName}`,
                Exitoso: 1
            });

            res.json({
                success: true,
                message: 'Backup creado exitosamente',
                data: {
                    fileName: backupFileName,
                    timestamp: new Date().toISOString(),
                    size: 'Simulado'
                }
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/admin/system-info:
     *   get:
     *     summary: Obtener información del sistema
     *     tags: [Administración]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Información del sistema
     *       401:
     *         description: No autorizado (solo admin)
     */
    async getSystemInfo(req, res, next) {
        try {
            // Verificar permisos
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            const { executeQuery } = require('../config/database');
            
            // Obtener información de la base de datos
            const dbInfo = await executeQuery(`
                SELECT 
                    DB_NAME() as databaseName,
                    @@VERSION as sqlVersion,
                    (SELECT COUNT(*) FROM sys.tables) as tableCount,
                    (SELECT SUM(row_count) FROM sys.dm_db_partition_stats WHERE index_id IN (0,1)) as totalRows
            `);

            // Información del servidor
            const systemInfo = {
                nodeVersion: process.version,
                platform: process.platform,
                memoryUsage: process.memoryUsage(),
                uptime: process.uptime(),
                environment: process.env.NODE_ENV || 'development',
                database: dbInfo[0]
            };

            res.json({
                success: true,
                data: systemInfo
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/admin/search:
     *   get:
     *     summary: Buscar contenido en todo el sistema
     *     tags: [Administración]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: q
     *         required: true
     *         schema:
     *           type: string
     *         description: Término de búsqueda
     *       - in: query
     *         name: tipo
     *         schema:
     *           type: string
     *         description: Tipo de contenido (hoteles, restaurantes, actividades, diversion, usuarios)
     *     responses:
     *       200:
     *         description: Resultados de búsqueda
     *       401:
     *         description: No autorizado (solo admin)
     */
    async searchAll(req, res, next) {
        try {
            // Verificar permisos
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            const { q, tipo } = req.query;

            if (!q) {
                return res.status(400).json({
                    success: false,
                    message: 'Término de búsqueda requerido'
                });
            }

            const resultados = [];

            // Buscar en usuarios
            if (!tipo || tipo === 'usuarios') {
                const usuarios = await Usuario.search(q);
                resultados.push(...usuarios.map(u => ({
                    tipo: 'usuario',
                    id: u.UsuarioID,
                    nombre: `${u.Nombre} ${u.Apellido}`,
                    email: u.Email,
                    rol: u.Rol,
                    estado: u.Estado
                })));
            }

            // Buscar en hoteles
            if (!tipo || tipo === 'hoteles') {
                const hoteles = await Hotel.search(q);
                resultados.push(...hoteles.map(h => ({
                    tipo: 'hotel',
                    id: h.HotelID,
                    nombre: h.Nombre,
                    ubicacion: h.Ubicacion,
                    categoria: h.Categoria,
                    calificacion: h.Calificacion
                })));
            }

            // Buscar en restaurantes
            if (!tipo || tipo === 'restaurantes') {
                const restaurantes = await Restaurante.search(q);
                resultados.push(...restaurantes.map(r => ({
                    tipo: 'restaurante',
                    id: r.RestauranteID,
                    nombre: r.Nombre,
                    ubicacion: r.Ubicacion,
                    tipoCocina: r.TipoCocina,
                    calificacion: r.Calificacion
                })));
            }

            // Buscar en actividades
            if (!tipo || tipo === 'actividades') {
                const actividades = await Actividad.search(q);
                resultados.push(...actividades.map(a => ({
                    tipo: 'actividad',
                    id: a.ActividadID,
                    nombre: a.Titulo,
                    ubicacion: a.Ubicacion,
                    categoria: a.Categoria,
                    fecha: a.FechaEspecifica || a.Mes
                })));
            }

            // Buscar en diversión
            if (!tipo || tipo === 'diversion') {
                const diversion = await Diversion.search(q);
                resultados.push(...diversion.map(d => ({
                    tipo: 'diversion',
                    id: d.DiversionID,
                    nombre: d.Nombre,
                    ubicacion: d.Ubicacion,
                    tipo: d.Tipo,
                    categoria: d.Categoria
                })));
            }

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
     * /api/admin/bulk-action:
     *   post:
     *     summary: Ejecutar acción masiva
     *     tags: [Administración]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - action
     *               - ids
     *             properties:
     *               action:
     *                 type: string
     *                 enum: [activate, deactivate, delete]
     *               ids:
     *                 type: array
     *                 items:
     *                   type: integer
     *               type:
     *                 type: string
     *                 enum: [usuarios, hoteles, restaurantes, actividades, diversion]
     *     responses:
     *       200:
     *         description: Acción masiva ejecutada
     *       401:
     *         description: No autorizado (solo admin)
     */
    async bulkAction(req, res, next) {
        try {
            // Verificar permisos
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            const { action, ids, type } = req.body;

            if (!action || !ids || !Array.isArray(ids) || ids.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Acción y lista de IDs requeridas'
                });
            }

            let results = [];
            let model;

            // Seleccionar modelo según tipo
            switch (type) {
                case 'usuarios':
                    model = Usuario;
                    break;
                case 'hoteles':
                    model = Hotel;
                    break;
                case 'restaurantes':
                    model = Restaurante;
                    break;
                case 'actividades':
                    model = Actividad;
                    break;
                case 'diversion':
                    model = Diversion;
                    break;
                default:
                    return res.status(400).json({
                        success: false,
                        message: 'Tipo no válido'
                    });
            }

            // Ejecutar acción para cada ID
            for (const id of ids) {
                try {
                    let result;
                    
                    switch (action) {
                        case 'activate':
                            result = await model.update(id, { estado: 'activo' });
                            break;
                        case 'deactivate':
                            result = await model.update(id, { estado: 'inactivo' });
                            break;
                        case 'delete':
                            result = await model.delete(id);
                            break;
                        default:
                            throw new Error('Acción no válida');
                    }

                    results.push({
                        id,
                        success: true,
                        result
                    });
                } catch (error) {
                    results.push({
                        id,
                        success: false,
                        error: error.message
                    });
                }
            }

            // Registrar actividad
            await executeStoredProcedure('RegistrarLogin', {
                UsuarioID: req.user.id,
                IPAddress: req.ip,
                UserAgent: req.headers['user-agent'],
                Accion: 'bulk-action',
                Detalles: `Acción masiva: ${action} en ${type} (${ids.length} items)`,
                Exitoso: 1
            });

            res.json({
                success: true,
                message: `Acción ${action} ejecutada en ${results.length} items`,
                data: {
                    total: results.length,
                    successful: results.filter(r => r.success).length,
                    failed: results.filter(r => !r.success).length,
                    details: results
                }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AdminController();