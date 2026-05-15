/**
 * Middleware para manejo de errores globales
 */

const errorHandler = (err, req, res, next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    
    res.status(statusCode).json({
        success: false,
        message: err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack,
        details: err.details || null
    });
};

/**
 * Middleware para manejar rutas no encontradas (404)
 */
const notFound = (req, res, next) => {
    const error = new Error(`Ruta no encontrada - ${req.originalUrl}`);
    res.status(404);
    next(error);
};

/**
 * Middleware para validación de errores
 */
const validationError = (err, req, res, next) => {
    if (err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            message: 'Error de validación',
            errors: Object.values(err.errors).map(error => error.message)
        });
    }
    next(err);
};

/**
 * Middleware para errores de JWT
 */
const jwtError = (err, req, res, next) => {
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            success: false,
            message: 'Token inválido'
        });
    }
    
    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
            success: false,
            message: 'Token expirado'
        });
    }
    next(err);
};

/**
 * Middleware para errores de duplicados en base de datos
 */
const duplicateKeyError = (err, req, res, next) => {
    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern)[0];
        return res.status(400).json({
            success: false,
            message: `El valor del campo ${field} ya existe en la base de datos`
        });
    }
    next(err);
};

module.exports = {
    errorHandler,
    notFound,
    validationError,
    jwtError,
    duplicateKeyError
};