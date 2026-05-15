// reporteController.js - Controlador de reportes

const { executeQuery, executeStoredProcedure } = require('../config/database');

/**
 * @swagger
 * tags:
 *   name: Reportes
 *   description: Generación de reportes y estadísticas
 */

class ReporteController {
    /**
     * @swagger
     * /api/reportes/usuarios:
     *   get:
     *     summary: Generar reporte de usuarios
     *     tags: [Reportes]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: fechaDesde
     *         schema:
     *           type: string
     *           format: date
     *         description: Fecha desde
     *       - in: query
     *         name: fechaHasta
     *         schema:
     *           type: string
     *           format: date
     *         description: Fecha hasta
     *       - in: query
     *         name: formato
     *         schema:
     *           type: string
     *           enum: [json, csv, pdf]
     *         description: Formato del reporte
     *     responses:
     *       200:
     *         description: Reporte de usuarios
     *       401:
     *         description: No autorizado (solo admin/editor)
     */
    async generarReporteUsuarios(req, res, next) {
        try {
            // Verificar permisos
            if (!['admin', 'editor'].includes(req.user.rol)) {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador o editor.'
                });
            }

            const { fechaDesde, fechaHasta, formato = 'json' } = req.query;

            let query = `
                SELECT 
                    UsuarioID,
                    Nombre + ' ' + Apellido as NombreCompleto,
                    Email,
                    Telefono,
                    Rol,
                    Estado,
                    FechaRegistro,
                    UltimoAcceso,
                    CASE Newsletter WHEN 1 THEN 'Sí' ELSE 'No' END as SuscritoNewsletter
                FROM Usuarios
                WHERE 1=1
            `;

            const params = {};

            if (fechaDesde) {
                query += ' AND FechaRegistro >= @fechaDesde';
                params.fechaDesde = fechaDesde;
            }

            if (fechaHasta) {
                query += ' AND FechaRegistro <= @fechaHasta';
                params.fechaHasta = fechaHasta;
            }

            query += ' ORDER BY FechaRegistro DESC';

            const usuarios = await executeQuery(query, params);

            // Estadísticas
            const estadisticasQuery = `
                SELECT 
                    COUNT(*) as Total,
                    SUM(CASE WHEN Estado = 'activo' THEN 1 ELSE 0 END) as Activos,
                    SUM(CASE WHEN Estado = 'inactivo' THEN 1 ELSE 0 END) as Inactivos,
                    SUM(CASE WHEN Rol = 'admin' THEN 1 ELSE 0 END) as Administradores,
                    SUM(CASE WHEN Rol = 'editor' THEN 1 ELSE 0 END) as Editores,
                    SUM(CASE WHEN Rol = 'usuario' THEN 1 ELSE 0 END) as Usuarios,
                    SUM(CASE WHEN Newsletter = 1 THEN 1 ELSE 0 END) as SuscritosNewsletter,
                    COUNT(CASE WHEN CAST(FechaRegistro AS DATE) = CAST(GETDATE() AS DATE) THEN 1 END) as NuevosHoy
                FROM Usuarios
                WHERE 1=1
            `;

            let estadisticasParams = {};
            let estadisticasWhere = '';

            if (fechaDesde) {
                estadisticasWhere += ' AND FechaRegistro >= @fechaDesde';
                estadisticasParams.fechaDesde = fechaDesde;
            }

            if (fechaHasta) {
                estadisticasWhere += ' AND FechaRegistro <= @fechaHasta';
                estadisticasParams.fechaHasta = fechaHasta;
            }

            const estadisticas = await executeQuery(estadisticasQuery + estadisticasWhere, estadisticasParams);

            const reporte = {
                metadata: {
                    titulo: 'Reporte de Usuarios',
                    fechaGeneracion: new Date().toISOString(),
                    periodo: {
                        desde: fechaDesde || 'Todos',
                        hasta: fechaHasta || 'Todos'
                    },
                    totalRegistros: usuarios.length
                },
                estadisticas: estadisticas[0],
                datos: usuarios
            };

            // Manejar diferentes formatos
            if (formato === 'csv') {
                return this.exportarCSV(res, usuarios, 'usuarios');
            } else if (formato === 'pdf') {
                return this.exportarPDF(res, reporte, 'usuarios');
            }

            res.json({
                success: true,
                data: reporte
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/reportes/reservas:
     *   get:
     *     summary: Generar reporte de reservas
     *     tags: [Reportes]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: fechaDesde
     *         schema:
     *           type: string
     *           format: date
     *         description: Fecha desde
     *       - in: query
     *         name: fechaHasta
     *         schema:
     *           type: string
     *           format: date
     *         description: Fecha hasta
     *       - in: query
     *         name: tipoReserva
     *         schema:
     *           type: string
     *         description: Tipo de reserva (hotel, restaurante, evento, actividad)
     *     responses:
     *       200:
     *         description: Reporte de reservas
     *       401:
     *         description: No autorizado (solo admin/editor)
     */
    async generarReporteReservas(req, res, next) {
        try {
            // Verificar permisos
            if (!['admin', 'editor'].includes(req.user.rol)) {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador o editor.'
                });
            }

            const { fechaDesde, fechaHasta, tipoReserva } = req.query;

            let query = `
                SELECT 
                    r.ReservaID,
                    r.FechaReserva,
                    r.TipoReserva,
                    r.Estado,
                    r.MontoTotal,
                    r.Personas,
                    r.FechaInicio,
                    r.FechaFin,
                    u.Nombre + ' ' + u.Apellido as UsuarioNombre,
                    u.Email as UsuarioEmail,
                    CASE 
                        WHEN r.TipoReserva = 'hotel' THEN h.Nombre
                        WHEN r.TipoReserva = 'restaurante' THEN res.Nombre
                        WHEN r.TipoReserva = 'actividad' THEN a.Titulo
                        WHEN r.TipoReserva = 'evento' THEN d.Nombre
                        ELSE 'Desconocido'
                    END as NombreReferencia
                FROM Reservas r
                INNER JOIN Usuarios u ON r.UsuarioID = u.UsuarioID
                LEFT JOIN Hoteles h ON r.TipoReserva = 'hotel' AND r.ReferenciaID = h.HotelID
                LEFT JOIN Restaurantes res ON r.TipoReserva = 'restaurante' AND r.ReferenciaID = res.RestauranteID
                LEFT JOIN Actividades a ON r.TipoReserva = 'actividad' AND r.ReferenciaID = a.ActividadID
                LEFT JOIN Diversion d ON r.TipoReserva = 'evento' AND r.ReferenciaID = d.DiversionID
                WHERE 1=1
            `;

            const params = {};

            if (fechaDesde) {
                query += ' AND r.FechaReserva >= @fechaDesde';
                params.fechaDesde = fechaDesde;
            }

            if (fechaHasta) {
                query += ' AND r.FechaReserva <= @fechaHasta';
                params.fechaHasta = fechaHasta;
            }

            if (tipoReserva) {
                query += ' AND r.TipoReserva = @tipoReserva';
                params.tipoReserva = tipoReserva;
            }

            query += ' ORDER BY r.FechaReserva DESC';

            const reservas = await executeQuery(query, params);

            // Estadísticas
            const estadisticasQuery = `
                SELECT 
                    COUNT(*) as Total,
                    SUM(CASE WHEN Estado = 'confirmada' THEN 1 ELSE 0 END) as Confirmadas,
                    SUM(CASE WHEN Estado = 'pendiente' THEN 1 ELSE 0 END) as Pendientes,
                    SUM(CASE WHEN Estado = 'cancelada' THEN 1 ELSE 0 END) as Canceladas,
                    SUM(CASE WHEN Estado = 'completada' THEN 1 ELSE 0 END) as Completadas,
                    SUM(CASE WHEN TipoReserva = 'hotel' THEN 1 ELSE 0 END) as Hoteles,
                    SUM(CASE WHEN TipoReserva = 'restaurante' THEN 1 ELSE 0 END) as Restaurantes,
                    SUM(CASE WHEN TipoReserva = 'actividad' THEN 1 ELSE 0 END) as Actividades,
                    SUM(CASE WHEN TipoReserva = 'evento' THEN 1 ELSE 0 END) as Eventos,
                    SUM(MontoTotal) as IngresosTotales,
                    SUM(CASE WHEN Estado = 'confirmada' THEN MontoTotal ELSE 0 END) as IngresosConfirmados,
                    AVG(Personas) as PromedioPersonas
                FROM Reservas
                WHERE 1=1
            `;

            let estadisticasParams = {};
            let estadisticasWhere = '';

            if (fechaDesde) {
                estadisticasWhere += ' AND FechaReserva >= @fechaDesde';
                estadisticasParams.fechaDesde = fechaDesde;
            }

            if (fechaHasta) {
                estadisticasWhere += ' AND FechaReserva <= @fechaHasta';
                estadisticasParams.fechaHasta = fechaHasta;
            }

            if (tipoReserva) {
                estadisticasWhere += ' AND TipoReserva = @tipoReserva';
                estadisticasParams.tipoReserva = tipoReserva;
            }

            const estadisticas = await executeQuery(estadisticasQuery + estadisticasWhere, estadisticasParams);

            const reporte = {
                metadata: {
                    titulo: 'Reporte de Reservas',
                    fechaGeneracion: new Date().toISOString(),
                    periodo: {
                        desde: fechaDesde || 'Todos',
                        hasta: fechaHasta || 'Todos'
                    },
                    tipoReserva: tipoReserva || 'Todos',
                    totalRegistros: reservas.length
                },
                estadisticas: estadisticas[0],
                datos: reservas
            };

            res.json({
                success: true,
                data: reporte
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/reportes/actividad:
     *   get:
     *     summary: Generar reporte de actividad del sistema
     *     tags: [Reportes]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: fechaDesde
     *         schema:
     *           type: string
     *           format: date
     *         description: Fecha desde
     *       - in: query
     *         name: fechaHasta
     *         schema:
     *           type: string
     *           format: date
     *         description: Fecha hasta
     *     responses:
     *       200:
     *         description: Reporte de actividad
     *       401:
     *         description: No autorizado (solo admin)
     */
    async generarReporteActividad(req, res, next) {
        try {
            // Verificar permisos (solo admin)
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            const { fechaDesde, fechaHasta } = req.query;

            // Reporte de logs
            let logsQuery = `
                SELECT 
                    l.*,
                    u.Nombre + ' ' + u.Apellido as UsuarioNombre
                FROM LogsAcceso l
                LEFT JOIN Usuarios u ON l.UsuarioID = u.UsuarioID
                WHERE 1=1
            `;

            const params = {};

            if (fechaDesde) {
                logsQuery += ' AND CAST(l.Fecha AS DATE) >= @fechaDesde';
                params.fechaDesde = fechaDesde;
            }

            if (fechaHasta) {
                logsQuery += ' AND CAST(l.Fecha AS DATE) <= @fechaHasta';
                params.fechaHasta = fechaHasta;
            }

            logsQuery += ' ORDER BY l.Fecha DESC';

            const logs = await executeQuery(logsQuery, params);

            // Estadísticas de actividad
            const statsQuery = `
                SELECT 
                    COUNT(*) as TotalLogs,
                    SUM(CASE WHEN Exitoso = 1 THEN 1 ELSE 0 END) as Exitosos,
                    SUM(CASE WHEN Exitoso = 0 THEN 1 ELSE 0 END) as Fallidos,
                    COUNT(DISTINCT UsuarioID) as UsuariosUnicos,
                    COUNT(DISTINCT IPAddress) as IPsUnicas,
                    COUNT(CASE WHEN Accion = 'login' THEN 1 END) as Logins,
                    COUNT(CASE WHEN Accion = 'logout' THEN 1 END) as Logouts,
                    COUNT(CASE WHEN Accion LIKE '%register%' THEN 1 END) as Registros,
                    COUNT(CASE WHEN Accion LIKE '%update%' THEN 1 END) as Actualizaciones,
                    COUNT(CASE WHEN Accion LIKE '%delete%' THEN 1 END) as Eliminaciones
                FROM LogsAcceso
                WHERE 1=1
            `;

            let statsWhere = '';
            let statsParams = {};

            if (fechaDesde) {
                statsWhere += ' AND CAST(Fecha AS DATE) >= @fechaDesde';
                statsParams.fechaDesde = fechaDesde;
            }

            if (fechaHasta) {
                statsWhere += ' AND CAST(Fecha AS DATE) <= @fechaHasta';
                statsParams.fechaHasta = fechaHasta;
            }

            const estadisticas = await executeQuery(statsQuery + statsWhere, statsParams);

            // Actividad por hora del día
            const actividadPorHoraQuery = `
                SELECT 
                    DATEPART(HOUR, Fecha) as Hora,
                    COUNT(*) as Total,
                    SUM(CASE WHEN Exitoso = 1 THEN 1 ELSE 0 END) as Exitosos,
                    SUM(CASE WHEN Exitoso = 0 THEN 1 ELSE 0 END) as Fallidos
                FROM LogsAcceso
                WHERE 1=1
                ${fechaDesde ? ' AND CAST(Fecha AS DATE) >= @fechaDesde' : ''}
                ${fechaHasta ? ' AND CAST(Fecha AS DATE) <= @fechaHasta' : ''}
                GROUP BY DATEPART(HOUR, Fecha)
                ORDER BY Hora
            `;

            const actividadPorHora = await executeQuery(actividadPorHoraQuery, params);

            // Usuarios más activos
            const usuariosActivosQuery = `
                SELECT TOP 10
                    u.UsuarioID,
                    u.Nombre + ' ' + u.Apellido as NombreCompleto,
                    u.Email,
                    COUNT(l.LogID) as TotalActividades,
                    SUM(CASE WHEN l.Exitoso = 1 THEN 1 ELSE 0 END) as ActividadesExitosas,
                    MAX(l.Fecha) as UltimaActividad
                FROM LogsAcceso l
                INNER JOIN Usuarios u ON l.UsuarioID = u.UsuarioID
                WHERE 1=1
                ${fechaDesde ? ' AND CAST(l.Fecha AS DATE) >= @fechaDesde' : ''}
                ${fechaHasta ? ' AND CAST(l.Fecha AS DATE) <= @fechaHasta' : ''}
                GROUP BY u.UsuarioID, u.Nombre, u.Apellido, u.Email
                ORDER BY TotalActividades DESC
            `;

            const usuariosActivos = await executeQuery(usuariosActivosQuery, params);

            const reporte = {
                metadata: {
                    titulo: 'Reporte de Actividad del Sistema',
                    fechaGeneracion: new Date().toISOString(),
                    periodo: {
                        desde: fechaDesde || 'Todos',
                        hasta: fechaHasta || 'Todos'
                    },
                    totalRegistros: logs.length
                },
                estadisticas: estadisticas[0],
                actividadPorHora,
                usuariosActivos,
                logs: logs.slice(0, 100) // Solo mostrar los primeros 100 logs
            };

            res.json({
                success: true,
                data: reporte
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/reportes/ingresos:
     *   get:
     *     summary: Generar reporte de ingresos
     *     tags: [Reportes]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: año
     *         schema:
     *           type: integer
     *         description: Año específico
     *       - in: query
     *         name: mes
     *         schema:
     *           type: integer
     *         description: Mes específico (1-12)
     *     responses:
     *       200:
     *         description: Reporte de ingresos
     *       401:
     *         description: No autorizado (solo admin)
     */
    async generarReporteIngresos(req, res, next) {
        try {
            // Verificar permisos (solo admin)
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            const { año, mes } = req.query;

            let query = `
                SELECT 
                    YEAR(r.FechaReserva) as Año,
                    MONTH(r.FechaReserva) as Mes,
                    r.TipoReserva,
                    COUNT(*) as TotalReservas,
                    SUM(r.MontoTotal) as IngresosTotales,
                    AVG(r.MontoTotal) as PromedioPorReserva,
                    SUM(r.Personas) as TotalPersonas,
                    AVG(r.Personas) as PromedioPersonas
                FROM Reservas r
                WHERE r.Estado = 'confirmada'
                AND r.MontoTotal > 0
            `;

            const params = {};

            if (año) {
                query += ' AND YEAR(r.FechaReserva) = @año';
                params.año = parseInt(año);
            }

            if (mes) {
                query += ' AND MONTH(r.FechaReserva) = @mes';
                params.mes = parseInt(mes);
            }

            query += `
                GROUP BY YEAR(r.FechaReserva), MONTH(r.FechaReserva), r.TipoReserva
                ORDER BY Año DESC, Mes DESC, TipoReserva
            `;

            const ingresos = await executeQuery(query, params);

            // Resumen por año
            const resumenAnualQuery = `
                SELECT 
                    YEAR(r.FechaReserva) as Año,
                    COUNT(*) as TotalReservas,
                    SUM(r.MontoTotal) as IngresosTotales,
                    AVG(r.MontoTotal) as PromedioPorReserva,
                    SUM(CASE WHEN r.TipoReserva = 'hotel' THEN 1 ELSE 0 END) as ReservasHoteles,
                    SUM(CASE WHEN r.TipoReserva = 'restaurante' THEN 1 ELSE 0 END) as ReservasRestaurantes,
                    SUM(CASE WHEN r.TipoReserva = 'actividad' THEN 1 ELSE 0 END) as ReservasActividades,
                    SUM(CASE WHEN r.TipoReserva = 'evento' THEN 1 ELSE 0 END) as ReservasEventos
                FROM Reservas r
                WHERE r.Estado = 'confirmada'
                AND r.MontoTotal > 0
                ${año ? ' AND YEAR(r.FechaReserva) = @año' : ''}
                GROUP BY YEAR(r.FechaReserva)
                ORDER BY Año DESC
            `;

            const resumenAnual = await executeQuery(resumenAnualQuery, params);

            // Tendencia mensual del año actual
            const añoActual = new Date().getFullYear();
            const tendenciaQuery = `
                SELECT 
                    MONTH(r.FechaReserva) as Mes,
                    DATENAME(MONTH, r.FechaReserva) as NombreMes,
                    COUNT(*) as TotalReservas,
                    SUM(r.MontoTotal) as Ingresos
                FROM Reservas r
                WHERE r.Estado = 'confirmada'
                AND r.MontoTotal > 0
                AND YEAR(r.FechaReserva) = @añoActual
                GROUP BY MONTH(r.FechaReserva), DATENAME(MONTH, r.FechaReserva)
                ORDER BY Mes
            `;

            const tendencia = await executeQuery(tendenciaQuery, { añoActual });

            const reporte = {
                metadata: {
                    titulo: 'Reporte de Ingresos',
                    fechaGeneracion: new Date().toISOString(),
                    filtros: {
                        año: año || 'Todos',
                        mes: mes || 'Todos'
                    }
                },
                resumenAnual,
                tendenciaMensual: tendencia,
                detalle: ingresos
            };

            res.json({
                success: true,
                data: reporte
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/reportes/personalizado:
     *   post:
     *     summary: Generar reporte personalizado
     *     tags: [Reportes]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - tipo
     *             properties:
     *               tipo:
     *                 type: string
     *                 enum: [usuarios, reservas, actividad, ingresos, contenido]
     *               parametros:
     *                 type: object
     *                 description: Parámetros específicos del reporte
     *               formato:
     *                 type: string
     *                 enum: [json, csv, pdf]
     *     responses:
     *       200:
     *         description: Reporte personalizado generado
     *       401:
     *         description: No autorizado (solo admin)
     */
    async generarReportePersonalizado(req, res, next) {
        try {
            // Verificar permisos (solo admin)
            if (req.user.rol !== 'admin') {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado. Se requieren permisos de administrador.'
                });
            }

            const { tipo, parametros = {}, formato = 'json' } = req.body;

            let reporte;

            switch (tipo) {
                case 'usuarios':
                    reporte = await this.generarReporteUsuariosPersonalizado(parametros);
                    break;
                case 'reservas':
                    reporte = await this.generarReporteReservasPersonalizado(parametros);
                    break;
                case 'contenido':
                    reporte = await this.generarReporteContenido(parametros);
                    break;
                default:
                    return res.status(400).json({
                        success: false,
                        message: 'Tipo de reporte no válido'
                    });
            }

            // Manejar formato de exportación
            if (formato === 'csv' && reporte.datos) {
                return this.exportarCSV(res, reporte.datos, `reporte_${tipo}`);
            } else if (formato === 'pdf') {
                return this.exportarPDF(res, reporte, `reporte_${tipo}`);
            }

            res.json({
                success: true,
                data: reporte
            });
        } catch (error) {
            next(error);
        }
    }

    // Métodos auxiliares
    async generarReporteUsuariosPersonalizado(parametros) {
        const { roles, estados, fechaRegistroDesde, fechaRegistroHasta, suscritosNewsletter } = parametros;

        let query = `
            SELECT 
                UsuarioID,
                Nombre + ' ' + Apellido as NombreCompleto,
                Email,
                Telefono,
                Rol,
                Estado,
                FechaRegistro,
                UltimoAcceso,
                CASE Newsletter WHEN 1 THEN 'Sí' ELSE 'No' END as SuscritoNewsletter
            FROM Usuarios
            WHERE 1=1
        `;

        const params = {};

        if (roles && roles.length > 0) {
            query += ' AND Rol IN (' + roles.map((_, i) => `@rol${i}`).join(',') + ')';
            roles.forEach((rol, i) => {
                params[`rol${i}`] = rol;
            });
        }

        if (estados && estados.length > 0) {
            query += ' AND Estado IN (' + estados.map((_, i) => `@estado${i}`).join(',') + ')';
            estados.forEach((estado, i) => {
                params[`estado${i}`] = estado;
            });
        }

        if (fechaRegistroDesde) {
            query += ' AND FechaRegistro >= @fechaRegistroDesde';
            params.fechaRegistroDesde = fechaRegistroDesde;
        }

        if (fechaRegistroHasta) {
            query += ' AND FechaRegistro <= @fechaRegistroHasta';
            params.fechaRegistroHasta = fechaRegistroHasta;
        }

        if (suscritosNewsletter !== undefined) {
            query += ' AND Newsletter = @newsletter';
            params.newsletter = suscritosNewsletter ? 1 : 0;
        }

        query += ' ORDER BY FechaRegistro DESC';

        const datos = await executeQuery(query, params);

        return {
            metadata: {
                titulo: 'Reporte Personalizado de Usuarios',
                fechaGeneracion: new Date().toISOString(),
                parametros
            },
            datos
        };
    }

    async generarReporteReservasPersonalizado(parametros) {
        const { tipos, estados, montoMin, montoMax, fechaDesde, fechaHasta } = parametros;

        let query = `
            SELECT 
                r.*,
                u.Nombre + ' ' + u.Apellido as UsuarioNombre,
                u.Email as UsuarioEmail
            FROM Reservas r
            INNER JOIN Usuarios u ON r.UsuarioID = u.UsuarioID
            WHERE 1=1
        `;

        const params = {};

        if (tipos && tipos.length > 0) {
            query += ' AND r.TipoReserva IN (' + tipos.map((_, i) => `@tipo${i}`).join(',') + ')';
            tipos.forEach((tipo, i) => {
                params[`tipo${i}`] = tipo;
            });
        }

        if (estados && estados.length > 0) {
            query += ' AND r.Estado IN (' + estados.map((_, i) => `@estado${i}`).join(',') + ')';
            estados.forEach((estado, i) => {
                params[`estado${i}`] = estado;
            });
        }

        if (montoMin !== undefined) {
            query += ' AND r.MontoTotal >= @montoMin';
            params.montoMin = parseFloat(montoMin);
        }

        if (montoMax !== undefined) {
            query += ' AND r.MontoTotal <= @montoMax';
            params.montoMax = parseFloat(montoMax);
        }

        if (fechaDesde) {
            query += ' AND r.FechaReserva >= @fechaDesde';
            params.fechaDesde = fechaDesde;
        }

        if (fechaHasta) {
            query += ' AND r.FechaReserva <= @fechaHasta';
            params.fechaHasta = fechaHasta;
        }

        query += ' ORDER BY r.FechaReserva DESC';

        const datos = await executeQuery(query, params);

        return {
            metadata: {
                titulo: 'Reporte Personalizado de Reservas',
                fechaGeneracion: new Date().toISOString(),
                parametros
            },
            datos
        };
    }

    async generarReporteContenido(parametros) {
        const { tipos, activos, fechaCreacionDesde, fechaCreacionHasta } = parametros;

        const resultados = [];

        // Hoteles
        if (!tipos || tipos.includes('hoteles')) {
            let query = 'SELECT * FROM Hoteles WHERE 1=1';
            const params = {};

            if (activos !== undefined) {
                query += ' AND Activo = @activo';
                params.activo = activos ? 1 : 0;
            }

            if (fechaCreacionDesde) {
                query += ' AND FechaCreacion >= @fechaCreacionDesde';
                params.fechaCreacionDesde = fechaCreacionDesde;
            }

            if (fechaCreacionHasta) {
                query += ' AND FechaCreacion <= @fechaCreacionHasta';
                params.fechaCreacionHasta = fechaCreacionHasta;
            }

            const hoteles = await executeQuery(query, params);
            resultados.push(...hoteles.map(h => ({ tipo: 'hotel', ...h })));
        }

        // Restaurantes
        if (!tipos || tipos.includes('restaurantes')) {
            let query = 'SELECT * FROM Restaurantes WHERE 1=1';
            const params = {};

            if (activos !== undefined) {
                query += ' AND Activo = @activo';
                params.activo = activos ? 1 : 0;
            }

            if (fechaCreacionDesde) {
                query += ' AND FechaCreacion >= @fechaCreacionDesde';
                params.fechaCreacionDesde = fechaCreacionDesde;
            }

            if (fechaCreacionHasta) {
                query += ' AND FechaCreacion <= @fechaCreacionHasta';
                params.fechaCreacionHasta = fechaCreacionHasta;
            }

            const restaurantes = await executeQuery(query, params);
            resultados.push(...restaurantes.map(r => ({ tipo: 'restaurante', ...r })));
        }

        // Actividades
        if (!tipos || tipos.includes('actividades')) {
            let query = 'SELECT * FROM Actividades WHERE 1=1';
            const params = {};

            if (activos !== undefined) {
                query += ' AND Activo = @activo';
                params.activo = activos ? 1 : 0;
            }

            if (fechaCreacionDesde) {
                query += ' AND FechaCreacion >= @fechaCreacionDesde';
                params.fechaCreacionDesde = fechaCreacionDesde;
            }

            if (fechaCreacionHasta) {
                query += ' AND FechaCreacion <= @fechaCreacionHasta';
                params.fechaCreacionHasta = fechaCreacionHasta;
            }

            const actividades = await executeQuery(query, params);
            resultados.push(...actividades.map(a => ({ tipo: 'actividad', ...a })));
        }

        // Diversión
        if (!tipos || tipos.includes('diversion')) {
            let query = 'SELECT * FROM Diversion WHERE 1=1';
            const params = {};

            if (activos !== undefined) {
                query += ' AND Activo = @activo';
                params.activo = activos ? 1 : 0;
            }

            if (fechaCreacionDesde) {
                query += ' AND FechaCreacion >= @fechaCreacionDesde';
                params.fechaCreacionDesde = fechaCreacionDesde;
            }

            if (fechaCreacionHasta) {
                query += ' AND FechaCreacion <= @fechaCreacionHasta';
                params.fechaCreacionHasta = fechaCreacionHasta;
            }

            const diversion = await executeQuery(query, params);
            resultados.push(...diversion.map(d => ({ tipo: 'diversion', ...d })));
        }

        return {
            metadata: {
                titulo: 'Reporte de Contenido',
                fechaGeneracion: new Date().toISOString(),
                parametros
            },
            datos: resultados
        };
    }

    exportarCSV(res, datos, nombreArchivo) {
        if (!datos || datos.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No hay datos para exportar'
            });
        }

        // Convertir a CSV
        const headers = Object.keys(datos[0]);
        const csvRows = [];

        // Encabezados
        csvRows.push(headers.join(','));

        // Datos
        for (const row of datos) {
            const values = headers.map(header => {
                const value = row[header];
                // Escapar comillas y agregar comillas si contiene coma
                const escaped = String(value || '').replace(/"/g, '""');
                return escaped.includes(',') ? `"${escaped}"` : escaped;
            });
            csvRows.push(values.join(','));
        }

        const csvContent = csvRows.join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo}_${new Date().toISOString().split('T')[0]}.csv"`);
        
        return res.send(csvContent);
    }

    exportarPDF(res, reporte, nombreArchivo) {
        // En una implementación real, usarías una librería como pdfkit o puppeteer
        // Por ahora devolvemos un mensaje indicando que sería generado el PDF
        res.json({
            success: true,
            message: 'PDF sería generado aquí',
            data: {
                metadata: reporte.metadata,
                preview: 'En una implementación completa, aquí se generaría el PDF con todos los datos.'
            }
        });
    }
}

module.exports = new ReporteController();