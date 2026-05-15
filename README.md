# 🏛️ Trujillo Turismo - Sistema de Gestión Turística

> Sistema web completo para la gestión y promoción del turismo en Trujillo, Perú. Migrado a **Supabase** con seguridad mejorada y arquitectura escalable.

[![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)](https://github.com/yourusername/trujillo-turismo)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org)
[![Supabase](https://img.shields.io/badge/database-Supabase-success.svg)](https://supabase.com)
[![License](https://img.shields.io/badge/license-MIT-orange.svg)](LICENSE)

---

## 📋 Descripción

**Trujillo Turismo** es una plataforma web moderna que permite:

- 🏨 **Gestión de Hoteles**: Información completa de alojamientos
- 🍽️ **Restaurantes**: Directorio de gastronomía local
- 🎉 **Actividades**: Agenda de eventos y festividades
- 🎵 **Diversión**: Bares, discotecas y entretenimiento nocturno
- 👤 **Gestión de Usuarios**: Registro, login y perfiles
- ⭐ **Reseñas**: Sistema de calificaciones y comentarios
- 📊 **Panel Admin**: Gestión completa del contenido

---

## ✨ Características Principales

### 🔐 Seguridad

- ✅ **Autenticación robusta** con Supabase Auth
- ✅ **Row Level Security (RLS)** en todas las tablas
- ✅ **JWT tokens** para sesiones seguras
- ✅ **Rate limiting** anti-brute force
- ✅ **CORS configurado** correctamente
- ✅ **Validación de datos** en frontend y backend

### 🚀 Rendimiento

- ✅ **Base de datos en la nube** (Supabase PostgreSQL)
- ✅ **Compression GZIP** activado
- ✅ **Índices optimizados** en BD
- ✅ **CDN de Supabase** para archivos
- ✅ **Lazy loading** de imágenes

### 📱 Experiencia de Usuario

- ✅ **Diseño responsive** (mobile-first)
- ✅ **Interfaz moderna** y atractiva
- ✅ **Animaciones suaves** CSS
- ✅ **Notificaciones** en tiempo real
- ✅ **Búsqueda avanzada** de contenido

---

## 🛠️ Tecnologías Utilizadas

### Backend

- **Node.js** (v18+) - Runtime
- **Express** - Framework web
- **Supabase** - Base de datos PostgreSQL + Auth
- **Helmet** - Seguridad HTTP
- **Morgan** - Logging
- **Express Validator** - Validación
- **Compression** - GZIP
- **Rate Limit** - Control de tráfico

### Frontend

- **HTML5** - Estructura
- **CSS3** - Estilos (con variables y grid)
- **JavaScript (Vanilla)** - Lógica
- **Supabase Client** - Comunicación con BD
- **Font Awesome** - Iconos
- **Google Fonts** - Tipografías

### Base de Datos

- **PostgreSQL** (vía Supabase)
- **Row Level Security (RLS)**
- **Triggers automáticos**
- **Índices optimizados**
- **Backup automático**

---

## 📦 Instalación

### Requisitos Previos

- Node.js >= 18.0.0
- npm o yarn
- Cuenta en Supabase (gratis)

### Pasos de Instalación

1. **Clonar el repositorio**

```bash
git clone https://github.com/yourusername/trujillo-turismo.git
cd trujillo-turismo
```

2. **Instalar dependencias del backend**

```bash
cd backend
npm install
```

3. **Configurar variables de entorno**

```bash
cp .env.example .env
# Edita .env con tus credenciales de Supabase
```

4. **Configurar Supabase**

Ver la [Guía de Instalación Completa](./INSTALACION.md) para configurar Supabase paso a paso.

5. **Ejecutar el esquema SQL**

- Ve a tu proyecto en Supabase
- SQL Editor → New Query
- Copia y ejecuta `backend/migrations/supabase_schema.sql`

6. **Iniciar el servidor**

```bash
npm run dev
```

El servidor estará disponible en `http://localhost:5000`

---

## 📚 Documentación

- 📖 [Guía de Instalación Completa](./INSTALACION.md)
- 📋 [Plan de Migración a Supabase](./MIGRACION_SUPABASE.md)
- 📊 [Resumen de Cambios](./RESUMEN_CAMBIOS.md)
- 🔧 [Configuración de Variables de Entorno](./.env.example)

---

## 🏗️ Estructura del Proyecto

```
trujillo-web/
├── backend/
│   ├── config/
│   │   ├── supabase.js          # Cliente Supabase
│   │   └── database.js          # [Deprecated] SQL Server
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── hotelController.js
│   │   └── ...
│   ├── middleware/
│   │   ├── authMiddleware.js    # Autenticación con Supabase
│   │   └── errorMiddleware.js
│   ├── migrations/
│   │   └── supabase_schema.sql  # Esquema PostgreSQL
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── ...
│   ├── app.js                   # Entrada principal
│   └── package.json
├── frontend/
│   ├── admin/
│   │   └── index.html
│   ├── css/
│   │   ├── style.css
│   │   ├── animaciones.css
│   │   └── responsive.css
│   ├── js/
│   │   ├── config.js            # Configuración global
│   │   ├── supabaseClient.js    # Cliente Supabase frontend
│   │   ├── auth.js
│   │   └── main.js
│   ├── pages/
│   │   ├── login.html
│   │   ├── registro.html
│   │   ├── hoteles.html
│   │   └── ...
│   └── index.html
├── .env.example                 # Template de variables
├── .gitignore
├── README.md                    # Este archivo
├── INSTALACION.md
├── MIGRACION_SUPABASE.md
└── RESUMEN_CAMBIOS.md
```

---

## 🔧 Configuración

### Variables de Entorno

Copia `.env.example` a `.env` y configura:

```env
# Servidor
NODE_ENV=development
PORT=5000

# Supabase
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=tu_anon_key
SUPABASE_SERVICE_KEY=tu_service_role_key

# Frontend
FRONTEND_URL=http://localhost:5000
```

### Frontend

Edita `frontend/js/config.js`:

```javascript
window.ENV = {
  SUPABASE_URL: 'https://xxxxx.supabase.co',
  SUPABASE_ANON_KEY: 'tu_anon_key',
  // ... otras configuraciones
};
```

---

## 🚀 Deployment

### Vercel (Recomendado)

```bash
npm i -g vercel
vercel
```

Configura las variables de entorno en el dashboard de Vercel.

### Otras Opciones

- **Netlify**: Ver [documentación](https://www.netlify.com/docs/)
- **Railway**: Ver [documentación](https://docs.railway.app/)
- **Heroku**: Ver [documentación](https://devcenter.heroku.com/)

---

## 📖 Uso

### Crear Usuario Administrador

1. Ve a Supabase Dashboard → Authentication → Users
2. Crear nuevo usuario con email y contraseña
3. En Table Editor → profiles, cambia el `rol` a `admin`

### Acceder al Panel Admin

1. Inicia sesión con el usuario admin
2. Ve a `/admin`
3. Gestiona contenido (hoteles, restaurantes, etc.)

### API Endpoints

Ver documentación completa en: `http://localhost:5000/api-docs`

Principales endpoints:

- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/hoteles` - Listar hoteles
- `GET /api/restaurantes` - Listar restaurantes
- `GET /api/actividades` - Listar actividades

---

## 🧪 Testing

```bash
# Ejecutar tests (cuando estén implementados)
npm test

# Test de cobertura
npm run test:coverage
```

---

## 🤝 Contribuir

Las contribuciones son bienvenidas! Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add: Amazing Feature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

### Guía de Estilo

- Usa nombres descriptivos para variables y funciones
- Comenta código complejo
- Sigue las convenciones de JavaScript ES6+
- Prueba tu código antes de hacer PR

---

## 🐛 Reportar Bugs

Abre un [Issue](https://github.com/yourusername/trujillo-turismo/issues) describiendo:

1. Qué estabas haciendo
2. Qué esperabas que pasara
3. Qué pasó realmente
4. Logs de consola (si aplica)

---

## 📝 Changelog

### Version 2.0.0 (2026-01-21)

- ✨ Migración completa a Supabase
- 🔐 Implementación de Row Level Security
- 🚀 Mejora de rendimiento y escalabilidad
- 📚 Documentación completa
- 🔧 Configuración mejorada de CORS y Rate Limiting

### Version 1.0.0

- 🎉 Lanzamiento inicial
- Backend con SQL Server local
- Frontend básico

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

---

## 👥 Autores

- **Trujillo Turismo Team** - *Trabajo Inicial*

---

## 🙏 Agradecimientos

- [Supabase](https://supabase.com) - Por la increíble plataforma
- [Express](https://expressjs.com) - Por el framework robusto
- [Font Awesome](https://fontawesome.com) - Por los iconos
- Comunidad de desarrolladores de Trujillo

---

## 📞 Contacto

- 📧 Email: info@trujilloturismo.com
- 📱 Teléfono: +51 123 456 789
- 🌐 Web: https://trujilloturismo.com

---

## 🌟 Star History

Si este proyecto te ayudó, ¡dale una estrella! ⭐

---

**Hecho con ❤️ en Trujillo, Perú 🇵🇪**

---

<p align="center">
  <img src="https://img.shields.io/badge/Estado-Activo-success" alt="Estado">
  <img src="https://img.shields.io/badge/Mantenimiento-Sí-blue" alt="Mantenimiento">
  <img src="https://img.shields.io/badge/Última%20Actualización-2026--01--21-orange" alt="Última Actualización">
</p>
