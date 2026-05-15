// Usuario.js - Modelo de usuario con Supabase
const { supabase, supabaseAdmin } = require('../config/supabase');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class Usuario {
    /**
     * Buscar usuario por ID
     */
    static async findById(id) {
        try {
            const { data, error } = await supabaseAdmin
                .from('profiles')
                .select('*')
                .eq('id', id)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error in findById:', error.message);
            return null;
        }
    }

    /**
     * Buscar usuario por email
     */
    static async findByEmail(email) {
        try {
            const { data, error } = await supabaseAdmin
                .from('profiles')
                .select('*')
                .eq('email', email)
                .single();

            if (error && error.code !== 'PGRST116') throw error;
            return data || null;
        } catch (error) {
            console.error('Error in findByEmail:', error.message);
            throw error;
        }
    }

    /**
     * Crear nuevo usuario (Nota: El registro real se hace vía Supabase Auth, esto es para el perfil)
     */
    static async createProfile(profileData) {
        try {
            const { data, error } = await supabaseAdmin
                .from('profiles')
                .insert([profileData])
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error creating profile:', error.message);
            throw error;
        }
    }

    /**
     * Actualizar usuario
     */
    static async update(id, userData) {
        try {
            const { data, error } = await supabaseAdmin
                .from('profiles')
                .update(userData)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating profile:', error.message);
            throw error;
        }
    }

    /**
     * Eliminar usuario
     */
    static async delete(id) {
        try {
            const { error } = await supabaseAdmin
                .from('profiles')
                .delete()
                .eq('id', id);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error deleting profile:', error.message);
            throw error;
        }
    }

    /**
     * Obtener todos los usuarios
     */
    static async findAll(filters = {}) {
        try {
            let queryBuilder = supabaseAdmin
                .from('profiles')
                .select('*', { count: 'exact' });

            if (filters.rol) {
                queryBuilder = queryBuilder.eq('rol', filters.rol);
            }

            if (filters.estado) {
                queryBuilder = queryBuilder.eq('estado', filters.estado);
            }

            if (filters.search) {
                queryBuilder = queryBuilder.or(`nombre.ilike.%${filters.search}%,apellido.ilike.%${filters.search}%,email.ilike.%${filters.search}%`);
            }

            // Paginación
            const page = parseInt(filters.page) || 1;
            const limit = parseInt(filters.limit) || 20;
            const from = (page - 1) * limit;
            const to = from + limit - 1;

            const { data, error, count } = await queryBuilder
                .order('created_at', { ascending: false })
                .range(from, to);

            if (error) throw error;
            return { data, count };
        } catch (error) {
            console.error('Error finding users:', error.message);
            throw error;
        }
    }

    /**
     * Generar token JWT (Opcional, Supabase ya provee tokens)
     */
    static generateToken(user) {
        const payload = {
            id: user.id,
            email: user.email,
            rol: user.rol,
            nombre: `${user.nombre} ${user.apellido}`
        };

        return jwt.sign(
            payload,
            process.env.JWT_SECRET || 'trujillo_turismo_secret_key',
            { expiresIn: '24h' }
        );
    }
}

module.exports = Usuario;
Usuario;