// auth.js - Funcionalidades de autenticación

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        // Cargar usuario desde localStorage
        this.loadUser();

        // Verificar sesión expirada
        this.checkSessionExpiry();

        // Configurar eventos de logout
        this.setupLogoutListeners();
    }

    loadUser() {
        const userData = localStorage.getItem('usuario');
        if (userData) {
            try {
                this.currentUser = JSON.parse(userData);
                this.updateUI();
            } catch (error) {
                console.error('Error cargando usuario:', error);
                localStorage.removeItem('usuario');
            }
        }
    }

    updateUI() {
        if (!this.currentUser) return;

        // Actualizar navbar según el rol
        const navMenu = document.querySelector('.nav-menu');
        if (navMenu) {
            // Remover botones de login/registro si existen
            const loginBtn = navMenu.querySelector('.login-btn');
            const registerBtn = navMenu.querySelector('.register-btn');

            if (loginBtn) loginBtn.remove();
            if (registerBtn) registerBtn.remove();

            // Agregar perfil y logout
            if (!navMenu.querySelector('.user-profile')) {
                const userItem = document.createElement('li');
                userItem.className = 'user-profile';
                userItem.innerHTML = `
                    <a href="#" class="user-link">
                        <i class="fas fa-user-circle"></i>
                        <span>${this.currentUser.nombre.split(' ')[0]}</span>
                        <i class="fas fa-chevron-down"></i>
                    </a>
                    <div class="user-dropdown">
                        <a href="#" class="dropdown-item"><i class="fas fa-user"></i> Mi Perfil</a>
                        ${this.currentUser.rol === 'admin' ?
                        '<a href="../admin/admin.html" class="dropdown-item"><i class="fas fa-cogs"></i> Administración</a>' : ''}
                        <a href="#" class="dropdown-item"><i class="fas fa-heart"></i> Favoritos</a>
                        <a href="#" class="dropdown-item"><i class="fas fa-history"></i> Historial</a>
                        <div class="dropdown-divider"></div>
                        <a href="#" class="dropdown-item logout-btn"><i class="fas fa-sign-out-alt"></i> Cerrar Sesión</a>
                    </div>
                `;

                navMenu.appendChild(userItem);

                // Configurar eventos del dropdown
                const userLink = userItem.querySelector('.user-link');
                const dropdown = userItem.querySelector('.user-dropdown');

                userLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    dropdown.classList.toggle('show');
                });

                // Cerrar dropdown al hacer clic fuera
                document.addEventListener('click', (e) => {
                    if (!userItem.contains(e.target)) {
                        dropdown.classList.remove('show');
                    }
                });

                // Configurar logout desde dropdown
                const logoutBtn = dropdown.querySelector('.logout-btn');
                if (logoutBtn) {
                    logoutBtn.addEventListener('click', (e) => {
                        e.preventDefault();
                        this.logout();
                    });
                }
            }
        }
    }

    async login(email, password) {
        try {
            // En una implementación real, aquí harías una petición al backend
            // Por ahora simulamos una respuesta
            const response = await this.mockLoginRequest(email, password);

            if (response.success) {
                this.currentUser = response.user;
                localStorage.setItem('usuario', JSON.stringify(response.user));
                if (response.token) {
                    localStorage.setItem('token', response.token);
                }
                localStorage.setItem('session_start', new Date().toISOString());
                this.updateUI();

                // Mostrar notificación
                if (typeof showNotification === 'function') {
                    showNotification('¡Bienvenido! Sesión iniciada correctamente.', 'success');
                }

                return { success: true, user: response.user };
            } else {
                throw new Error(response.message || 'Error en el login');
            }
        } catch (error) {
            console.error('Login error:', error);

            if (typeof showNotification === 'function') {
                showNotification(error.message || 'Error al iniciar sesión', 'error');
            }

            return { success: false, message: error.message };
        }
    }

    async register(userData) {
        try {
            // Validar email (debe terminar en .com)
            if (!userData.email.endsWith('.com')) {
                throw new Error('El email debe terminar en .com');
            }

            // Validar contraseña
            if (userData.password.length < 6) {
                throw new Error('La contraseña debe tener al menos 6 caracteres');
            }

            if (userData.password !== userData.confirmPassword) {
                throw new Error('Las contraseñas no coinciden');
            }

            // En una implementación real, aquí harías una petición al backend
            const response = await this.mockRegisterRequest(userData);

            if (response.success) {
                // Auto-login después del registro
                return await this.login(userData.email, userData.password);
            } else {
                throw new Error(response.message || 'Error en el registro');
            }
        } catch (error) {
            console.error('Register error:', error);

            if (typeof showNotification === 'function') {
                showNotification(error.message || 'Error al registrarse', 'error');
            }

            return { success: false, message: error.message };
        }
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('usuario');
        localStorage.removeItem('session_start');
        localStorage.removeItem('rememberMe');

        // Recargar la página para actualizar la UI
        window.location.reload();
    }

    checkSessionExpiry() {
        const sessionStart = localStorage.getItem('session_start');
        if (sessionStart) {
            const sessionDuration = 24 * 60 * 60 * 1000; // 24 horas
            const now = new Date();
            const start = new Date(sessionStart);

            if (now - start > sessionDuration) {
                this.logout();
                if (typeof showNotification === 'function') {
                    showNotification('Tu sesión ha expirado. Por favor, inicia sesión nuevamente.', 'warning');
                }
            }
        }
    }

    setupLogoutListeners() {
        // Escuchar eventos de logout en botones globales
        document.addEventListener('click', (e) => {
            if (e.target.closest('.logout-btn') && !e.target.closest('.user-dropdown')) {
                e.preventDefault();
                this.logout();
            }
        });
    }

    isAuthenticated() {
        return !!this.currentUser;
    }

    isAdmin() {
        return this.currentUser?.rol === 'admin';
    }

    async mockLoginRequest(email, password) {
        // Real API call
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                message: data.message || 'Error en el login'
            };
        }

        return {
            success: true,
            user: data.user,
            token: data.token
        };
    }

    async mockRegisterRequest(userData) {
        // Real API call
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (!response.ok) {
            return {
                success: false,
                message: data.message || 'Error en el registro'
            };
        }

        return {
            success: true,
            user: data.user,
            token: data.token
        };
    }
}

// Inicializar AuthManager
const authManager = new AuthManager();

// Exponer al scope global
window.authManager = authManager;

// Estilos para el dropdown de usuario
const authStyles = document.createElement('style');
authStyles.textContent = `
    .user-profile {
        position: relative;
    }
    
    .user-link {
        display: flex !important;
        align-items: center;
        gap: 8px !important;
        padding: 0.5rem 1rem !important;
    }
    
    .user-link i.fa-chevron-down {
        font-size: 0.8rem;
        transition: transform 0.3s ease;
    }
    
    .user-dropdown {
        position: absolute;
        top: 100%;
        right: 0;
        background: white;
        min-width: 200px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
        border-radius: var(--border-radius);
        padding: 0.5rem 0;
        z-index: 1000;
        opacity: 0;
        visibility: hidden;
        transform: translateY(-10px);
        transition: all 0.3s ease;
    }
    
    .user-dropdown.show {
        opacity: 1;
        visibility: visible;
        transform: translateY(0);
    }
    
    .dropdown-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 0.75rem 1rem;
        color: #333;
        text-decoration: none;
        transition: background 0.3s ease;
        font-size: 0.9rem;
    }
    
    .dropdown-item:hover {
        background: #f8f9fa;
        color: #e74c3c;
    }
    
    .dropdown-divider {
        height: 1px;
        background: #eee;
        margin: 0.5rem 0;
    }
    
    @media (max-width: 768px) {
        .user-dropdown {
            position: static;
            box-shadow: none;
            border-radius: 0;
            background: #f8f9fa;
            opacity: 1;
            visibility: visible;
            transform: none;
            max-height: 0;
            overflow: hidden;
            transition: max-height 0.3s ease;
        }
        
        .user-dropdown.show {
            max-height: 300px;
        }
    }
`;
document.head.appendChild(authStyles);