// Hotel.js - Modelo de hotel con Supabase
const { supabaseAdmin } = require('../config/supabase');

class Hotel {
    /**
     * Buscar hotel por ID
     */
    static async findById(id) {
        try {
            const { data, error } = await supabaseAdmin
                .from('hoteles')
                .select('*, profiles(nombre, apellido)')
                .eq('id', id)
                .eq('activo', true)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error finding hotel:', error.message);
            return null;
        }
    }

    /**
     * Crear nuevo hotel
     */
    static async create(hotelData, userId) {
        try {
            const { data, error } = await supabaseAdmin
                .from('hoteles')
                .insert([{ ...hotelData, usuario_creacion_id: userId }])
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error creating hotel:', error.message);
            throw error;
        }
    }

    /**
     * Actualizar hotel
     */
    static async update(id, hotelData) {
        try {
            const { data, error } = await supabaseAdmin
                .from('hoteles')
                .update(hotelData)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating hotel:', error.message);
            throw error;
        }
    }

    /**
     * Eliminar hotel (soft delete)
     */
    static async delete(id) {
        try {
            const { error } = await supabaseAdmin
                .from('hoteles')
                .update({ activo: false })
                .eq('id', id);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error deleting hotel:', error.message);
            throw error;
        }
    }

    /**
     * Obtener todos los hoteles
     */
    static async findAll(filters = {}) {
        try {
            let queryBuilder = supabaseAdmin
                .from('hoteles')
                .select('*', { count: 'exact' })
                .eq('activo', true);

            if (filters.categoria) {
                queryBuilder = queryBuilder.eq('categoria', filters.categoria);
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
            console.error('Error finding hotels:', error.message);
            throw error;
        }
    }
}

module.exports = Hotel;