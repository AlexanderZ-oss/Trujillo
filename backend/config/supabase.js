// config/supabase.js - Configuración del cliente Supabase para el backend

const { createClient } = require('@supabase/supabase-js');

// Validar variables de entorno
if (!process.env.SUPABASE_URL) {
    console.warn('⚠️ SUPABASE_URL no configurada en variables de entorno');
}

if (!process.env.SUPABASE_SERVICE_KEY && !process.env.SUPABASE_ANON_KEY) {
    console.warn('⚠️ SUPABASE_SERVICE_KEY o SUPABASE_ANON_KEY no configuradas');
}

// URL y Keys de Supabase
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY || '';

// Cliente Admin (con service_role key para bypass de RLS cuando sea necesario)
const supabaseAdmin = supabaseUrl && supabaseServiceKey
    ? createClient(supabaseUrl, supabaseServiceKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    })
    : null;

// Cliente Regular (con anon key, respeta RLS)
const supabase = supabaseUrl && process.env.SUPABASE_ANON_KEY
    ? createClient(supabaseUrl, process.env.SUPABASE_ANON_KEY)
    : null;

/**
 * Test de conexión a Supabase
 */
const testConnection = async () => {
    try {
        if (!supabaseAdmin) {
            throw new Error('Cliente Supabase no inicializado. Verifica las variables de entorno.');
        }

        // Intentar hacer una consulta simple
        const { data, error } = await supabaseAdmin
            .from('configuraciones')
            .select('count')
            .limit(1)
            .single();

        if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
            throw error;
        }

        console.log('✅ Conexión a Supabase establecida correctamente');
        return true;
    } catch (error) {
        console.error('❌ Error al conectar con Supabase:', error.message);
        throw error;
    }
};

/**
 * Helper para ejecutar queries con manejo de errores
 */
const executeQuery = async (queryFunc, errorMessage = 'Error en consulta Supabase') => {
    try {
        const result = await queryFunc();

        if (result.error) {
            console.error(`${errorMessage}:`, result.error);
            throw new Error(result.error.message || errorMessage);
        }

        return result.data;
    } catch (error) {
        console.error(`${errorMessage}:`, error);
        throw error;
    }
};

/**
 * Helper para obtener usuario autenticado desde JWT
 */
const getUserFromToken = async (token) => {
    try {
        if (!supabaseAdmin) {
            throw new Error('Cliente Supabase no inicializado');
        }

        const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

        if (error) {
            throw error;
        }

        return user;
    } catch (error) {
        console.error('Error al obtener usuario desde token:', error);
        return null;
    }
};

/**
 * Helper para crear log de acceso
 */
const createAccessLog = async (userId, action, details, ipAddress, userAgent, exitoso = true) => {
    try {
        if (!supabaseAdmin) return;

        await supabaseAdmin
            .from('logs_acceso')
            .insert({
                usuario_id: userId || null,
                accion: action,
                detalles: details,
                ip_address: ipAddress,
                user_agent: userAgent,
                exitoso
            });
    } catch (error) {
        console.error('Error al crear log de acceso:', error);
        // No lanzar error, solo logear
    }
};

/**
 * Helper para verificar si un usuario es admin
 */
const isAdmin = async (userId) => {
    try {
        if (!supabaseAdmin || !userId) return false;

        const { data, error } = await supabaseAdmin
            .from('profiles')
            .select('rol')
            .eq('id', userId)
            .single();

        if (error) {
            console.error('Error al verificar rol de admin:', error);
            return false;
        }

        return data?.rol === 'admin';
    } catch (error) {
        console.error('Error al verificar rol:', error);
        return false;
    }
};

/**
 * Helper para verificar rol del usuario
 */
const hasRole = async (userId, roles = []) => {
    try {
        if (!supabaseAdmin || !userId) return false;

        const { data, error } = await supabaseAdmin
            .from('profiles')
            .select('rol')
            .eq('id', userId)
            .single();

        if (error) {
            console.error('Error al verificar rol:', error);
            return false;
        }

        return roles.includes(data?.rol);
    } catch (error) {
        console.error('Error al verificar rol:', error);
        return false;
    }
};

/**
 * Helper para actualizar calificación promedio
 */
const updateAverageRating = async (table, id) => {
    try {
        if (!supabaseAdmin) return;

        // Calcular promedio de calificaciones
        const { data: calificaciones, error: calcError } = await supabaseAdmin
            .from('calificaciones')
            .select('puntuacion')
            .eq('tipo', table)
            .eq('referencia_id', id)
            .eq('aprobado', true);

        if (calcError) {
            throw calcError;
        }

        if (calificaciones && calificaciones.length > 0) {
            const sum = calificaciones.reduce((acc, curr) => acc + curr.puntuacion, 0);
            const average = sum / calificaciones.length;
            const totalCalificaciones = calificaciones.length;

            // Actualizar en la tabla correspondiente
            const { error: updateError } = await supabaseAdmin
                .from(table)
                .update({
                    calificacion: average.toFixed(2),
                    total_calificaciones: totalCalificaciones
                })
                .eq('id', id);

            if (updateError) {
                throw updateError;
            }
        }
    } catch (error) {
        console.error('Error al actualizar calificación promedio:', error);
        // No lanzar error, solo logear
    }
};

module.exports = {
    supabase,
    supabaseAdmin,
    testConnection,
    executeQuery,
    getUserFromToken,
    createAccessLog,
    isAdmin,
    hasRole,
    updateAverageRating
};
