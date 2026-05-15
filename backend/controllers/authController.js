// authController.js - Controlador de autenticación con Supabase
const Usuario = require('../models/Usuario');
const { supabase, supabaseAdmin } = require('../config/supabase');
const { validationResult } = require('express-validator');

class AuthController {
    /**
     * Registrar nuevo usuario
     */
    async register(req, res, next) {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ success: false, errors: errors.array() });
            }

            const { nombre, apellido, email, password, telefono, fechaNacimiento } = req.body;

            // 1. Registrar en Supabase Auth
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        nombre,
                        apellido,
                        full_name: `${nombre} ${apellido}`
                    }
                }
            });

            if (authError) throw authError;

            // 2. Crear perfil en la tabla 'profiles' (si no se hace vía trigger en la DB)
            const profileData = {
                id: authData.user.id,
                nombre,
                apellido,
                email,
                telefono,
                fecha_nacimiento: fechaNacimiento,
                rol: 'usuario',
                estado: 'activo'
            };

            const profile = await Usuario.createProfile(profileData);

            res.status(201).json({
                success: true,
                message: 'Usuario registrado exitosamente. Por favor verifica tu email.',
                user: profile
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Iniciar sesión
     */
    async login(req, res, next) {
        try {
            const { email, password } = req.body;

            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (error) {
                return res.status(401).json({
                    success: false,
                    message: error.message
                });
            }

            // Obtener perfil detallado
            const profile = await Usuario.findById(data.user.id);

            res.json({
                success: true,
                message: 'Login exitoso',
                token: data.session.access_token,
                refresh_token: data.session.refresh_token,
                user: {
                    id: profile.id,
                    nombre: profile.nombre,
                    apellido: profile.apellido,
                    email: profile.email,
                    rol: profile.rol,
                    avatar_url: profile.avatar_url
                }
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Obtener usuario actual
     */
    async getCurrentUser(req, res, next) {
        try {
            // El usuario ya viene en req.user gracias al middleware de autenticación
            const profile = await Usuario.findById(req.user.id);
            if (!profile) {
                return res.status(404).json({ success: false, message: 'Perfil no encontrado' });
            }

            res.json({
                success: true,
                user: profile
            });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Cerrar sesión
     */
    async logout(req, res, next) {
        try {
            const { error } = await supabase.auth.signOut();
            if (error) throw error;

            res.json({
                success: true,
                message: 'Sesión cerrada exitosamente'
            });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AuthController();