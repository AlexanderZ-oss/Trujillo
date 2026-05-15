// authController.js - Controlador de autenticación

const Usuario = require('../models/Usuario');
const { executeStoredProcedure } = require('../config/database');
const { validationResult } = require('express-validator');
const nodemailer = require('nodemailer');

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - nombre
 *         - apellido
 *         - email
 *         - password
 *       properties:
 *         usuarioID:
 *           type: integer
 *           description: ID autoincremental del usuario
 *         nombre:
 *           type: string
 *           description: Nombre del usuario
 *         apellido:
 *           type: string
 *           description: Apellido del usuario
 *         email:
 *           type: string
 *           description: Email del usuario (debe terminar en .com)
 *         rol:
 *           type: string
 *           description: Rol del usuario (usuario, editor, admin)
 *           default: usuario
 *         estado:
 *           type: string
 *           description: Estado del usuario
 *           default: activo
 */

class AuthController {
    /**
     * @swagger
     * /api/auth/register:
     *   post:
     *     summary: Registrar nuevo usuario
     *     tags: [Autenticación]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - nombre
     *               - apellido
     *               - email
     *               - password
     *             properties:
     *               nombre:
     *                 type: string
     *               apellido:
     *                 type: string
     *               email:
     *                 type: string
     *               password:
     *                 type: string
     *               telefono:
     *                 type: string
     *               fechaNacimiento:
     *                 type: string
     *                 format: date
     *               newsletter:
     *                 type: boolean
     *     responses:
     *       201:
     *         description: Usuario registrado exitosamente
     *       400:
     *         description: Error en los datos de entrada
     *       409:
     *         description: El email ya está registrado
     */
    async register(req, res, next) {
        try {
            // Validar datos de entrada
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    success: false,
                    errors: errors.array()
                });
            }

            const { nombre, apellido, email, password, telefono, fechaNacimiento, newsletter } = req.body;

            // Verificar que el email termine en .com
            if (!email.endsWith('.com')) {
                return res.status(400).json({
                    success: false,
                    message: 'El email debe terminar en .com'
                });
            }

            // Crear usuario
            const userData = {
                nombre,
                apellido,
                email,
                password,
                telefono,
                fechaNacimiento,
                newsletter: newsletter || false
            };

            const user = await Usuario.create(userData);

            // Registrar login
            await executeStoredProcedure('RegistrarLogin', {
                UsuarioID: user.UsuarioID,
                IPAddress: req.ip,
                UserAgent: req.headers['user-agent'],
                Accion: 'register',
                Detalles: 'Registro de nuevo usuario',
                Exitoso: 1
            });

            // Generar token
            const token = Usuario.generateToken(user);

            res.status(201).json({
                success: true,
                message: 'Usuario registrado exitosamente',
                token,
                user: {
                    id: user.UsuarioID,
                    nombre: user.Nombre,
                    apellido: user.Apellido,
                    email: user.Email,
                    rol: user.Rol,
                    avatarURL: user.AvatarURL
                }
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/auth/login:
     *   post:
     *     summary: Iniciar sesión
     *     tags: [Autenticación]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - email
     *               - password
     *             properties:
     *               email:
     *                 type: string
     *               password:
     *                 type: string
     *     responses:
     *       200:
     *         description: Login exitoso
     *       400:
     *         description: Credenciales inválidas
     *       401:
     *         description: Usuario bloqueado o inactivo
     */
    async login(req, res, next) {
        try {
            const { email, password } = req.body;

            // Verificar que el email termine en .com
            if (!email.endsWith('.com')) {
                await executeStoredProcedure('RegistrarLogin', {
                    UsuarioID: null,
                    IPAddress: req.ip,
                    UserAgent: req.headers['user-agent'],
                    Accion: 'login',
                    Detalles: 'Intento de login con email inválido',
                    Exitoso: 0
                });

                return res.status(400).json({
                    success: false,
                    message: 'El email debe terminar en .com'
                });
            }

            // Verificar usuario y contraseña
            const user = await Usuario.verifyPassword(email, password);
            if (!user) {
                await executeStoredProcedure('RegistrarLogin', {
                    UsuarioID: null,
                    IPAddress: req.ip,
                    UserAgent: req.headers['user-agent'],
                    Accion: 'login',
                    Detalles: 'Credenciales incorrectas',
                    Exitoso: 0
                });

                return res.status(400).json({
                    success: false,
                    message: 'Credenciales inválidas'
                });
            }

            // Verificar estado del usuario
            if (user.Estado !== 'activo') {
                await executeStoredProcedure('RegistrarLogin', {
                    UsuarioID: user.UsuarioID,
                    IPAddress: req.ip,
                    UserAgent: req.headers['user-agent'],
                    Accion: 'login',
                    Detalles: `Usuario ${user.Estado}`,
                    Exitoso: 0
                });

                return res.status(401).json({
                    success: false,
                    message: `Usuario ${user.Estado}. Contacte al administrador.`
                });
            }

            // Verificar si está bloqueado
            if (user.BloqueadoHasta && new Date(user.BloqueadoHasta) > new Date()) {
                return res.status(401).json({
                    success: false,
                    message: 'Usuario bloqueado temporalmente. Intente más tarde.'
                });
            }

            // Generar token
            const token = Usuario.generateToken(user);

            // Registrar login exitoso
            await executeStoredProcedure('RegistrarLogin', {
                UsuarioID: user.UsuarioID,
                IPAddress: req.ip,
                UserAgent: req.headers['user-agent'],
                Accion: 'login',
                Detalles: 'Login exitoso',
                Exitoso: 1
            });

            res.json({
                success: true,
                message: 'Login exitoso',
                token,
                user: {
                    id: user.UsuarioID,
                    nombre: user.Nombre,
                    apellido: user.Apellido,
                    email: user.Email,
                    rol: user.Rol,
                    avatarURL: user.AvatarURL,
                    ultimoAcceso: user.UltimoAcceso
                }
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/auth/me:
     *   get:
     *     summary: Obtener información del usuario actual
     *     tags: [Autenticación]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Información del usuario
     *       401:
     *         description: No autorizado
     */
    async getCurrentUser(req, res, next) {
        try {
            const user = await Usuario.findById(req.user.id);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }

            res.json({
                success: true,
                user: {
                    id: user.UsuarioID,
                    nombre: user.Nombre,
                    apellido: user.Apellido,
                    email: user.Email,
                    telefono: user.Telefono,
                    fechaNacimiento: user.FechaNacimiento,
                    rol: user.Rol,
                    estado: user.Estado,
                    avatarURL: user.AvatarURL,
                    newsletter: user.Newsletter,
                    fechaRegistro: user.FechaRegistro,
                    ultimoAcceso: user.UltimoAcceso
                }
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/auth/logout:
     *   post:
     *     summary: Cerrar sesión
     *     tags: [Autenticación]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Sesión cerrada exitosamente
     */
    async logout(req, res, next) {
        try {
            // Registrar logout
            await executeStoredProcedure('RegistrarLogin', {
                UsuarioID: req.user.id,
                IPAddress: req.ip,
                UserAgent: req.headers['user-agent'],
                Accion: 'logout',
                Detalles: 'Logout exitoso',
                Exitoso: 1
            });

            res.json({
                success: true,
                message: 'Sesión cerrada exitosamente'
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/auth/forgot-password:
     *   post:
     *     summary: Solicitar recuperación de contraseña
     *     tags: [Autenticación]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - email
     *             properties:
     *               email:
     *                 type: string
     *     responses:
     *       200:
     *         description: Email de recuperación enviado
     *       404:
     *         description: Usuario no encontrado
     */
    async forgotPassword(req, res, next) {
        try {
            const { email } = req.body;

            if (!email.endsWith('.com')) {
                return res.status(400).json({
                    success: false,
                    message: 'El email debe terminar en .com'
                });
            }

            // Generar token de recuperación
            const { user, token } = await Usuario.generateResetToken(email);

            // Configurar transporter de email
            const transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port: process.env.SMTP_PORT,
                secure: false,
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASS
                }
            });

            // Enviar email
            const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
            await transporter.sendMail({
                from: '"Trujillo Turismo" <no-reply@trujilloturismo.com>',
                to: user.Email,
                subject: 'Recuperación de Contraseña',
                html: `
                    <h1>Recuperación de Contraseña</h1>
                    <p>Hola ${user.Nombre},</p>
                    <p>Has solicitado restablecer tu contraseña. Haz clic en el siguiente enlace:</p>
                    <p><a href="${resetUrl}">Restablecer Contraseña</a></p>
                    <p>Este enlace expirará en 1 hora.</p>
                    <p>Si no solicitaste este cambio, ignora este email.</p>
                `
            });

            res.json({
                success: true,
                message: 'Email de recuperación enviado'
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/auth/reset-password:
     *   post:
     *     summary: Restablecer contraseña
     *     tags: [Autenticación]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - token
     *               - newPassword
     *             properties:
     *               token:
     *                 type: string
     *               newPassword:
     *                 type: string
     *     responses:
     *       200:
     *         description: Contraseña restablecida exitosamente
     *       400:
     *         description: Token inválido o expirado
     */
    async resetPassword(req, res, next) {
        try {
            const { token, newPassword } = req.body;

            // Validar token
            const user = await Usuario.validateResetToken(token);
            if (!user) {
                return res.status(400).json({
                    success: false,
                    message: 'Token inválido o expirado'
                });
            }

            // Actualizar contraseña
            await Usuario.updatePassword(user.UsuarioID, newPassword);

            // Registrar actividad
            await executeStoredProcedure('RegistrarLogin', {
                UsuarioID: user.UsuarioID,
                IPAddress: req.ip,
                UserAgent: req.headers['user-agent'],
                Accion: 'reset-password',
                Detalles: 'Contraseña restablecida',
                Exitoso: 1
            });

            res.json({
                success: true,
                message: 'Contraseña restablecida exitosamente'
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/auth/change-password:
     *   post:
     *     summary: Cambiar contraseña
     *     tags: [Autenticación]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - currentPassword
     *               - newPassword
     *             properties:
     *               currentPassword:
     *                 type: string
     *               newPassword:
     *                 type: string
     *     responses:
     *       200:
     *         description: Contraseña cambiada exitosamente
     *       400:
     *         description: Contraseña actual incorrecta
     */
    async changePassword(req, res, next) {
        try {
            const { currentPassword, newPassword } = req.body;
            const userId = req.user.id;

            // Verificar contraseña actual
            const user = await Usuario.findById(userId);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }

            const isValid = await Usuario.verifyPassword(user.Email, currentPassword);
            if (!isValid) {
                return res.status(400).json({
                    success: false,
                    message: 'Contraseña actual incorrecta'
                });
            }

            // Actualizar contraseña
            await Usuario.updatePassword(userId, newPassword);

            // Registrar actividad
            await executeStoredProcedure('RegistrarLogin', {
                UsuarioID: userId,
                IPAddress: req.ip,
                UserAgent: req.headers['user-agent'],
                Accion: 'change-password',
                Detalles: 'Cambio de contraseña',
                Exitoso: 1
            });

            res.json({
                success: true,
                message: 'Contraseña cambiada exitosamente'
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/auth/update-profile:
     *   put:
     *     summary: Actualizar perfil de usuario
     *     tags: [Autenticación]
     *     security:
     *       - bearerAuth: []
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
     *               avatarURL:
     *                 type: string
     *               newsletter:
     *                 type: boolean
     *     responses:
     *       200:
     *         description: Perfil actualizado exitosamente
     */
    async updateProfile(req, res, next) {
        try {
            const userId = req.user.id;
            const updates = req.body;

            // No permitir cambiar email o rol desde aquí
            delete updates.email;
            delete updates.rol;
            delete updates.estado;

            const updatedUser = await Usuario.update(userId, updates);

            // Registrar actividad
            await executeStoredProcedure('RegistrarLogin', {
                UsuarioID: userId,
                IPAddress: req.ip,
                UserAgent: req.headers['user-agent'],
                Accion: 'update-profile',
                Detalles: 'Perfil actualizado',
                Exitoso: 1
            });

            res.json({
                success: true,
                message: 'Perfil actualizado exitosamente',
                user: updatedUser
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/auth/validate-token:
     *   get:
     *     summary: Validar token JWT
     *     tags: [Autenticación]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Token válido
     *       401:
     *         description: Token inválido o expirado
     */
    async validateToken(req, res, next) {
        try {
            const user = await Usuario.findById(req.user.id);
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: 'Usuario no encontrado'
                });
            }

            res.json({
                success: true,
                message: 'Token válido',
                user: {
                    id: user.UsuarioID,
                    nombre: user.Nombre,
                    apellido: user.Apellido,
                    email: user.Email,
                    rol: user.Rol
                }
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AuthController();