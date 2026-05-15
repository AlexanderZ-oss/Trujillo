// Usuario.js - Modelo de usuario

const { executeQuery, executeStoredProcedure } = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class Usuario {
    /**
     * Buscar usuario por ID
     */
    static async findById(id) {
        try {
            const query = `
                SELECT 
                    UsuarioID, Nombre, Apellido, Email, Telefono, 
                    FechaNacimiento, Rol, Estado, FechaRegistro, 
                    UltimoAcceso, AvatarURL, Newsletter
                FROM Usuarios 
                WHERE UsuarioID = @id
            `;
            
            const result = await executeQuery(query, { id });
            return result[0] || null;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Buscar usuario por email
     */
    static async findByEmail(email) {
        try {
            const query = `
                SELECT * FROM Usuarios 
                WHERE Email = @email
            `;
            
            const result = await executeQuery(query, { email });
            return result[0] || null;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Crear nuevo usuario
     */
    static async create(userData) {
        try {
            // Verificar si el email ya existe
            const existingUser = await this.findByEmail(userData.email);
            if (existingUser) {
                throw new Error('El email ya está registrado');
            }

            // Hash de la contraseña
            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(userData.password, salt);

            const query = `
                INSERT INTO Usuarios (
                    Nombre, Apellido, Email, PasswordHash, Telefono,
                    FechaNacimiento, Rol, Estado, Newsletter
                ) VALUES (
                    @nombre, @apellido, @email, @passwordHash, @telefono,
                    @fechaNacimiento, @rol, @estado, @newsletter
                );
                SELECT SCOPE_IDENTITY() AS UsuarioID;
            `;

            const params = {
                nombre: userData.nombre,
                apellido: userData.apellido,
                email: userData.email,
                passwordHash,
                telefono: userData.telefono || null,
                fechaNacimiento: userData.fechaNacimiento || null,
                rol: userData.rol || 'usuario',
                estado: userData.estado || 'activo',
                newsletter: userData.newsletter || 0
            };

            const result = await executeQuery(query, params);
            return await this.findById(result[0].UsuarioID);
        } catch (error) {
            throw error;
        }
    }

    /**
     * Actualizar usuario
     */
    static async update(id, userData) {
        try {
            const updateFields = [];
            const params = { id };

            if (userData.nombre !== undefined) {
                updateFields.push('Nombre = @nombre');
                params.nombre = userData.nombre;
            }
            if (userData.apellido !== undefined) {
                updateFields.push('Apellido = @apellido');
                params.apellido = userData.apellido;
            }
            if (userData.telefono !== undefined) {
                updateFields.push('Telefono = @telefono');
                params.telefono = userData.telefono;
            }
            if (userData.fechaNacimiento !== undefined) {
                updateFields.push('FechaNacimiento = @fechaNacimiento');
                params.fechaNacimiento = userData.fechaNacimiento;
            }
            if (userData.rol !== undefined) {
                updateFields.push('Rol = @rol');
                params.rol = userData.rol;
            }
            if (userData.estado !== undefined) {
                updateFields.push('Estado = @estado');
                params.estado = userData.estado;
            }
            if (userData.avatarURL !== undefined) {
                updateFields.push('AvatarURL = @avatarURL');
                params.avatarURL = userData.avatarURL;
            }
            if (userData.newsletter !== undefined) {
                updateFields.push('Newsletter = @newsletter');
                params.newsletter = userData.newsletter;
            }

            if (updateFields.length === 0) {
                return await this.findById(id);
            }

            updateFields.push('FechaActualizacion = GETDATE()');

            const query = `
                UPDATE Usuarios 
                SET ${updateFields.join(', ')}
                WHERE UsuarioID = @id;
                
                SELECT * FROM Usuarios WHERE UsuarioID = @id;
            `;

            const result = await executeQuery(query, params);
            return result[0];
        } catch (error) {
            throw error;
        }
    }

    /**
     * Eliminar usuario
     */
    static async delete(id) {
        try {
            const query = 'DELETE FROM Usuarios WHERE UsuarioID = @id';
            await executeQuery(query, { id });
            return true;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener todos los usuarios
     */
    static async findAll(filters = {}) {
        try {
            let query = `
                SELECT 
                    UsuarioID, Nombre, Apellido, Email, Telefono, 
                    FechaNacimiento, Rol, Estado, FechaRegistro, 
                    UltimoAcceso, AvatarURL, Newsletter
                FROM Usuarios 
                WHERE 1=1
            `;
            
            const params = {};

            if (filters.rol) {
                query += ' AND Rol = @rol';
                params.rol = filters.rol;
            }

            if (filters.estado) {
                query += ' AND Estado = @estado';
                params.estado = filters.estado;
            }

            if (filters.search) {
                query += ' AND (Nombre LIKE @search OR Apellido LIKE @search OR Email LIKE @search)';
                params.search = `%${filters.search}%`;
            }

            // Paginación
            const page = parseInt(filters.page) || 1;
            const limit = parseInt(filters.limit) || 20;
            const offset = (page - 1) * limit;

            query += ` ORDER BY FechaRegistro DESC 
                      OFFSET ${offset} ROWS 
                      FETCH NEXT ${limit} ROWS ONLY`;

            return await executeQuery(query, params);
        } catch (error) {
            throw error;
        }
    }

    /**
     * Contar total de usuarios
     */
    static async count(filters = {}) {
        try {
            let query = 'SELECT COUNT(*) as total FROM Usuarios WHERE 1=1';
            const params = {};

            if (filters.rol) {
                query += ' AND Rol = @rol';
                params.rol = filters.rol;
            }

            if (filters.estado) {
                query += ' AND Estado = @estado';
                params.estado = filters.estado;
            }

            if (filters.search) {
                query += ' AND (Nombre LIKE @search OR Apellido LIKE @search OR Email LIKE @search)';
                params.search = `%${filters.search}%`;
            }

            const result = await executeQuery(query, params);
            return result[0].total;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Verificar contraseña
     */
    static async verifyPassword(email, password) {
        try {
            const user = await this.findByEmail(email);
            if (!user) {
                return null;
            }

            const isValid = await bcrypt.compare(password, user.PasswordHash);
            if (!isValid) {
                return null;
            }

            return user;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Generar token JWT
     */
    static generateToken(user) {
        const payload = {
            id: user.UsuarioID,
            email: user.Email,
            rol: user.Rol,
            nombre: `${user.Nombre} ${user.Apellido}`
        };

        return jwt.sign(
            payload,
            process.env.JWT_SECRET || 'trujillo_turismo_secret_key',
            { expiresIn: '24h' }
        );
    }

    /**
     * Verificar token JWT
     */
    static verifyToken(token) {
        try {
            return jwt.verify(
                token,
                process.env.JWT_SECRET || 'trujillo_turismo_secret_key'
            );
        } catch (error) {
            return null;
        }
    }

    /**
     * Actualizar contraseña
     */
    static async updatePassword(id, newPassword) {
        try {
            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(newPassword, salt);

            const query = `
                UPDATE Usuarios 
                SET PasswordHash = @passwordHash,
                    TokenRecuperacion = NULL,
                    TokenExpiracion = NULL
                WHERE UsuarioID = @id
            `;

            await executeQuery(query, { id, passwordHash });
            return true;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Generar token de recuperación
     */
    static async generateResetToken(email) {
        try {
            const user = await this.findByEmail(email);
            if (!user) {
                throw new Error('Usuario no encontrado');
            }

            const token = Math.random().toString(36).substring(2) + 
                         Date.now().toString(36);
            const expiration = new Date();
            expiration.setHours(expiration.getHours() + 1);

            const query = `
                UPDATE Usuarios 
                SET TokenRecuperacion = @token,
                    TokenExpiracion = @expiration
                WHERE Email = @email
            `;

            await executeQuery(query, {
                email,
                token,
                expiration
            });

            return { user, token };
        } catch (error) {
            throw error;
        }
    }

    /**
     * Validar token de recuperación
     */
    static async validateResetToken(token) {
        try {
            const query = `
                SELECT * FROM Usuarios 
                WHERE TokenRecuperacion = @token 
                AND TokenExpiracion > GETDATE()
            `;

            const result = await executeQuery(query, { token });
            return result[0] || null;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener estadísticas de usuarios
     */
    static async getStatistics() {
        try {
            const query = `
                SELECT 
                    COUNT(*) as total,
                    SUM(CASE WHEN Estado = 'activo' THEN 1 ELSE 0 END) as activos,
                    SUM(CASE WHEN Estado = 'inactivo' THEN 1 ELSE 0 END) as inactivos,
                    SUM(CASE WHEN Estado = 'pendiente' THEN 1 ELSE 0 END) as pendientes,
                    SUM(CASE WHEN Rol = 'admin' THEN 1 ELSE 0 END) as administradores,
                    SUM(CASE WHEN Rol = 'editor' THEN 1 ELSE 0 END) as editores,
                    SUM(CASE WHEN Rol = 'usuario' THEN 1 ELSE 0 END) as usuarios,
                    COUNT(CASE WHEN CAST(FechaRegistro AS DATE) = CAST(GETDATE() AS DATE) THEN 1 END) as nuevos_hoy
                FROM Usuarios
            `;

            const result = await executeQuery(query);
            return result[0];
        } catch (error) {
            throw error;
        }
    }

    /**
     * Obtener actividad reciente
     */
    static async getRecentActivity(userId, limit = 10) {
        try {
            const query = `
                SELECT TOP ${limit}
                    Accion, Detalles, Fecha, Exitoso
                FROM LogsAcceso
                WHERE UsuarioID = @userId
                ORDER BY Fecha DESC
            `;

            return await executeQuery(query, { userId });
        } catch (error) {
            throw error;
        }
    }

    /**
     * Buscar usuarios
     */
    static async search(searchTerm, filters = {}) {
        try {
            let query = `
                SELECT 
                    UsuarioID, Nombre, Apellido, Email, Telefono, 
                    Rol, Estado, FechaRegistro
                FROM Usuarios
                WHERE (Nombre LIKE @search OR 
                      Apellido LIKE @search OR 
                      Email LIKE @search)
            `;

            const params = { search: `%${searchTerm}%` };

            if (filters.rol) {
                query += ' AND Rol = @rol';
                params.rol = filters.rol;
            }

            if (filters.estado) {
                query += ' AND Estado = @estado';
                params.estado = filters.estado;
            }

            query += ' ORDER BY Nombre, Apellido';

            return await executeQuery(query, params);
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Usuario;