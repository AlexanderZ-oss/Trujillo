-- =============================================
-- Esquema de Base de Datos para Supabase (PostgreSQL)
-- Proyecto: Trujillo Turismo
-- Descripción: Migración desde SQL Server a PostgreSQL/Supabase
-- =============================================

-- =============================================
-- PARTE 1: EXTENSIONES Y CONFIGURACIÓN
-- =============================================

-- Habilitar extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================
-- PARTE 2: ESQUEMA DE TABLAS
-- =============================================

-- ---------------------------------------------
-- Tabla: profiles
-- Descripción: Perfiles de usuario extendidos (complementa auth.users)
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    nombre VARCHAR(100),
    apellido VARCHAR(100),
    telefono VARCHAR(20),
    fecha_nacimiento DATE,
    rol VARCHAR(50) DEFAULT 'usuario' CHECK (rol IN ('usuario', 'editor', 'admin')),
    estado VARCHAR(20) DEFAULT 'activo' CHECK (estado IN ('activo', 'inactivo', 'pendiente', 'bloqueado')),
    avatar_url TEXT,
    newsletter BOOLEAN DEFAULT false,
    intentos_login INTEGER DEFAULT 0,
    bloqueado_hasta TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para profiles
CREATE INDEX IF NOT EXISTS idx_profiles_rol ON public.profiles(rol);
CREATE INDEX IF NOT EXISTS idx_profiles_estado ON public.profiles(estado);

-- ---------------------------------------------
-- Tabla: hoteles
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS public.hoteles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    ubicacion VARCHAR(500) NOT NULL,
    latitud DECIMAL(10, 8),
    longitud DECIMAL(11, 8),
    categoria VARCHAR(50) CHECK (categoria IN ('5 Estrellas', '4 Estrellas', '3 Estrellas', 'Boutique', 'Económico', 'Hostal')),
    precio_min DECIMAL(10, 2),
    precio_max DECIMAL(10, 2),
    telefono VARCHAR(20),
    email VARCHAR(255),
    sitio_web TEXT,
    imagen_url TEXT,
    calificacion DECIMAL(3, 2) DEFAULT 0,
    total_calificaciones INTEGER DEFAULT 0,
    servicios JSONB, -- Servicios en formato JSON
    habitaciones INTEGER,
    check_in TIME,
    check_out TIME,
    wifi BOOLEAN DEFAULT false,
    parking BOOLEAN DEFAULT false,
    piscina BOOLEAN DEFAULT false,
    spa BOOLEAN DEFAULT false,
    gimnasio BOOLEAN DEFAULT false,
    restaurante BOOLEAN DEFAULT false,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    usuario_creacion_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL
);

-- Índices para hoteles
CREATE INDEX IF NOT EXISTS idx_hoteles_ubicacion ON public.hoteles(ubicacion);
CREATE INDEX IF NOT EXISTS idx_hoteles_categoria ON public.hoteles(categoria);
CREATE INDEX IF NOT EXISTS idx_hoteles_activo ON public.hoteles(activo);
CREATE INDEX IF NOT EXISTS idx_hoteles_calificacion ON public.hoteles(calificacion);

-- ---------------------------------------------
-- Tabla: restaurantes
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS public.restaurantes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    ubicacion VARCHAR(500) NOT NULL,
    latitud DECIMAL(10, 8),
    longitud DECIMAL(11, 8),
    tipo_cocina VARCHAR(100) CHECK (tipo_cocina IN ('Peruana', 'Marina', 'Norteña', 'Internacional', 'Vegetariana', 'Parrilla', 'Criolla', 'Fusión')),
    precio_promedio VARCHAR(50),
    telefono VARCHAR(20),
    email VARCHAR(255),
    sitio_web TEXT,
    imagen_url TEXT,
    calificacion DECIMAL(3, 2) DEFAULT 0,
    total_calificaciones INTEGER DEFAULT 0,
    especialidades JSONB,
    horario VARCHAR(200),
    capacidad INTEGER,
    reservas BOOLEAN DEFAULT true,
    delivery BOOLEAN DEFAULT false,
    takeaway BOOLEAN DEFAULT false,
    terraza BOOLEAN DEFAULT false,
    estacionamiento BOOLEAN DEFAULT false,
    wifi BOOLEAN DEFAULT false,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    usuario_creacion_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL
);

-- Índices para restaurantes
CREATE INDEX IF NOT EXISTS idx_restaurantes_tipo_cocina ON public.restaurantes(tipo_cocina);
CREATE INDEX IF NOT EXISTS idx_restaurantes_ubicacion ON public.restaurantes(ubicacion);
CREATE INDEX IF NOT EXISTS idx_restaurantes_activo ON public.restaurantes(activo);

-- ---------------------------------------------
-- Tabla: actividades
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS public.actividades (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    titulo VARCHAR(200) NOT NULL,
    descripcion TEXT,
    ubicacion VARCHAR(500) NOT NULL,
    latitud DECIMAL(10, 8),
    longitud DECIMAL(11, 8),
    categoria VARCHAR(100) CHECK (categoria IN ('Festival', 'Cultural', 'Religioso', 'Deportivo', 'Musical', 'Gastronómico', 'Educativo', 'Recreativo')),
    mes VARCHAR(20) CHECK (mes IN ('enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre')),
    fecha_especifica DATE,
    hora_inicio TIME,
    hora_fin TIME,
    precio VARCHAR(100),
    imagen_url TEXT,
    organizador VARCHAR(200),
    contacto VARCHAR(200),
    sitio_web TEXT,
    detalles TEXT,
    recomendaciones TEXT,
    es_gratuito BOOLEAN DEFAULT false,
    requiere_registro BOOLEAN DEFAULT false,
    cupos INTEGER,
    cupos_disponibles INTEGER,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    usuario_creacion_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL
);

-- Índices para actividades
CREATE INDEX IF NOT EXISTS idx_actividades_mes ON public.actividades(mes);
CREATE INDEX IF NOT EXISTS idx_actividades_categoria ON public.actividades(categoria);
CREATE INDEX IF NOT EXISTS idx_actividades_fecha_especifica ON public.actividades(fecha_especifica);
CREATE INDEX IF NOT EXISTS idx_actividades_activo ON public.actividades(activo);

-- ---------------------------------------------
-- Tabla: diversion
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS public.diversion (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    ubicacion VARCHAR(500) NOT NULL,
    latitud DECIMAL(10, 8),
    longitud DECIMAL(11, 8),
    tipo VARCHAR(100) CHECK (tipo IN ('Discoteca', 'Bar', 'Club Nocturno', 'Karaoke', 'Concierto', 'Festival', 'Evento Especial', 'Show', 'Teatro')),
    categoria VARCHAR(50) CHECK (categoria IN ('discotecas', 'bares', 'conciertos', 'eventos')),
    horario VARCHAR(200),
    precio VARCHAR(100),
    imagen_url TEXT,
    edad_minima INTEGER DEFAULT 18,
    musica JSONB,
    capacidad INTEGER,
    telefono VARCHAR(20),
    email VARCHAR(255),
    sitio_web TEXT,
    caracteristicas JSONB,
    fecha_evento DATE,
    hora_evento TIME,
    artistas TEXT,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    usuario_creacion_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL
);

-- Índices para diversion
CREATE INDEX IF NOT EXISTS idx_diversion_categoria ON public.diversion(categoria);
CREATE INDEX IF NOT EXISTS idx_diversion_tipo ON public.diversion(tipo);
CREATE INDEX IF NOT EXISTS idx_diversion_fecha_evento ON public.diversion(fecha_evento);
CREATE INDEX IF NOT EXISTS idx_diversion_activo ON public.diversion(activo);

-- ---------------------------------------------
-- Tabla: reservas
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS public.reservas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    tipo_reserva VARCHAR(50) CHECK (tipo_reserva IN ('hotel', 'restaurante', 'evento', 'actividad')),
    referencia_id UUID NOT NULL,
    fecha_reserva TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    fecha_inicio TIMESTAMP WITH TIME ZONE,
    fecha_fin TIMESTAMP WITH TIME ZONE,
    personas INTEGER DEFAULT 1,
    monto_total DECIMAL(10, 2),
    estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmada', 'cancelada', 'completada', 'no_show')),
    comentarios TEXT,
    codigo_confirmacion VARCHAR(50) UNIQUE,
    metodo_pago VARCHAR(50),
    pagado BOOLEAN DEFAULT false,
    fecha_pago TIMESTAMP WITH TIME ZONE,
    notificado BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para reservas
CREATE INDEX IF NOT EXISTS idx_reservas_usuario_id ON public.reservas(usuario_id);
CREATE INDEX IF NOT EXISTS idx_reservas_tipo_reserva ON public.reservas(tipo_reserva);
CREATE INDEX IF NOT EXISTS idx_reservas_estado ON public.reservas(estado);
CREATE INDEX IF NOT EXISTS idx_reservas_fecha_inicio ON public.reservas(fecha_inicio);

-- ---------------------------------------------
-- Tabla: calificaciones
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS public.calificaciones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    tipo VARCHAR(50) CHECK (tipo IN ('hotel', 'restaurante', 'actividad', 'diversion')),
    referencia_id UUID NOT NULL,
    puntuacion INTEGER CHECK (puntuacion BETWEEN 1 AND 5) NOT NULL,
    comentario TEXT,
    aprobado BOOLEAN DEFAULT false,
    respuesta TEXT,
    fecha_respuesta TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para calificaciones
CREATE INDEX IF NOT EXISTS idx_calificaciones_usuario_id ON public.calificaciones(usuario_id);
CREATE INDEX IF NOT EXISTS idx_calificaciones_tipo ON public.calificaciones(tipo);
CREATE INDEX IF NOT EXISTS idx_calificaciones_referencia_id ON public.calificaciones(referencia_id);

-- ---------------------------------------------
-- Tabla: favoritos
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS public.favoritos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    tipo VARCHAR(50) CHECK (tipo IN ('hotel', 'restaurante', 'actividad', 'diversion')),
    referencia_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(usuario_id, tipo, referencia_id)
);

-- Índices para favoritos
CREATE INDEX IF NOT EXISTS idx_favoritos_usuario_id ON public.favoritos(usuario_id);

-- ---------------------------------------------
-- Tabla: reportes
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS public.reportes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tipo VARCHAR(50) CHECK (tipo IN ('usuarios', 'reservas', 'ingresos', 'actividad', 'personalizado')),
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    parametros JSONB,
    frecuencia VARCHAR(50) CHECK (frecuencia IN ('diario', 'semanal', 'mensual', 'trimestral', 'anual', 'manual')),
    ultima_generacion TIMESTAMP WITH TIME ZONE,
    proxima_generacion TIMESTAMP WITH TIME ZONE,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    usuario_creacion_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL
);

-- ---------------------------------------------
-- Tabla: configuraciones
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS public.configuraciones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    clave VARCHAR(100) NOT NULL UNIQUE,
    valor TEXT,
    tipo VARCHAR(50) DEFAULT 'text',
    categoria VARCHAR(100),
    descripcion VARCHAR(500),
    editable BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ---------------------------------------------
-- Tabla: logs_acceso
-- ---------------------------------------------
CREATE TABLE IF NOT EXISTS public.logs_acceso (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    accion VARCHAR(100),
    detalles TEXT,
    exitoso BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para logs_acceso
CREATE INDEX IF NOT EXISTS idx_logs_acceso_usuario_id ON public.logs_acceso(usuario_id);
CREATE INDEX IF NOT EXISTS idx_logs_acceso_created_at ON public.logs_acceso(created_at);
CREATE INDEX IF NOT EXISTS idx_logs_acceso_accion ON public.logs_acceso(accion);

-- =============================================
-- PARTE 3: ROW LEVEL SECURITY (RLS)
-- =============================================

-- Habilitar RLS en todas las tablas
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hoteles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.actividades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diversion ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.calificaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favoritos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reportes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.configuraciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logs_acceso ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------
-- Políticas para profiles
-- ---------------------------------------------

-- Los usuarios pueden ver su propio perfil
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT
    USING (auth.uid() = id);

-- Los usuarios pueden actualizar su propio perfil
CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE
    USING (auth.uid() = id);

-- Los admins pueden ver todos los perfiles
CREATE POLICY "Admins can view all profiles" ON public.profiles
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND rol = 'admin'
        )
    );

-- Los admins pueden actualizar todos los perfiles
CREATE POLICY "Admins can update all profiles" ON public.profiles
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND rol = 'admin'
        )
    );

-- ---------------------------------------------
-- Políticas para contenido público (hoteles, restaurantes, actividades, diversion)
-- ---------------------------------------------

-- Todos pueden ver contenido activo
CREATE POLICY "Public can view active hoteles" ON public.hoteles
    FOR SELECT
    USING (activo = true);

CREATE POLICY "Public can view active restaurantes" ON public.restaurantes
    FOR SELECT
    USING (activo = true);

CREATE POLICY "Public can view active actividades" ON public.actividades
    FOR SELECT
    USING (activo = true);

CREATE POLICY "Public can view active diversion" ON public.diversion
    FOR SELECT
    USING (activo = true);

-- Admins y editores pueden insertar/actualizar
CREATE POLICY "Admins can manage hoteles" ON public.hoteles
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND rol IN ('admin', 'editor')
        )
    );

CREATE POLICY "Admins can manage restaurantes" ON public.restaurantes
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND rol IN ('admin', 'editor')
        )
    );

CREATE POLICY "Admins can manage actividades" ON public.actividades
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND rol IN ('admin', 'editor')
        )
    );

CREATE POLICY "Admins can manage diversion" ON public.diversion
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND rol IN ('admin', 'editor')
        )
    );

-- ---------------------------------------------
-- Políticas para reservas
-- ---------------------------------------------

-- Los usuarios pueden ver sus propias reservas
CREATE POLICY "Users can view own reservas" ON public.reservas
    FOR SELECT
    USING (auth.uid() = usuario_id);

-- Los usuarios pueden crear reservas
CREATE POLICY "Users can create reservas" ON public.reservas
    FOR INSERT
    WITH CHECK (auth.uid() = usuario_id);

-- Los usuarios pueden actualizar sus propias reservas
CREATE POLICY "Users can update own reservas" ON public.reservas
    FOR UPDATE
    USING (auth.uid() = usuario_id);

-- Los admins pueden ver todas las reservas
CREATE POLICY "Admins can view all reservas" ON public.reservas
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND rol = 'admin'
        )
    );

-- ---------------------------------------------
-- Políticas para calificaciones
-- ---------------------------------------------

-- Los usuarios pueden ver calificaciones aprobadas
CREATE POLICY "Users can view approved calificaciones" ON public.calificaciones
    FOR SELECT
    USING (aprobado = true);

-- Los usuarios pueden crear calificaciones
CREATE POLICY "Users can create calificaciones" ON public.calificaciones
    FOR INSERT
    WITH CHECK (auth.uid() = usuario_id);

-- Los admins pueden gestionar calificaciones
CREATE POLICY "Admins can manage calificaciones" ON public.calificaciones
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND rol = 'admin'
        )
    );

-- ---------------------------------------------
-- Políticas para favoritos
-- ---------------------------------------------

-- Los usuarios pueden gestionar sus propios favoritos
CREATE POLICY "Users can manage own favoritos" ON public.favoritos
    FOR ALL
    USING (auth.uid() = usuario_id);

-- ---------------------------------------------
-- Políticas para configuraciones
-- ---------------------------------------------

-- Todos pueden leer configuraciones
CREATE POLICY "Anyone can read configuraciones" ON public.configuraciones
    FOR SELECT
    USING (true);

-- Solo admins pueden actualizar configuraciones
CREATE POLICY "Admins can update configuraciones" ON public.configuraciones
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND rol = 'admin'
        )
    );

-- ---------------------------------------------
-- Políticas para logs_acceso
-- ---------------------------------------------

-- Solo admins pueden ver logs
CREATE POLICY "Admins can view logs" ON public.logs_acceso
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND rol = 'admin'
        )
    );

-- El sistema puede insertar logs (usando service role key)
CREATE POLICY "Service can insert logs" ON public.logs_acceso
    FOR INSERT
    WITH CHECK (true);

-- =============================================
-- PARTE 4: FUNCIONES Y TRIGGERS
-- =============================================

-- Función para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger a todas las tablas con updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_hoteles_updated_at BEFORE UPDATE ON public.hoteles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_restaurantes_updated_at BEFORE UPDATE ON public.restaurantes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_actividades_updated_at BEFORE UPDATE ON public.actividades FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_diversion_updated_at BEFORE UPDATE ON public.diversion FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reservas_updated_at BEFORE UPDATE ON public.reservas FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_configuraciones_updated_at BEFORE UPDATE ON public.configuraciones FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Función para crear perfil automáticamente cuando se registra un usuario
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, nombre, created_at, updated_at)
    VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'nombre', 'Usuario'), NOW(), NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para crear perfil automáticamente
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- PARTE 5: DATOS INICIALES
-- =============================================

-- Insertar configuraciones iniciales
INSERT INTO public.configuraciones (clave, valor, tipo, categoria, descripcion) VALUES
    ('sitio_titulo', 'Trujillo Turismo', 'text', 'General', 'Título del sitio web'),
    ('sitio_descripcion', 'Descubre la belleza de Trujillo', 'text', 'General', 'Descripción del sitio'),
    ('contacto_email', 'info@trujilloturismo.com', 'email', 'Contacto', 'Email de contacto'),
    ('contacto_telefono', '+51 123 456 789', 'text', 'Contacto', 'Teléfono de contacto'),
    ('direccion', 'Trujillo, La Libertad, Perú', 'text', 'Contacto', 'Dirección física'),
    ('facebook_url', 'https://facebook.com/trujilloturismo', 'url', 'Redes Sociales', 'URL de Facebook'),
    ('instagram_url', 'https://instagram.com/trujilloturismo', 'url', 'Redes Sociales', 'URL de Instagram'),
    ('twitter_url', 'https://twitter.com/trujilloturismo', 'url', 'Redes Sociales', 'URL de Twitter'),
    ('youtube_url', 'https://youtube.com/trujilloturismo', 'url', 'Redes Sociales', 'URL de YouTube'),
    ('max_intentos_login', '5', 'number', 'Seguridad', 'Máximo intentos de login fallidos'),
    ('tiempo_bloqueo_minutos', '30', 'number', 'Seguridad', 'Minutos de bloqueo por intentos fallidos'),
    ('session_timeout_minutos', '1440', 'number', 'Seguridad', 'Tiempo de expiración de sesión en minutos'),
    ('items_por_pagina', '20', 'number', 'Paginación', 'Items por página en listados')
ON CONFLICT (clave) DO NOTHING;

-- =============================================
-- FIN DEL ESQUEMA
-- =============================================

-- Mensaje de confirmación
DO $$
BEGIN
    RAISE NOTICE '✅ Esquema de Supabase creado exitosamente';
    RAISE NOTICE '📊 Tablas creadas: 11';
    RAISE NOTICE '🔐 Row Level Security habilitado';
    RAISE NOTICE '⚡ Triggers configurados';
    RAISE NOTICE '🎯 Listo para usar!';
END $$;
