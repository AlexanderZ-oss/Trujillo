// Actividad.js - Modelo de actividad con Supabase
const { supabaseAdmin } = require('../config/supabase');

class Actividad {
    /**
     * Buscar actividad por ID
     */
    static async findById(id) {
        try {
            const { data, error } = await supabaseAdmin
                .from('actividades')
                .select('*, profiles(nombre, apellido)')
                .eq('id', id)
                .eq('activo', true)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error finding actividad:', error.message);
            return null;
        }
    }

    /**
     * Crear nueva actividad
     */
    static async create(actividadData, userId) {
        try {
            const { data, error } = await supabaseAdmin
                .from('actividades')
                .insert([{ ...actividadData, usuario_creacion_id: userId }])
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error creating actividad:', error.message);
            throw error;
        }
    }

    /**
     * Actualizar actividad
     */
    static async update(id, actividadData) {
        try {
            const { data, error } = await supabaseAdmin
                .from('actividades')
                .update(actividadData)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating actividad:', error.message);
            throw error;
        }
    }

    /**
     * Eliminar actividad (soft delete)
     */
    static async delete(id) {
        try {
            const { error } = await supabaseAdmin
                .from('actividades')
                .update({ activo: false })
                .eq('id', id);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error deleting actividad:', error.message);
            throw error;
        }
    }

    /**
     * Obtener todas las actividades
     */
    static async findAll(filters = {}) {
        try {
            let queryBuilder = supabaseAdmin
                .from('actividades')
                .select('*', { count: 'exact' })
                .eq('activo', true);

            if (filters.categoria) {
                queryBuilder = queryBuilder.eq('categoria', filters.categoria);
            }

            if (filters.mes) {
                queryBuilder = queryBuilder.eq('mes', filters.mes);
            }

            if (filters.search) {
                queryBuilder = queryBuilder.or(`titulo.ilike.%${filters.search}%,descripcion.ilike.%${filters.search}%,ubicacion.ilike.%${filters.search}%`);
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
            console.error('Error finding actividades:', error.message);
            throw error;
        }
    }
}

module.exports = Actividad;