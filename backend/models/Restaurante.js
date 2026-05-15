// Restaurante.js - Modelo de restaurante con Supabase
const { supabaseAdmin } = require('../config/supabase');

class Restaurante {
    /**
     * Buscar restaurante por ID
     */
    static async findById(id) {
        try {
            const { data, error } = await supabaseAdmin
                .from('restaurantes')
                .select('*, profiles(nombre, apellido)')
                .eq('id', id)
                .eq('activo', true)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error finding restaurante:', error.message);
            return null;
        }
    }

    /**
     * Crear nuevo restaurante
     */
    static async create(restauranteData, userId) {
        try {
            const { data, error } = await supabaseAdmin
                .from('restaurantes')
                .insert([{ ...restauranteData, usuario_creacion_id: userId }])
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error creating restaurante:', error.message);
            throw error;
        }
    }

    /**
     * Actualizar restaurante
     */
    static async update(id, restauranteData) {
        try {
            const { data, error } = await supabaseAdmin
                .from('restaurantes')
                .update(restauranteData)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating restaurante:', error.message);
            throw error;
        }
    }

    /**
     * Eliminar restaurante (soft delete)
     */
    static async delete(id) {
        try {
            const { error } = await supabaseAdmin
                .from('restaurantes')
                .update({ activo: false })
                .eq('id', id);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error deleting restaurante:', error.message);
            throw error;
        }
    }

    /**
     * Obtener todos los restaurantes
     */
    static async findAll(filters = {}) {
        try {
            let queryBuilder = supabaseAdmin
                .from('restaurantes')
                .select('*', { count: 'exact' })
                .eq('activo', true);

            if (filters.tipo_cocina) {
                queryBuilder = queryBuilder.eq('tipo_cocina', filters.tipo_cocina);
            }

            if (filters.search) {
                queryBuilder = queryBuilder.or(`nombre.ilike.%${filters.search}%,descripcion.ilike.%${filters.search}%,ubicacion.ilike.%${filters.search}%`);
            }

            // Paginación
            const page = parseInt(filters.page) || 1;
            const limit = parseInt(filters.limit) || 20;
            const from = (page - 1) * limit;
            const to = from + limit - 1;

            const { data, error, count } = await queryBuilder
                .order('calificacion', { ascending: false })
                .range(from, to);

            if (error) throw error;
            return { data, count };
        } catch (error) {
            console.error('Error finding restaurantes:', error.message);
            throw error;
        }
    }
}

module.exports = Restaurante;