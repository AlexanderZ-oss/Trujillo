// Diversion.js - Modelo de diversion con Supabase
const { supabaseAdmin } = require('../config/supabase');

class Diversion {
    /**
     * Buscar diversion por ID
     */
    static async findById(id) {
        try {
            const { data, error } = await supabaseAdmin
                .from('diversion')
                .select('*, profiles(nombre, apellido)')
                .eq('id', id)
                .eq('activo', true)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error finding diversion:', error.message);
            return null;
        }
    }

    /**
     * Crear nueva diversion
     */
    static async create(diversionData, userId) {
        try {
            const { data, error } = await supabaseAdmin
                .from('diversion')
                .insert([{ ...diversionData, usuario_creacion_id: userId }])
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error creating diversion:', error.message);
            throw error;
        }
    }

    /**
     * Actualizar diversion
     */
    static async update(id, diversionData) {
        try {
            const { data, error } = await supabaseAdmin
                .from('diversion')
                .update(diversionData)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating diversion:', error.message);
            throw error;
        }
    }

    /**
     * Eliminar diversion (soft delete)
     */
    static async delete(id) {
        try {
            const { error } = await supabaseAdmin
                .from('diversion')
                .update({ activo: false })
                .eq('id', id);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error deleting diversion:', error.message);
            throw error;
        }
    }

    /**
     * Obtener todas las diversiones
     */
    static async findAll(filters = {}) {
        try {
            let queryBuilder = supabaseAdmin
                .from('diversion')
                .select('*', { count: 'exact' })
                .eq('activo', true);

            if (filters.categoria) {
                queryBuilder = queryBuilder.eq('categoria', filters.categoria);
            }

            if (filters.tipo) {
                queryBuilder = queryBuilder.eq('tipo', filters.tipo);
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
                .order('created_at', { ascending: false })
                .range(from, to);

            if (error) throw error;
            return { data, count };
        } catch (error) {
            console.error('Error finding diversion:', error.message);
            throw error;
        }
    }
}

module.exports = Diversion;