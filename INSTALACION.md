# 📝 Guía de Instalación y Configuración - Trujillo Turismo

## 🚀 Migración a Supabase - Pasos Completos

Esta guía te llevará paso a paso desde la configuración de Supabase hasta tener tu aplicación funcionando completamente.

---

## 📋 Índice

1. [Requisitos Previos](#requisitos-previos)
2. [Configuración de Supabase](#configuración-de-supabase)
3. [Instalación de Dependencias](#instalación-de-dependencias)
4. [Configuración del Backend](#configuración-del-backend)
5. [Configuración del Frontend](#configuración-del-frontend)
6. [Pruebas y Verificación](#pruebas-y-verificación)
7. [Deployment (Producción)](#deployment-producción)
8. [Troubleshooting](#troubleshooting)

---

## 1️⃣ Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- ✅ **Node.js** (versión 18 o superior)
- ✅ **npm** o **yarn**
- ✅ Una cuenta en [Supabase](https://supabase.com) (gratuita)
- ✅ Git (opcional, para control de versiones)

### Verificar instalación de Node.js

```bash
node --version
# Debe mostrar v18.x.x o superior
```

---

## 2️⃣ Configuración de Supabase

### Paso 2.1: Crear Proyecto en Supabase

1. Ve a [https://app.supabase.com](https://app.supabase.com)
2. Haz clic en **"New Project"**
3. Completa la información:
   - **Name**: `trujillo-turismo` (o el nombre que prefieras)
   - **Database Password**: Crea una contraseña segura y **guárdala**
   - **Region**: Selecciona la más cercana a Perú (por ejemplo: `South America (São Paulo)`)
4. Haz clic en **"Create new project"**
5. Espera 2-3 minutos mientras se crea el proyecto

### Paso 2.2: Obtener Credenciales

Una vez creado el proyecto:

1. Ve a **Settings** → **API**
2. Copia y guarda los siguientes valores:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **Anon (public) key**: Clave pública para el frontend
   - **Service role key**: Clave privada para el backend (⚠️ NUNCA la expongas públicamente)

### Paso 2.3: Ejecutar el Esquema SQL

1. En el dashboard de Supabase, ve a **SQL Editor**
2. Haz clic en **"New Query"**
3. Copia todo el contenido del archivo `backend/migrations/supabase_schema.sql`
4. Pégalo en el editor SQL
5. Haz clic en **"Run"** (o presiona `Ctrl+Enter`)
6. Verifica que no haya errores (deberías ver "Success")

### Paso 2.4: Configurar Autenticación

1. Ve a **Authentication** → **Settings**
2. Configura las opciones:
   - **Enable Email Confirmations**: Activado (opcional, para verificación de email)
   - **Minimum password length**: 8 caracteres
3. En **Email Templates**, personaliza los correos si lo deseas

### Paso 2.5: Configurar Storage (Opcional)

Si vas a subir imágenes:

1. Ve a **Storage**
2. Crea un bucket llamado `images`
3. En **Policies**, agrega una política para permitir lectura pública:
   ```sql
   CREATE POLICY "Public Access"
   ON storage.objects FOR SELECT
   USING (bucket_id = 'images');
   ```

---

## 3️⃣ Instalación de Dependencias

### Paso 3.1: Instalar Dependencias del Backend

```bash
cd backend
npm install
```

Esto instalará todas las dependencias, incluyendo `@supabase/supabase-js`.

### Paso 3.2: Verificar paquetes instalados

```bash
npm list @supabase/supabase-js
# Deberías ver la versión instalada
```

---

## 4️⃣ Configuración del Backend

### Paso 4.1: Crear archivo .env

1. En la raíz del proyecto, copia el archivo de ejemplo:

```bash
cp .env.example .env
```

2. Abre `.env` y completa con tus credenciales de Supabase:

```env
# Servidor
NODE_ENV=development
PORT=5000

# Supabase
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=tu_anon_key_aqui
SUPABASE_SERVICE_KEY=tu_service_role_key_aqui

# JWT (opcional, Supabase ya maneja esto)
JWT_SECRET=clave_secreta_muy_segura_cambiar_en_produccion

# Frontend URL
FRONTEND_URL=http://localhost:5000

# Email (opcional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu_email@gmail.com
EMAIL_PASSWORD=tu_password_app
```

### Paso 4.2: Verificar Configuración

Ejecuta el servidor para verificar que se conecta a Supabase:

```bash
npm run dev
```

Deberías ver:

```
✅ Conexión a Supabase establecida correctamente
🚀 Servidor ejecutándose en puerto 5000
```

Si ves errores, revisa el [Troubleshooting](#troubleshooting).

---

## 5️⃣ Configuración del Frontend

### Paso 5.1: Actualizar config.js

Abre `frontend/js/config.js` y actualiza:

```javascript
window.ENV = {
  // ... otras configuraciones

  // Supabase Configuration
  SUPABASE_URL: 'https://xxxxx.supabase.co', // Tu URL de Supabase
  SUPABASE_ANON_KEY: 'tu_anon_key_aqui',     // Tu Anon Key

  // ... resto de configuraciones
};
```

### Paso 5.2: Agregar CDN de Supabase

En **todos los archivos HTML** del proyecto, agrega el CDN de Supabase antes de cerrar el `</head>`:

```html
<!-- Supabase Client -->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>

<!-- Configuración y Helpers -->
<script src="/js/config.js"></script>
<script src="/js/supabaseClient.js"></script>
```

**Archivos a actualizar:**
- `frontend/index.html`
- `frontend/pages/login.html`
- `frontend/pages/registro.html`
- `frontend/pages/hoteles.html`
- `frontend/pages/restaurantes.html`
- `frontend/pages/actividades.html`
- `frontend/pages/diversion.html`
- `frontend/admin/index.html`

---

## 6️⃣ Pruebas y Verificación

### Paso 6.1: Crear Usuario Administrador

1. Ve a tu proyecto en Supabase
2. Navega a **Authentication** → **Users**
3. Haz clic en **"Add user"** → **"Create new user"**
4. Completa:
   - **Email**: `admin@trujilloturismo.com`
   - **Password**: Una contraseña segura
   - **Auto Confirm User**: Activado
5. Una vez creado, ve a **Table Editor** → **profiles**
6. Encuentra el usuario recién creado
7. Edita y cambia el campo `rol` a `admin`

### Paso 6.2: Probar Login

1. Inicia el servidor: `npm run dev` (en la carpeta backend)
2. Abre el navegador en `http://localhost:5000`
3. Ve a **Login**
4. Usa las credenciales del admin que creaste
5. Deberías poder iniciar sesión correctamente

### Paso 6.3: Probar Registro de Nuevo Usuario

1. Ve a **Registro**
2. Crea un nuevo usuario de prueba
3. Verifica que aparece en **Authentication** → **Users** en Supabase
4. Verifica que se creó automáticamente su perfil en la tabla **profiles**

### Paso 6.4: Verificar Permisos (RLS)

Intenta acceder a datos que no deberías poder ver:

1. Inicia sesión como usuario normal (no admin)
2. Intenta acceder a `/admin` en la URL
3. Deberías ver un mensaje de "Acceso denegado"

Esto confirma que RLS está funcionando correctamente.

---

## 7️⃣ Deployment (Producción)

### Opción A: Vercel

1. Instala Vercel CLI:
```bash
npm i -g vercel
```

2. En la raíz del proyecto:
```bash
vercel
```

3. Configura las variables de entorno en el dashboard de Vercel:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_KEY`
   - `FRONTEND_URL`
   - `NODE_ENV=production`

### Opción B: Netlify

1. Crea un archivo `netlify.toml` en la raíz:

```toml
[build]
  command = "npm install && npm run build"
  publish = "frontend"

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200
```

2. Configura las variables de entorno en Netlify dashboard

### Opción C: Railway

1. Ve a [Railway](https://railway.app)
2. Crea un nuevo proyecto
3. Conecta tu repositorio de GitHub
4. Configura las variables de entorno
5. Deploy automático

---

## 8️⃣ Troubleshooting

### ❌ Error: "Cannot find module '@supabase/supabase-js'"

**Solución:**
```bash
cd backend
npm install @supabase/supabase-js
```

### ❌ Error: "SUPABASE_URL no configurada"

**Solución:**
1. Verifica que el archivo `.env` existe en la raíz del proyecto
2. Verifica que las variables están correctamente escritas (sin espacios)
3. Reinicia el servidor después de modificar `.env`

### ❌ Error: "Row Level Security policy violation"

**Solución:**
1. Verifica que ejecutaste el esquema SQL completo
2. Verifica que las políticas RLS están habilitadas
3. En Supabase, ve a **Database** → **Policies** para revisar

### ❌ Error: "Invalid JWT"

**Solución:**
1. Limpia localStorage: `localStorage.clear()`
2. Cierra sesión e inicia sesión nuevamente
3. Verifica que el token no haya expirado

### ❌ CORS Error en producción

**Solución:**
1. Verifica que `FRONTEND_URL` en `.env` apunta a tu dominio de producción
2. En Supabase, ve a **Settings** → **API** → **CORS** y agrega tu dominio

### ❌ Error: "Database connection failed"

**Solución:**
1. Verifica que tu proyecto de Supabase está activo (no pausado)
2. Verifica las credenciales en `.env`
3. Verifica que tu IP no está bloqueada (Supabase permite todas las IPs por defecto)

---

## 📞 Soporte

Si tienes problemas:

1. **Revisa los logs**: 
   - Backend: Consola del servidor
   - Frontend: DevTools → Console
   - Supabase: Dashboard → Logs

2. **Verifica la configuración**:
   ```bash
   # En el backend
   node -e "require('dotenv').config(); console.log(process.env.SUPABASE_URL)"
   ```

3. **Consulta la documentación**:
   - [Supabase Docs](https://supabase.com/docs)
   - [Supabase Auth](https://supabase.com/docs/guides/auth)
   - [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)

---

## ✅ Checklist de Verificación

Antes de considerar la migración completa:

- [ ] Proyecto de Supabase creado
- [ ] Esquema SQL ejecutado sin errores
- [ ] Credenciales configuradas en `.env`
- [ ] Dependencias del backend instaladas
- [ ] Servidor backend inicia correctamente
- [ ] Configuración del frontend actualizada
- [ ] CDN de Supabase agregado a HTML
- [ ] Usuario admin creado en Supabase
- [ ] Login funciona correctamente
- [ ] Registro de nuevos usuarios funciona
- [ ] RLS (seguridad) verificada
- [ ] Pruebas completas realizadas
- [ ] Listo para deployment

---

**¡Felicidades!** 🎉 Tu aplicación ahora está usando Supabase con seguridad mejorada y escalabilidad en la nube.

**Última actualización:** 2026-01-21
