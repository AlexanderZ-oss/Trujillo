# 🚀 Plan de Migración a Supabase y Mejoras de Seguridad

## 📋 Resumen Ejecutivo

Este documento detalla la migración completa del sistema de **SQL Server local** a **Supabase (PostgreSQL)**, mejorando la seguridad, escalabilidad y conexión frontend-backend.

## 🎯 Objetivos Principales

1. **Migrar la base de datos** de SQL Server a Supabase PostgreSQL
2. **Mejorar la seguridad** con RLS (Row Level Security) y políticas de acceso
3. **Optimizar la conexión** entre frontend y backend
4. **Implementar autenticación robusta** con Supabase Auth
5. **Añadir validación y sanitización** de datos mejorada

## 📊 Estado Actual vs Estado Deseado

### Estado Actual:
- ❌ SQL Server local (difícil de escalar y costoso)
- ❌ Backend Node.js con conexión directa a BD
- ❌ Sin políticas de seguridad a nivel de base de datos
- ❌ Autenticación manual con JWT
- ❌ Sin validación robusta de CORS

### Estado Deseado:
- ✅ Supabase PostgreSQL (Cloud, escalable, gratis hasta cierto límite)
- ✅ API REST optimizada + Cliente Supabase directo
- ✅ Row Level Security (RLS) configurado
- ✅ Supabase Auth integrado
- ✅ CORS configurado correctamente
- ✅ Variables de entorno seguras
- ✅ Validación de entrada robusta

## 🗄️ Arquitectura de Datos

### Tablas a Migrar:

1. **users** (antes: Usuarios)
   - Gestionado por Supabase Auth
   - Perfil extendido en tabla `profiles`

2. **profiles**
   - Datos adicionales del usuario
   - Relación 1:1 con auth.users

3. **hoteles** (antes: Hoteles)
4. **restaurantes** (antes: Restaurantes)
5. **actividades** (antes: Actividades)
6. **diversion** (antes: Diversion)
7. **reservas** (antes: Reservas)
8. **calificaciones** (antes: Calificaciones)
9. **favoritos** (antes: Favoritos)
10. **reportes** (antes: Reportes)
11. **configuraciones** (antes: Configuraciones)

## 🔐 Mejoras de Seguridad

### 1. Row Level Security (RLS)

```sql
-- Usuarios solo pueden ver sus propios datos
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Admins pueden ver todos los datos
CREATE POLICY "Admins can view all" ON profiles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND rol = 'admin'
    )
  );
```

### 2. Validación de Entrada

- Sanitización de strings (prevención de SQL injection)
- Validación de tipos de datos
- Límites de longitud
- Expresiones regulares para emails, teléfonos, etc.

### 3. CORS Configurado

```javascript
const corsOptions = {
  origin: [
    'http://localhost:3000',
    'http://localhost:5000',
    process.env.FRONTEND_URL
  ].filter(Boolean),
  credentials: true,
  optionsSuccessStatus: 200
};
```

### 4. Rate Limiting Mejorado

```javascript
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // 5 intentos de login
  message: 'Demasiados intentos de inicio de sesión'
});
```

## 📝 Pasos de Implementación

### Fase 1: Configuración de Supabase ✅

1. Crear cuenta en Supabase
2. Crear nuevo proyecto
3. Obtener credenciales (URL + anon key + service key)
4. Configurar variables de entorno

### Fase 2: Migración de Esquema 🔄

1. Convertir SQL Server DDL a PostgreSQL
2. Crear tablas en Supabase
3. Configurar RLS
4. Crear índices y relaciones

### Fase 3: Migración de Backend 🔄

1. Instalar @supabase/supabase-js
2. Reemplazar conexiones SQL Server
3. Actualizar controllers para usar Supabase
4. Implementar autenticación con Supabase Auth
5. Probar endpoints

### Fase 4: Migración de Frontend 🔄

1. Configurar cliente Supabase
2. Actualizar llamadas API
3. Implementar autenticación en cliente
4. Probar UI

### Fase 5: Testing y Optimización 📊

1. Pruebas de seguridad
2. Pruebas de rendimiento
3. Optimización de queries
4. Documentación

## 🛠️ Archivos a Crear/Modificar

### Nuevos Archivos:
- `backend/config/supabase.js` - Cliente Supabase
- `backend/migrations/supabase_schema.sql` - Schema PostgreSQL
- `backend/migrations/seed_data.sql` - Datos iniciales
- `frontend/js/supabaseClient.js` - Cliente frontend
- `.env.example` - Template de variables de entorno

### Archivos a Modificar:
- `backend/config/database.js` - Adaptar o eliminar
- `backend/controllers/*.js` - Usar Supabase en lugar de SQL Server
- `backend/app.js` - Actualizar configuración
- `frontend/js/auth.js` - Usar Supabase Auth
- `frontend/js/api.js` - API calls actualizadas

## 📋 Checklist de Seguridad

- [ ] Variables de entorno no expuestas
- [ ] RLS habilitado en todas las tablas
- [ ] Políticas de acceso configuradas
- [ ] CORS configurado correctamente
- [ ] Rate limiting implementado
- [ ] Validación de entrada en todas las rutas
- [ ] Sanitización de salida
- [ ] HTTPS obligatorio en producción
- [ ] Secrets rotados regularmente
- [ ] Logs de auditoría configurados

## 🎓 Recursos

- [Documentación Supabase](https://supabase.com/docs)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)

## 📞 Soporte

Para problemas de migración, consultar:
1. Logs de Supabase Dashboard
2. Network tab en DevTools
3. Consola del servidor backend

---

**Última actualización:** 2026-01-21
**Estado:** En Progreso 🔄
