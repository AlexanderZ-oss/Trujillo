// js/supabaseClient.js - Cliente Supabase para el frontend

/**
 * Cliente de Supabase para el frontend
 * Este archivo inicializa y configura la conexión con Supabase
 */

// Configuración de Supabase
// IMPORTANTE: Estas claves deben venir de variables de entorno o configuración
const SUPABASE_CONFIG = {
    url: window.ENV?.SUPABASE_URL || 'YOUR_SUPABASE_URL',
    anonKey: window.ENV?.SUPABASE_ANON_KEY || 'YOUR_SUPABASE_ANON_KEY'
};

// Verificar si Supabase está disponible
let supabaseClient = null;

// Función para inicializar Supabase (se llama cuando se carga el script de Supabase)
function initializeSupabase() {
    if (typeof supabase === 'undefined') {
        console.warn('⚠️ Supabase library not loaded. Make sure to include the CDN script.');
        return null;
    }

    if (!SUPABASE_CONFIG.url || SUPABASE_CONFIG.url === 'YOUR_SUPABASE_URL') {
        console.warn('⚠️ Supabase URL not configured. Please set it in configuration.');
        return null;
    }

    if (!SUPABASE_CONFIG.anonKey || SUPABASE_CONFIG.anonKey === 'YOUR_SUPABASE_ANON_KEY') {
        console.warn('⚠️ Supabase Anon Key not configured. Please set it in configuration.');
        return null;
    }

    try {
        supabaseClient = supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
        console.log('✅ Supabase client initialized');
        return supabaseClient;
    } catch (error) {
        console.error('❌ Error initializing Supabase:', error);
        return null;
    }
}

// Función para obtener el cliente Supabase
function getSupabaseClient() {
    if (!supabaseClient) {
        supabaseClient = initializeSupabase();
    }
    return supabaseClient;
}

// Helper para obtener el usuario actual
async function getCurrentUser() {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
        const { data: { user }, error } = await client.auth.getUser();
        if (error) throw error;
        return user;
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

// Helper para obtener el perfil del usuario actual
async function getCurrentProfile() {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
        const user = await getCurrentUser();
        if (!user) return null;

        const { data, error } = await client
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Error getting current profile:', error);
        return null;
    }
}

// Helper para login
async function signIn(email, password) {
    const client = getSupabaseClient();
    if (!client) throw new Error('Supabase client not initialized');

    try {
        const { data, error } = await client.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        // Guardar token en localStorage
        if (data.session) {
            localStorage.setItem('supabase_token', data.session.access_token);
        }

        return data;
    } catch (error) {
        console.error('Login error:', error);
        throw error;
    }
}

// Helper para registro
async function signUp(email, password, userData = {}) {
    const client = getSupabaseClient();
    if (!client) throw new Error('Supabase client not initialized');

    try {
        const { data, error } = await client.auth.signUp({
            email,
            password,
            options: {
                data: userData
            }
        });

        if (error) throw error;
        return data;
    } catch (error) {
        console.error('Signup error:', error);
        throw error;
    }
}

// Helper para logout
async function signOut() {
    const client = getSupabaseClient();
    if (!client) throw new Error('Supabase client not initialized');

    try {
        const { error } = await client.auth.signOut();
        if (error) throw error;

        // Limpiar localStorage
        localStorage.removeItem('supabase_token');
        localStorage.removeItem('user');

        return true;
    } catch (error) {
        console.error('Logout error:', error);
        throw error;
    }
}

// Helper para obtener el token actual
function getAccessToken() {
    const token = localStorage.getItem('supabase_token');
    return token;
}

// Helper para verificar si el usuario está autenticado
async function isAuthenticated() {
    const user = await getCurrentUser();
    return !!user;
}

// Helper para obtener sesión actual
async function getSession() {
    const client = getSupabaseClient();
    if (!client) return null;

    try {
        const { data: { session }, error } = await client.auth.getSession();
        if (error) throw error;
        return session;
    } catch (error) {
        console.error('Error getting session:', error);
        return null;
    }
}

// Listener para cambios en el estado de autenticación
function onAuthStateChange(callback) {
    const client = getSupabaseClient();
    if (!client) return null;

    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
        if (event === 'SIGNED_IN') {
            console.log('✅ User signed in');
            if (session) {
                localStorage.setItem('supabase_token', session.access_token);
            }
        } else if (event === 'SIGNED_OUT') {
            console.log('👋 User signed out');
            localStorage.removeItem('supabase_token');
            localStorage.removeItem('user');
        }

        callback(event, session);
    });

    return subscription;
}

// Helper para hacer queries con manejo de errores
async function query(tableName, options = {}) {
    const client = getSupabaseClient();
    if (!client) throw new Error('Supabase client not initialized');

    try {
        let queryBuilder = client.from(tableName).select(options.select || '*');

        // Aplicar filtros
        if (options.filters) {
            Object.entries(options.filters).forEach(([key, value]) => {
                if (typeof value === 'object' && value.operator) {
                    queryBuilder = queryBuilder[value.operator](key, value.value);
                } else {
                    queryBuilder = queryBuilder.eq(key, value);
                }
            });
        }

        // Aplicar ordenamiento
        if (options.orderBy) {
            const { column, ascending = true } = options.orderBy;
            queryBuilder = queryBuilder.order(column, { ascending });
        }

        // Aplicar límite
        if (options.limit) {
            queryBuilder = queryBuilder.limit(options.limit);
        }

        // Aplicar paginación
        if (options.range) {
            const { from, to } = options.range;
            queryBuilder = queryBuilder.range(from, to);
        }

        const { data, error } = await queryBuilder;

        if (error) throw error;
        return data;
    } catch (error) {
        console.error(`Error querying ${tableName}:`, error);
        throw error;
    }
}

// Exportar para uso global
window.SupabaseHelper = {
    initialize: initializeSupabase,
    getClient: getSupabaseClient,
    getCurrentUser,
    getCurrentProfile,
    signIn,
    signUp,
    signOut,
    getAccessToken,
    isAuthenticated,
    getSession,
    onAuthStateChange,
    query
};

// Inicializar automáticamente cuando se carga la página
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeSupabase);
} else {
    initializeSupabase();
}
