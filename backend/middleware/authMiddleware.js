// middleware/authMiddleware.js - Middleware de autenticación con Supabase

const { supabaseAdmin, getUserFromToken, createAccessLog } = require('../config/supabase');

/**
 * Middleware para autenticar tokens de Supabase
 */
const authenticateToken = async (req, res, next) => {
    try {
        // Obtener token del header Authorization
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Token de autenticación no proporcionado'
            });
        }

        // Verificar token con Supabase
        const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

        if (error || !user) {
            await createAccessLog(
                null,
                'auth_failed',
                `Token inválido: ${error?.message || 'Usuario no encontrado'}`,
                req.ip,
                req.get('user-agent'),
                false
            );

            return res.status(403).json({
                success: false,
                message: 'Token inválido o expirado'
            });
        }

        // Obtener perfil del usuario
        const { data: profile, error: profileError } = await supabaseAdmin
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

        if (profileError) {
            console.error('Error al obtener perfil:', profileError);
            return res.status(500).json({
                success: false,
                message: 'Error al obtener información del usuario'
            });
        }

        // Verificar si el usuario está bloqueado
        if (profile.bloqueado_hasta && new Date(profile.bloqueado_hasta) > new Date()) {
            return res.status(403).json({
                success: false,
                message: 'Cuenta bloqueada temporalmente. Intenta más tarde.',
                bloqueado_hasta: profile.bloqueado_hasta
            });
        }

        // Verificar estado del usuario
        if (profile.estado !== 'activo') {
            return res.status(403).json({
                success: false,
                message: `Cuenta ${profile.estado}. Contacta al administrador.`
            });
        }

        // Adjuntar usuario y perfil a la request
        req.user = user;
        req.profile = profile;
        req.userId = user.id;
        req.userRole = profile.rol;

        next();
    } catch (error) {
        console.error('Error en autenticación:', error);
        return res.status(500).json({
            success: false,
            message: 'Error en el servidor durante la autenticación'
        });
    }
};

/**
 * Middleware para verificar rol de administrador
 */
const requireAdmin = async (req, res, next) => {
    try {
        if (!req.userRole || req.userRole !== 'admin') {
            await createAccessLog(
                req.userId,
                'unauthorized_access',
                `Intento de acceso a ruta admin: ${req.path}`,
                req.ip,
                req.get('user-agent'),
                false
            );

            return res.status(403).json({
                success: false,
                message: 'Acceso denegado. Se requieren permisos de administrador.'
            });
        }

        next();
    } catch (error) {
        console.error('Error en verificación de admin:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al verificar permisos'
        });
    }
};

/**
 * Middleware para verificar rol de editor o admin
 */
const requireEditor = async (req, res, next) => {
    try {
        if (!req.userRole || !['admin', 'editor'].includes(req.userRole)) {
            await createAccessLog(
                req.userId,
                'unauthorized_access',
                `Intento de acceso a ruta de editor: ${req.path}`,
                req.ip,
                req.get('user-agent'),
                false
            );

            return res.status(403).json({
                success: false,
                message: 'Acceso denegado. Se requieren permisos de editor o administrador.'
            });
        }

        next();
    } catch (error) {
        console.error('Error en verificación de editor:', error);
        return res.status(500).json({
            success: false,
            message: 'Error al verificar permisos'
        });
    }
};

/**
 * Middleware opcional de autenticación (no falla si no hay token)
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const token = authHeader && authHeader.split(' ')[1];

        if (!token) {
            req.user = null;
            req.profile = null;
            req.userId = null;
            req.userRole = 'guest';
            return next();
        }

        const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

        if (error || !user) {
            req.user = null;
            req.profile = null;
            req.userId = null;
            req.userRole = 'guest';
            return next();
        }

        const { data: profile } = await supabaseAdmin
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

        req.user = user;
        req.profile = profile;
        req.userId = user.id;
        req.userRole = profile?.rol || 'usuario';

        next();
    } catch (error) {
        console.error('Error en autenticación opcional:', error);
        req.user = null;
        req.profile = null;
        req.userId = null;
        req.userRole = 'guest';
        next();
    }
};

module.exports = {
    authenticateToken,
    requireAdmin,
    requireEditor,
    optionalAuth
};