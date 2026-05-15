# ✅ CHECKLIST DE MIGRACIÓN - Trujillo Turismo

## 🎯 Guía Rápida de Implementación

Este checklist te ayudará a completar la migración de SQL Server a Supabase paso a paso.

---

## 📅 FASE 1: PREPARACIÓN (30 minutos)

### Supabase Setup

- [ ] **1.1** Crear cuenta en [Supabase](https://app.supabase.com)
- [ ] **1.2** Crear nuevo proyecto "trujillo-turismo"
  - Región: South America (São Paulo)
  - Contraseña de BD: [Guardar en lugar seguro]
- [ ] **1.3** Esperar 2-3 minutos hasta que el proyecto esté listo
- [ ] **1.4** Copiar credenciales desde Settings → API:
  - [ ] Project URL: `https://xxxxx.supabase.co`
  - [ ] Anon (public) key: `eyJhbGciOiJIUz...`
  - [ ] Service role key: `eyJhbGciOiJIUz...` ⚠️ PRIVADA

### Variables de Entorno

- [ ] **1.5** Copiar `.env.example` a `.env`
  ```bash
  cp .env.example .env
  ```
- [ ] **1.6** Editar `.env` con tus credenciales de Supabase
  - [ ] SUPABASE_URL
  - [ ] SUPABASE_ANON_KEY
  - [ ] SUPABASE_SERVICE_KEY
  - [ ] Guardar archivo

### Verificación

- [ ] **1.7** Archivo `.env` está en `.gitignore`
- [ ] **1.8** No subir `.env` a Git
- [ ] **1.9** Credenciales guardadas en lugar seguro

---

## 📅 FASE 2: BASE DE DATOS (20 minutos)

### Ejecutar Esquema SQL

- [ ] **2.1** Abrir Supabase Dashboard
- [ ] **2.2** Ir a SQL Editor
- [ ] **2.3** Click en "New Query"
- [ ] **2.4** Abrir archivo `backend/migrations/supabase_schema.sql`
- [ ] **2.5** Copiar TODO el contenido
- [ ] **2.6** Pegar en el editor SQL de Supabase
- [ ] **2.7** Click en "Run" (o `Ctrl+Enter`)
- [ ] **2.8** Verificar mensaje: "Success. No rows returned"

### Verificar Tablas Creadas

Ir a Table Editor y verificar que existen:

- [ ] **2.9** ✅ profiles
- [ ] **2.10** ✅ hoteles
- [ ] **2.11** ✅ restaurantes
- [ ] **2.12** ✅ actividades
- [ ] **2.13** ✅ diversion
- [ ] **2.14** ✅ reservas
- [ ] **2.15** ✅ calificaciones
- [ ] **2.16** ✅ favoritos
- [ ] **2.17** ✅ reportes
- [ ] **2.18** ✅ configuraciones
- [ ] **2.19** ✅ logs_acceso

### Verificar Row Level Security

- [ ] **2.20** Ir a Authentication → Policies
- [ ] **2.21** Verificar que hay políticas creadas
- [ ] **2.22** Todas las tablas tienen RLS habilitado

---

## 📅 FASE 3: BACKEND (15 minutos)

### Instalar Dependencias

- [ ] **3.1** Abrir terminal en carpeta `backend`
  ```bash
  cd backend
  ```
- [ ] **3.2** Instalar dependencias
  ```bash
  npm install
  ```
- [ ] **3.3** Verificar instalación de Supabase
  ```bash
  npm list @supabase/supabase-js
  ```

### Probar Servidor

- [ ] **3.4** Iniciar servidor en modo desarrollo
  ```bash
  npm run dev
  ```
- [ ] **3.5** Verificar en consola:
  - [ ] "✅ Conexión a Supabase establecida correctamente"
  - [ ] "🚀 Servidor ejecutándose en puerto 5000"
- [ ] **3.6** Abrir navegador en `http://localhost:5000`
- [ ] **3.7** Verificar que el sitio carga correctamente

### Verificar Health Check

- [ ] **3.8** Abrir `http://localhost:5000/api/health`
- [ ] **3.9** Debe mostrar JSON con:
  ```json
  {
    "success": true,
    "status": "OK",
    "database": "Supabase"
  }
  ```

---

## 📅 FASE 4: FRONTEND (20 minutos)

### Actualizar Configuración

- [ ] **4.1** Abrir `frontend/js/config.js`
- [ ] **4.2** Actualizar:
  - [ ] SUPABASE_URL con tu URL
  - [ ] SUPABASE_ANON_KEY con tu Anon Key
- [ ] **4.3** Guardar archivo

### Agregar CDN de Supabase

Agregar en **TODOS** estos archivos HTML (antes de `</head>`):

```html
<!-- Supabase Client -->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="/js/config.js"></script>
<script src="/js/supabaseClient.js"></script>
```

- [ ] **4.4** `frontend/index.html`
- [ ] **4.5** `frontend/pages/login.html`
- [ ] **4.6** `frontend/pages/registro.html`
- [ ] **4.7** `frontend/pages/hoteles.html`
- [ ] **4.8** `frontend/pages/restaurantes.html`
- [ ] **4.9** `frontend/pages/actividades.html`
- [ ] **4.10** `frontend/pages/diversion.html`
- [ ] **4.11** `frontend/admin/index.html`

### Verificar Frontend

- [ ] **4.12** Con el servidor corriendo, abrir `http://localhost:5000`
- [ ] **4.13** Abrir DevTools (F12) → Console
- [ ] **4.14** Verificar mensaje: "✅ Supabase client initialized"
- [ ] **4.15** No debe haber errores rojos en consola

---

## 📅 FASE 5: AUTENTICACIÓN (15 minutos)

### Crear Usuario Administrador

- [ ] **5.1** Ir a Supabase Dashboard
- [ ] **5.2** Authentication → Users
- [ ] **5.3** Click "Add user" → "Create new user"
- [ ] **5.4** Completar:
  - Email: `admin@trujilloturismo.com`
  - Password: [Contraseña segura] - GUARDAR
  - Auto Confirm User: ✅ Activado
- [ ] **5.5** Click "Create user"
- [ ] **5.6** Copiar el User ID (UUID)

### Configurar Rol de Admin

- [ ] **5.7** Ir a Table Editor → profiles
- [ ] **5.8** Buscar el usuario recién creado (por ID)
- [ ] **5.9** Click en editar (icono de lápiz)
- [ ] **5.10** Cambiar campo `rol` a: `admin`
- [ ] **5.11** Guardar cambios

### Probar Login

- [ ] **5.12** Ir a `http://localhost:5000/pages/login.html`
- [ ] **5.13** Iniciar sesión con:
  - Email: `admin@trujilloturismo.com`
  - Password: [tu contraseña]
- [ ] **5.14** Debe redirigir correctamente
- [ ] **5.15** Verificar que aparece nombre de usuario en header

### Probar Registro

- [ ] **5.16** Ir a `/pages/registro.html`
- [ ] **5.17** Crear usuario de prueba:
  - Nombre: Test
  - Email: test@test.com
  - Password: Test123!
- [ ] **5.18** Verificar registro exitoso
- [ ] **5.19** En Supabase, verificar que apareció en:
  - [ ] Authentication → Users
  - [ ] Table Editor → profiles

---

## 📅 FASE 6: SEGURIDAD (10 minutos)

### Verificar RLS (Row Level Security)

- [ ] **6.1** Con usuario normal (test@test.com), intentar acceder a `/admin`
- [ ] **6.2** Debe mostrar "Acceso denegado"
- [ ] **6.3** Con usuario admin, acceder a `/admin`
- [ ] **6.4** Debe permitir acceso

### Verificar Rate Limiting

- [ ] **6.5** Intentar hacer login con contraseña incorrecta 5 veces seguidas
- [ ] **6.6** En el 6to intento, debe mostrar: "Demasiados intentos"
- [ ] **6.7** Esperar 15 minutos o limpiar cookies para continuar

### Verificar CORS

- [ ] **6.8** Abrir DevTools → Network
- [ ] **6.9** Hacer request a API
- [ ] **6.10** Verificar headers de respuesta incluyen CORS

---

## 📅 FASE 7: DATOS DE PRUEBA (15 minutos)

### Agregar Hoteles de Prueba

- [ ] **7.1** Login como admin
- [ ] **7.2** Ir a `/admin` (panel de administración)
- [ ] **7.3** Crear 2-3 hoteles de prueba
- [ ] **7.4** Verificar que aparecen en `/pages/hoteles.html`

### Agregar Restaurantes de Prueba

- [ ] **7.5** Crear 2-3 restaurantes
- [ ] **7.6** Verificar en `/pages/restaurantes.html`

### Agregar Actividades de Prueba

- [ ] **7.7** Crear 2-3 actividades
- [ ] **7.8** Verificar en `/pages/actividades.html`

---

## 📅 FASE 8: TESTING FINAL (20 minutos)

### Funcionalidad Completa

- [ ] **8.1** Registro de nuevos usuarios funciona
- [ ] **8.2** Login funciona correctamente
- [ ] **8.3** Logout funciona
- [ ] **8.4** Navegación entre páginas sin errores
- [ ] **8.5** Lista de hoteles carga correctamente
- [ ] **8.6** Lista de restaurantes carga correctamente
- [ ] **8.7** Lista de actividades carga correctamente
- [ ] **8.8** Panel admin solo accesible por admins
- [ ] **8.9** Crear nuevo hotel/restaurante desde admin
- [ ] **8.10** Editar contenido desde admin
- [ ] **8.11** Eliminar contenido desde admin

### Responsive Design

- [ ] **8.12** Abrir DevTools → Toggle device toolbar
- [ ] **8.13** Probar en móvil (375px)
- [ ] **8.14** Probar en tablet (768px)
- [ ] **8.15** Probar en desktop (1920px)
- [ ] **8.16** Todo se ve correctamente

### Performance

- [ ] **8.17** Abrir DevTools → Network
- [ ] **8.18** Recargar página
- [ ] **8.19** Tiempo de carga < 2 segundos
- [ ] **8.20** No hay errores 404
- [ ] **8.21** No hay errores de CORS

---

## 📅 FASE 9: DEPLOYMENT (30 minutos)

### Preparar para Producción

- [ ] **9.1** Crear archivo `.gitignore` (ya creado)
- [ ] **9.2** Verificar que `.env` NO está en git
  ```bash
  git status
  # .env NO debe aparecer
  ```
- [ ] **9.3** Commit de cambios
  ```bash
  git add .
  git commit -m "Migration to Supabase complete"
  ```

### Deploy a Vercel (Recomendado)

- [ ] **9.4** Crear cuenta en [Vercel](https://vercel.com)
- [ ] **9.5** Instalar Vercel CLI
  ```bash
  npm i -g vercel
  ```
- [ ] **9.6** En la raíz del proyecto:
  ```bash
  vercel
  ```
- [ ] **9.7** Seguir instrucciones del CLI
- [ ] **9.8** Configurar variables de entorno en Vercel Dashboard:
  - [ ] SUPABASE_URL
  - [ ] SUPABASE_SERVICE_KEY
  - [ ] FRONTEND_URL (tu URL de Vercel)
  - [ ] NODE_ENV=production
- [ ] **9.9** Re-deployar después de configurar variables
- [ ] **9.10** Probar la URL de producción

### Configurar Dominio (Opcional)

- [ ] **9.11** En Vercel, ir a Settings → Domains
- [ ] **9.12** Agregar tu dominio personalizado
- [ ] **9.13** Seguir instrucciones de DNS

---

## 📅 FASE 10: POST-DEPLOYMENT (15 minutos)

### Verificación en Producción

- [ ] **10.1** Abrir URL de producción
- [ ] **10.2** Probar login
- [ ] **10.3** Probar registro
- [ ] **10.4** Verificar todas las páginas cargan
- [ ] **10.5** Verificar admin panel

### Configurar Monitoreo

- [ ] **10.6** En Supabase:
  - [ ] Database → Enable Realtime (si lo usarás)
  - [ ] Settings → Enable Email confirmations (recomendado)
- [ ] **10.7** Configurar Uptime monitoring (opcional)
  - [UptimeRobot](https://uptimerobot.com)
  - [Pingdom](https://www.pingdom.com)

### Backups

- [ ] **10.8** Supabase hace backups automáticos diarios
- [ ] **10.9** Verificar en Supabase → Database → Backups
- [ ] **10.10** Configurar notificaciones de backup

---

## ✅ VERIFICACIÓN FINAL

### Checklist de Calidad

- [ ] ✅ No hay errores en console del navegador
- [ ] ✅ No hay errores en logs del servidor
- [ ] ✅ Autenticación funciona 100%
- [ ] ✅ RLS (seguridad) verificada
- [ ] ✅ CORS configurado correctamente
- [ ] ✅ Rate limiting probado
- [ ] ✅ Todas las páginas cargan
- [ ] ✅ Responsive en todos los dispositivos
- [ ] ✅ Performance aceptable (< 2s carga)
- [ ] ✅ Deployment exitoso
- [ ] ✅ Dominio configurado (si aplica)
- [ ] ✅ Monitoreo configurado
- [ ] ✅ Backups verificados

---

## 🎉 ¡MIGRACIÓN COMPLETADA!

Si todos los checkboxes están marcados, **¡FELICIDADES!** 🎊

Tu aplicación ahora está:

- ✅ Migrada a Supabase
- ✅ Con seguridad mejorada (RLS)
- ✅ Escalable en la nube
- ✅ En producción
- ✅ Lista para crecer

---

## 📞 ¿Necesitas Ayuda?

Si algo no funciona:

1. **Revisa los logs**:
   - Backend: Terminal donde corre el servidor
   - Frontend: DevTools → Console
   - Supabase: Dashboard → Logs

2. **Consulta la documentación**:
   - [INSTALACION.md](./INSTALACION.md) - Guía detallada
   - [RESUMEN_CAMBIOS.md](./RESUMEN_CAMBIOS.md) - Qué cambió
   - [README.md](./README.md) - Documentación general

3. **Troubleshooting común**:
   - Limpiar cache del navegador
   - Verificar variables de entorno
   - Revisar credenciales de Supabase
   - Verificar que el proyecto Supabase está activo

---

## 📊 Tiempo Total Estimado

- **Configuración Inicial**: 30 min
- **Base de Datos**: 20 min
- **Backend**: 15 min
- **Frontend**: 20 min
- **Autenticación**: 15 min
- **Seguridad**: 10 min
- **Datos de Prueba**: 15 min
- **Testing**: 20 min
- **Deployment**: 30 min
- **Post-Deployment**: 15 min

**TOTAL**: ~3 horas aproximadamente

---

**Última actualización:** 2026-01-21  
**Versión del Checklist:** 1.0.0  
**Estado:** ✅ Listo para usar
