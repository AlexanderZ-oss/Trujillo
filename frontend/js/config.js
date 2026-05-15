// js/config.js - Configuración global del frontend

/**
 * Configuración de la aplicación
 * Este archivo centraliza toda la configuración del frontend
 */

window.ENV = {
    // API Configuration
    API_URL: window.location.hostname === 'localhost'
        ? 'http://localhost:5000/api'
        : '/api', // En producción usa la URL relativa

    // Supabase Configuration
    // IMPORTANTE: Reemplaza estos valores con tus credenciales de Supabase
    SUPABASE_URL: 'YOUR_SUPABASE_URL', // Ejemplo: https://xxxxx.supabase.co
    SUPABASE_ANON_KEY: 'YOUR_SUPABASE_ANON_KEY',

    // Opciones de la aplicación
    APP_NAME: 'Trujillo Turismo',
    APP_VERSION: '2.0.0',
    DEBUG: window.location.hostname === 'localhost',

    // Configuración de paginación
    ITEMS_PER_PAGE: 12,

    // Tiempos de espera (en milisegundos)
    REQUEST_TIMEOUT: 30000,

    // Configuración de imágenes
    DEFAULT_IMAGE: 'https://via.placeholder.com/400x300?text=Sin+Imagen',
    IMAGE_QUALITY: 80,

    // URLs de redes sociales
    SOCIAL_LINKS: {
        facebook: 'https://facebook.com/trujilloturismo',
        instagram: 'https://instagram.com/trujilloturismo',
        twitter: 'https://twitter.com/trujilloturismo',
        youtube: 'https://youtube.com/trujilloturismo'
    },

    // Información de contacto
    CONTACT: {
        email: 'info@trujilloturismo.com',
        phone: '+51 123 456 789',
        address: 'Trujillo, La Libertad, Perú'
    },

    // Configuración de mapas (si usas Google Maps o Leaflet)
    MAP_CENTER: {
        lat: -8.1116778,
        lng: -79.0287552
    },
    MAP_ZOOM: 13
};

// Helper para hacer peticiones a la API
window.APIHelper = {
    /**
     * Realizar petición GET
     */
    async get(endpoint, options = {}) {
        try {
            const token = localStorage.getItem('supabase_token');
            const headers = {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...options.headers
            };

            const response = await fetch(`${window.ENV.API_URL}${endpoint}`, {
                method: 'GET',
                headers,
                ...options
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Error en la petición');
            }

            return await response.json();
        } catch (error) {
            console.error('GET request error:', error);
            throw error;
        }
    },

    /**
     * Realizar petición POST
     */
    async post(endpoint, data = {}, options = {}) {
        try {
            const token = localStorage.getItem('supabase_token');
            const headers = {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...options.headers
            };

            const response = await fetch(`${window.ENV.API_URL}${endpoint}`, {
                method: 'POST',
                headers,
                body: JSON.stringify(data),
                ...options
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Error en la petición');
            }

            return await response.json();
        } catch (error) {
            console.error('POST request error:', error);
            throw error;
        }
    },

    /**
     * Realizar petición PUT
     */
    async put(endpoint, data = {}, options = {}) {
        try {
            const token = localStorage.getItem('supabase_token');
            const headers = {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...options.headers
            };

            const response = await fetch(`${window.ENV.API_URL}${endpoint}`, {
                method: 'PUT',
                headers,
                body: JSON.stringify(data),
                ...options
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Error en la petición');
            }

            return await response.json();
        } catch (error) {
            console.error('PUT request error:', error);
            throw error;
        }
    },

    /**
     * Realizar petición DELETE
     */
    async delete(endpoint, options = {}) {
        try {
            const token = localStorage.getItem('supabase_token');
            const headers = {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...options.headers
            };

            const response = await fetch(`${window.ENV.API_URL}${endpoint}`, {
                method: 'DELETE',
                headers,
                ...options
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Error en la petición');
            }

            return await response.json();
        } catch (error) {
            console.error('DELETE request error:', error);
            throw error;
        }
    }
};

// Helper para notificaciones
window.NotificationHelper = {
    /**
     * Mostrar notificación de éxito
     */
    success(message, duration = 3000) {
        this.show(message, 'success', duration);
    },

    /**
     * Mostrar notificación de error
     */
    error(message, duration = 5000) {
        this.show(message, 'error', duration);
    },

    /**
     * Mostrar notificación de información
     */
    info(message, duration = 3000) {
        this.show(message, 'info', duration);
    },

    /**
     * Mostrar notificación de advertencia
     */
    warning(message, duration = 4000) {
        this.show(message, 'warning', duration);
    },

    /**
     * Mostrar notificación
     */
    show(message, type = 'info', duration = 3000) {
        // Crear elemento de notificación
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;

        // Estilos inline (puedes moverlos a CSS)
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            borderRadius: '8px',
            backgroundColor: type === 'success' ? '#10b981' :
                type === 'error' ? '#ef4444' :
                    type === 'warning' ? '#f59e0b' : '#3b82f6',
            color: 'white',
            fontWeight: '500',
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            zIndex: '10000',
            animation: 'slideIn 0.3s ease-out',
            maxWidth: '400px',
            wordWrap: 'break-word'
        });

        // Agregar al body
        document.body.appendChild(notification);

        // Remover después de la duración especificada
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, duration);
    }
};

// Helper para formateo
window.FormatHelper = {
    /**
     * Formatear moneda
     */
    currency(amount, currency = 'PEN') {
        return new Intl.NumberFormat('es-PE', {
            style: 'currency',
            currency: currency
        }).format(amount);
    },

    /**
     * Formatear fecha
     */
    date(date, format = 'long') {
        const options = format === 'long'
            ? { year: 'numeric', month: 'long', day: 'numeric' }
            : { year: 'numeric', month: '2-digit', day: '2-digit' };

        return new Intl.DateTimeFormat('es-PE', options).format(new Date(date));
    },

    /**
     * Formatear hora
     */
    time(date) {
        return new Intl.DateTimeFormat('es-PE', {
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date(date));
    },

    /**
     * Truncar texto
     */
    truncate(text, length = 100) {
        if (text.length <= length) return text;
        return text.substring(0, length) + '...';
    }
};

// Log de configuración en desarrollo
if (window.ENV.DEBUG) {
    console.log('🔧 Application Configuration:', window.ENV);
    console.log('📡 API URL:', window.ENV.API_URL);
}
