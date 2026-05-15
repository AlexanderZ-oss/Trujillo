-- =============================================
-- Base de datos: TrujilloTurismoDB
-- Descripción: Base de datos para sistema de turismo de Trujillo
-- =============================================

USE master;
GO

IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'TrujilloTurismoDB')
BEGIN
    CREATE DATABASE TrujilloTurismoDB;
    PRINT 'Base de datos TrujilloTurismoDB creada.';
END
GO

USE TrujilloTurismoDB;
GO

-- =============================================
-- Tabla: Usuarios
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Usuarios]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Usuarios] (
        [UsuarioID] INT IDENTITY(1,1) PRIMARY KEY,
        [Nombre] NVARCHAR(100) NOT NULL,
        [Apellido] NVARCHAR(100) NOT NULL,
        [Email] NVARCHAR(255) NOT NULL UNIQUE,
        [PasswordHash] NVARCHAR(255) NOT NULL,
        [Telefono] NVARCHAR(20),
        [FechaNacimiento] DATE,
        [Rol] NVARCHAR(50) DEFAULT 'usuario' CHECK (Rol IN ('usuario', 'editor', 'admin')),
        [Estado] NVARCHAR(20) DEFAULT 'activo' CHECK (Estado IN ('activo', 'inactivo', 'pendiente', 'bloqueado')),
        [FechaRegistro] DATETIME DEFAULT GETDATE(),
        [UltimoAcceso] DATETIME,
        [AvatarURL] NVARCHAR(500),
        [Newsletter] BIT DEFAULT 0,
        [TokenRecuperacion] NVARCHAR(255),
        [TokenExpiracion] DATETIME,
        [IntentosLogin] INT DEFAULT 0,
        [BloqueadoHasta] DATETIME
    );
    PRINT 'Tabla Usuarios creada.';
END
GO

-- =============================================
-- Tabla: Hoteles
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Hoteles]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Hoteles] (
        [HotelID] INT IDENTITY(1,1) PRIMARY KEY,
        [Nombre] NVARCHAR(200) NOT NULL,
        [Descripcion] NVARCHAR(MAX),
        [Ubicacion] NVARCHAR(500) NOT NULL,
        [Latitud] DECIMAL(10, 8),
        [Longitud] DECIMAL(11, 8),
        [Categoria] NVARCHAR(50) CHECK (Categoria IN ('5 Estrellas', '4 Estrellas', '3 Estrellas', 'Boutique', 'Económico', 'Hostal')),
        [PrecioMin] DECIMAL(10, 2),
        [PrecioMax] DECIMAL(10, 2),
        [Telefono] NVARCHAR(20),
        [Email] NVARCHAR(255),
        [SitioWeb] NVARCHAR(500),
        [ImagenURL] NVARCHAR(500),
        [Calificacion] DECIMAL(3, 2) DEFAULT 0,
        [TotalCalificaciones] INT DEFAULT 0,
        [Servicios] NVARCHAR(MAX), -- JSON con servicios
        [Habitaciones] INT,
        [CheckIn] TIME,
        [CheckOut] TIME,
        [Wifi] BIT DEFAULT 0,
        [Parking] BIT DEFAULT 0,
        [Piscina] BIT DEFAULT 0,
        [Spa] BIT DEFAULT 0,
        [Gimnasio] BIT DEFAULT 0,
        [Restaurante] BIT DEFAULT 0,
        [Activo] BIT DEFAULT 1,
        [FechaCreacion] DATETIME DEFAULT GETDATE(),
        [FechaActualizacion] DATETIME DEFAULT GETDATE(),
        [UsuarioCreacionID] INT FOREIGN KEY REFERENCES Usuarios(UsuarioID)
    );
    PRINT 'Tabla Hoteles creada.';
END
GO

-- =============================================
-- Tabla: Restaurantes
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Restaurantes]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Restaurantes] (
        [RestauranteID] INT IDENTITY(1,1) PRIMARY KEY,
        [Nombre] NVARCHAR(200) NOT NULL,
        [Descripcion] NVARCHAR(MAX),
        [Ubicacion] NVARCHAR(500) NOT NULL,
        [Latitud] DECIMAL(10, 8),
        [Longitud] DECIMAL(11, 8),
        [TipoCocina] NVARCHAR(100) CHECK (TipoCocina IN ('Peruana', 'Marina', 'Norteña', 'Internacional', 'Vegetariana', 'Parrilla', 'Criolla', 'Fusión')),
        [PrecioPromedio] NVARCHAR(50),
        [Telefono] NVARCHAR(20),
        [Email] NVARCHAR(255),
        [SitioWeb] NVARCHAR(500),
        [ImagenURL] NVARCHAR(500),
        [Calificacion] DECIMAL(3, 2) DEFAULT 0,
        [TotalCalificaciones] INT DEFAULT 0,
        [Especialidades] NVARCHAR(MAX), -- JSON con especialidades
        [Horario] NVARCHAR(200),
        [Capacidad] INT,
        [Reservas] BIT DEFAULT 1,
        [Delivery] BIT DEFAULT 0,
        [Takeaway] BIT DEFAULT 0,
        [Terraza] BIT DEFAULT 0,
        [Estacionamiento] BIT DEFAULT 0,
        [Wifi] BIT DEFAULT 0,
        [Activo] BIT DEFAULT 1,
        [FechaCreacion] DATETIME DEFAULT GETDATE(),
        [FechaActualizacion] DATETIME DEFAULT GETDATE(),
        [UsuarioCreacionID] INT FOREIGN KEY REFERENCES Usuarios(UsuarioID)
    );
    PRINT 'Tabla Restaurantes creada.';
END
GO

-- =============================================
-- Tabla: Actividades
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Actividades]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Actividades] (
        [ActividadID] INT IDENTITY(1,1) PRIMARY KEY,
        [Titulo] NVARCHAR(200) NOT NULL,
        [Descripcion] NVARCHAR(MAX),
        [Ubicacion] NVARCHAR(500) NOT NULL,
        [Latitud] DECIMAL(10, 8),
        [Longitud] DECIMAL(11, 8),
        [Categoria] NVARCHAR(100) CHECK (Categoria IN ('Festival', 'Cultural', 'Religioso', 'Deportivo', 'Musical', 'Gastronómico', 'Educativo', 'Recreativo')),
        [Mes] NVARCHAR(20) CHECK (Mes IN ('enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre')),
        [FechaEspecifica] DATE,
        [HoraInicio] TIME,
        [HoraFin] TIME,
        [Precio] NVARCHAR(100),
        [ImagenURL] NVARCHAR(500),
        [Organizador] NVARCHAR(200),
        [Contacto] NVARCHAR(200),
        [SitioWeb] NVARCHAR(500),
        [Detalles] NVARCHAR(MAX),
        [Recomendaciones] NVARCHAR(MAX),
        [EsGratuito] BIT DEFAULT 0,
        [RequiereRegistro] BIT DEFAULT 0,
        [Cupos] INT,
        [CuposDisponibles] INT,
        [Activo] BIT DEFAULT 1,
        [FechaCreacion] DATETIME DEFAULT GETDATE(),
        [FechaActualizacion] DATETIME DEFAULT GETDATE(),
        [UsuarioCreacionID] INT FOREIGN KEY REFERENCES Usuarios(UsuarioID)
    );
    PRINT 'Tabla Actividades creada.';
END
GO

-- =============================================
-- Tabla: Diversion
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Diversion]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Diversion] (
        [DiversionID] INT IDENTITY(1,1) PRIMARY KEY,
        [Nombre] NVARCHAR(200) NOT NULL,
        [Descripcion] NVARCHAR(MAX),
        [Ubicacion] NVARCHAR(500) NOT NULL,
        [Latitud] DECIMAL(10, 8),
        [Longitud] DECIMAL(11, 8),
        [Tipo] NVARCHAR(100) CHECK (Tipo IN ('Discoteca', 'Bar', 'Club Nocturno', 'Karaoke', 'Concierto', 'Festival', 'Evento Especial', 'Show', 'Teatro')),
        [Categoria] NVARCHAR(50) CHECK (Categoria IN ('discotecas', 'bares', 'conciertos', 'eventos')),
        [Horario] NVARCHAR(200),
        [Precio] NVARCHAR(100),
        [ImagenURL] NVARCHAR(500),
        [EdadMinima] INT DEFAULT 18,
        [Musica] NVARCHAR(MAX), -- JSON con tipos de música
        [Capacidad] INT,
        [Telefono] NVARCHAR(20),
        [Email] NVARCHAR(255),
        [SitioWeb] NVARCHAR(500),
        [Caracteristicas] NVARCHAR(MAX), -- JSON con características
        [FechaEvento] DATE,
        [HoraEvento] TIME,
        [Artistas] NVARCHAR(MAX),
        [Activo] BIT DEFAULT 1,
        [FechaCreacion] DATETIME DEFAULT GETDATE(),
        [FechaActualizacion] DATETIME DEFAULT GETDATE(),
        [UsuarioCreacionID] INT FOREIGN KEY REFERENCES Usuarios(UsuarioID)
    );
    PRINT 'Tabla Diversion creada.';
END
GO

-- =============================================
-- Tabla: Reservas
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Reservas]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Reservas] (
        [ReservaID] INT IDENTITY(1,1) PRIMARY KEY,
        [UsuarioID] INT FOREIGN KEY REFERENCES Usuarios(UsuarioID),
        [TipoReserva] NVARCHAR(50) CHECK (TipoReserva IN ('hotel', 'restaurante', 'evento', 'actividad')),
        [ReferenciaID] INT, -- ID del hotel, restaurante, etc.
        [FechaReserva] DATETIME DEFAULT GETDATE(),
        [FechaInicio] DATETIME,
        [FechaFin] DATETIME,
        [Personas] INT DEFAULT 1,
        [MontoTotal] DECIMAL(10, 2),
        [Estado] NVARCHAR(20) DEFAULT 'pendiente' CHECK (Estado IN ('pendiente', 'confirmada', 'cancelada', 'completada', 'no_show')),
        [Comentarios] NVARCHAR(MAX),
        [CodigoConfirmacion] NVARCHAR(50) UNIQUE,
        [MetodoPago] NVARCHAR(50),
        [Pagado] BIT DEFAULT 0,
        [FechaPago] DATETIME,
        [Notificado] BIT DEFAULT 0,
        [FechaCreacion] DATETIME DEFAULT GETDATE(),
        [FechaActualizacion] DATETIME DEFAULT GETDATE()
    );
    PRINT 'Tabla Reservas creada.';
END
GO

-- =============================================
-- Tabla: Calificaciones
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Calificaciones]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Calificaciones] (
        [CalificacionID] INT IDENTITY(1,1) PRIMARY KEY,
        [UsuarioID] INT FOREIGN KEY REFERENCES Usuarios(UsuarioID),
        [Tipo] NVARCHAR(50) CHECK (Tipo IN ('hotel', 'restaurante', 'actividad', 'diversion')),
        [ReferenciaID] INT,
        [Puntuacion] INT CHECK (Puntuacion BETWEEN 1 AND 5),
        [Comentario] NVARCHAR(MAX),
        [Fecha] DATETIME DEFAULT GETDATE(),
        [Aprobado] BIT DEFAULT 0,
        [Respuesta] NVARCHAR(MAX),
        [FechaRespuesta] DATETIME
    );
    PRINT 'Tabla Calificaciones creada.';
END
GO

-- =============================================
-- Tabla: Favoritos
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Favoritos]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Favoritos] (
        [FavoritoID] INT IDENTITY(1,1) PRIMARY KEY,
        [UsuarioID] INT FOREIGN KEY REFERENCES Usuarios(UsuarioID),
        [Tipo] NVARCHAR(50) CHECK (Tipo IN ('hotel', 'restaurante', 'actividad', 'diversion')),
        [ReferenciaID] INT,
        [FechaAgregado] DATETIME DEFAULT GETDATE(),
        CONSTRAINT UC_Favorito UNIQUE (UsuarioID, Tipo, ReferenciaID)
    );
    PRINT 'Tabla Favoritos creada.';
END
GO

-- =============================================
-- Tabla: LogsAcceso
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[LogsAcceso]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[LogsAcceso] (
        [LogID] INT IDENTITY(1,1) PRIMARY KEY,
        [UsuarioID] INT FOREIGN KEY REFERENCES Usuarios(UsuarioID),
        [IPAddress] NVARCHAR(45),
        [UserAgent] NVARCHAR(500),
        [Accion] NVARCHAR(100),
        [Detalles] NVARCHAR(MAX),
        [Fecha] DATETIME DEFAULT GETDATE(),
        [Exitoso] BIT DEFAULT 1
    );
    PRINT 'Tabla LogsAcceso creada.';
END
GO

-- =============================================
-- Tabla: Reportes
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Reportes]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Reportes] (
        [ReporteID] INT IDENTITY(1,1) PRIMARY KEY,
        [Tipo] NVARCHAR(50) CHECK (Tipo IN ('usuarios', 'reservas', 'ingresos', 'actividad', 'personalizado')),
        [Nombre] NVARCHAR(200) NOT NULL,
        [Descripcion] NVARCHAR(MAX),
        [Parametros] NVARCHAR(MAX), -- JSON con parámetros
        [Frecuencia] NVARCHAR(50) CHECK (Frecuencia IN ('diario', 'semanal', 'mensual', 'trimestral', 'anual', 'manual')),
        [UltimaGeneracion] DATETIME,
        [ProximaGeneracion] DATETIME,
        [Activo] BIT DEFAULT 1,
        [FechaCreacion] DATETIME DEFAULT GETDATE(),
        [UsuarioCreacionID] INT FOREIGN KEY REFERENCES Usuarios(UsuarioID)
    );
    PRINT 'Tabla Reportes creada.';
END
GO

-- =============================================
-- Tabla: Configuraciones
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Configuraciones]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Configuraciones] (
        [ConfigID] INT IDENTITY(1,1) PRIMARY KEY,
        [Clave] NVARCHAR(100) NOT NULL UNIQUE,
        [Valor] NVARCHAR(MAX),
        [Tipo] NVARCHAR(50) DEFAULT 'text',
        [Categoria] NVARCHAR(100),
        [Descripcion] NVARCHAR(500),
        [Editable] BIT DEFAULT 1,
        [FechaCreacion] DATETIME DEFAULT GETDATE(),
        [FechaActualizacion] DATETIME DEFAULT GETDATE()
    );
    PRINT 'Tabla Configuraciones creada.';
END
GO

-- =============================================
-- Índices para mejorar el rendimiento
-- =============================================

-- Índices para Usuarios
CREATE INDEX IX_Usuarios_Email ON Usuarios(Email);
CREATE INDEX IX_Usuarios_Rol ON Usuarios(Rol);
CREATE INDEX IX_Usuarios_Estado ON Usuarios(Estado);

-- Índices para Hoteles
CREATE INDEX IX_Hoteles_Ubicacion ON Hoteles(Ubicacion);
CREATE INDEX IX_Hoteles_Categoria ON Hoteles(Categoria);
CREATE INDEX IX_Hoteles_Activo ON Hoteles(Activo);
CREATE INDEX IX_Hoteles_Calificacion ON Hoteles(Calificacion);

-- Índices para Restaurantes
CREATE INDEX IX_Restaurantes_TipoCocina ON Restaurantes(TipoCocina);
CREATE INDEX IX_Restaurantes_Ubicacion ON Restaurantes(Ubicacion);
CREATE INDEX IX_Restaurantes_Activo ON Restaurantes(Activo);

-- Índices para Actividades
CREATE INDEX IX_Actividades_Mes ON Actividades(Mes);
CREATE INDEX IX_Actividades_Categoria ON Actividades(Categoria);
CREATE INDEX IX_Actividades_FechaEspecifica ON Actividades(FechaEspecifica);
CREATE INDEX IX_Actividades_Activo ON Actividades(Activo);

-- Índices para Diversion
CREATE INDEX IX_Diversion_Categoria ON Diversion(Categoria);
CREATE INDEX IX_Diversion_Tipo ON Diversion(Tipo);
CREATE INDEX IX_Diversion_FechaEvento ON Diversion(FechaEvento);
CREATE INDEX IX_Diversion_Activo ON Diversion(Activo);

-- Índices para Reservas
CREATE INDEX IX_Reservas_UsuarioID ON Reservas(UsuarioID);
CREATE INDEX IX_Reservas_TipoReserva ON Reservas(TipoReserva);
CREATE INDEX IX_Reservas_Estado ON Reservas(Estado);
CREATE INDEX IX_Reservas_FechaInicio ON Reservas(FechaInicio);

-- Índices para LogsAcceso
CREATE INDEX IX_LogsAcceso_UsuarioID ON LogsAcceso(UsuarioID);
CREATE INDEX IX_LogsAcceso_Fecha ON LogsAcceso(Fecha);
CREATE INDEX IX_LogsAcceso_Accion ON LogsAcceso(Accion);

-- =============================================
-- Procedimientos almacenados
-- =============================================

-- Procedimiento para registrar login
IF EXISTS (SELECT * FROM sys.objects WHERE type = 'P' AND name = 'RegistrarLogin')
DROP PROCEDURE RegistrarLogin;
GO

CREATE PROCEDURE RegistrarLogin
    @UsuarioID INT,
    @IPAddress NVARCHAR(45),
    @UserAgent NVARCHAR(500),
    @Accion NVARCHAR(100),
    @Detalles NVARCHAR(MAX),
    @Exitoso BIT
AS
BEGIN
    SET NOCOUNT ON;
    
    INSERT INTO LogsAcceso (UsuarioID, IPAddress, UserAgent, Accion, Detalles, Exitoso)
    VALUES (@UsuarioID, @IPAddress, @UserAgent, @Accion, @Detalles, @Exitoso);
    
    -- Actualizar último acceso del usuario
    IF @Exitoso = 1 AND @Accion = 'login'
    BEGIN
        UPDATE Usuarios 
        SET UltimoAcceso = GETDATE(),
            IntentosLogin = 0,
            BloqueadoHasta = NULL
        WHERE UsuarioID = @UsuarioID;
    END
    
    -- Incrementar intentos fallidos
    IF @Exitoso = 0 AND @Accion = 'login'
    BEGIN
        UPDATE Usuarios 
        SET IntentosLogin = IntentosLogin + 1
        WHERE UsuarioID = @UsuarioID;
        
        -- Bloquear después de 5 intentos fallidos
        UPDATE Usuarios
        SET BloqueadoHasta = DATEADD(MINUTE, 30, GETDATE())
        WHERE UsuarioID = @UsuarioID AND IntentosLogin >= 5;
    END
END;
GO

-- Procedimiento para obtener estadísticas
IF EXISTS (SELECT * FROM sys.objects WHERE type = 'P' AND name = 'ObtenerEstadisticas')
DROP PROCEDURE ObtenerEstadisticas;
GO

CREATE PROCEDURE ObtenerEstadisticas
    @FechaInicio DATE = NULL,
    @FechaFin DATE = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    IF @FechaInicio IS NULL SET @FechaInicio = DATEADD(DAY, -30, GETDATE());
    IF @FechaFin IS NULL SET @FechaFin = GETDATE();
    
    SELECT 
        -- Total usuarios
        (SELECT COUNT(*) FROM Usuarios WHERE FechaRegistro BETWEEN @FechaInicio AND @FechaFin) AS TotalUsuarios,
        
        -- Usuarios nuevos hoy
        (SELECT COUNT(*) FROM Usuarios WHERE CAST(FechaRegistro AS DATE) = CAST(GETDATE() AS DATE)) AS UsuariosNuevosHoy,
        
        -- Total hoteles
        (SELECT COUNT(*) FROM Hoteles WHERE Activo = 1) AS TotalHoteles,
        
        -- Total restaurantes
        (SELECT COUNT(*) FROM Restaurantes WHERE Activo = 1) AS TotalRestaurantes,
        
        -- Total actividades activas
        (SELECT COUNT(*) FROM Actividades WHERE Activo = 1) AS TotalActividades,
        
        -- Reservas hoy
        (SELECT COUNT(*) FROM Reservas WHERE CAST(FechaReserva AS DATE) = CAST(GETDATE() AS DATE)) AS ReservasHoy,
        
        -- Ingresos hoy
        (SELECT ISNULL(SUM(MontoTotal), 0) FROM Reservas 
         WHERE CAST(FechaReserva AS DATE) = CAST(GETDATE() AS DATE) AND Estado = 'confirmada') AS IngresosHoy,
        
        -- Logins hoy
        (SELECT COUNT(*) FROM LogsAcceso 
         WHERE CAST(Fecha AS DATE) = CAST(GETDATE() AS DATE) AND Accion = 'login' AND Exitoso = 1) AS LoginsHoy;
END;
GO

-- Procedimiento para buscar contenido
IF EXISTS (SELECT * FROM sys.objects WHERE type = 'P' AND name = 'BuscarContenido')
DROP PROCEDURE BuscarContenido;
GO

CREATE PROCEDURE BuscarContenido
    @TerminoBusqueda NVARCHAR(200),
    @Tipo NVARCHAR(50) = NULL,
    @Categoria NVARCHAR(50) = NULL,
    @Pagina INT = 1,
    @RegistrosPorPagina INT = 20
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @Offset INT = (@Pagina - 1) * @RegistrosPorPagina;
    
    -- Buscar en Hoteles
    IF @Tipo IS NULL OR @Tipo = 'hoteles'
    BEGIN
        SELECT 
            'hotel' AS Tipo,
            HotelID AS ID,
            Nombre,
            Descripcion,
            Ubicacion,
            ImagenURL,
            Calificacion,
            Categoria,
            CONCAT('S/', PrecioMin, ' - S/', PrecioMax) AS Precio
        FROM Hoteles
        WHERE Activo = 1
        AND (
            Nombre LIKE '%' + @TerminoBusqueda + '%' OR
            Descripcion LIKE '%' + @TerminoBusqueda + '%' OR
            Ubicacion LIKE '%' + @TerminoBusqueda + '%'
        )
        AND (@Categoria IS NULL OR Categoria = @Categoria)
        
        UNION ALL
    END
    
    -- Buscar en Restaurantes
    IF @Tipo IS NULL OR @Tipo = 'restaurantes'
    BEGIN
        SELECT 
            'restaurante' AS Tipo,
            RestauranteID AS ID,
            Nombre,
            Descripcion,
            Ubicacion,
            ImagenURL,
            Calificacion,
            TipoCocina AS Categoria,
            PrecioPromedio AS Precio
        FROM Restaurantes
        WHERE Activo = 1
        AND (
            Nombre LIKE '%' + @TerminoBusqueda + '%' OR
            Descripcion LIKE '%' + @TerminoBusqueda + '%' OR
            Ubicacion LIKE '%' + @TerminoBusqueda + '%' OR
            TipoCocina LIKE '%' + @TerminoBusqueda + '%'
        )
        AND (@Categoria IS NULL OR TipoCocina = @Categoria)
        
        UNION ALL
    END
    
    -- Buscar en Actividades
    IF @Tipo IS NULL OR @Tipo = 'actividades'
    BEGIN
        SELECT 
            'actividad' AS Tipo,
            ActividadID AS ID,
            Titulo AS Nombre,
            Descripcion,
            Ubicacion,
            ImagenURL,
            0 AS Calificacion,
            Categoria,
            Precio
        FROM Actividades
        WHERE Activo = 1
        AND (
            Titulo LIKE '%' + @TerminoBusqueda + '%' OR
            Descripcion LIKE '%' + @TerminoBusqueda + '%' OR
            Ubicacion LIKE '%' + @TerminoBusqueda + '%' OR
            Categoria LIKE '%' + @TerminoBusqueda + '%'
        )
        AND (@Categoria IS NULL OR Categoria = @Categoria)
        
        UNION ALL
    END
    
    -- Buscar en Diversion
    IF @Tipo IS NULL OR @Tipo = 'diversion'
    BEGIN
        SELECT 
            'diversion' AS Tipo,
            DiversionID AS ID,
            Nombre,
            Descripcion,
            Ubicacion,
            ImagenURL,
            0 AS Calificacion,
            Tipo AS Categoria,
            Precio
        FROM Diversion
        WHERE Activo = 1
        AND (
            Nombre LIKE '%' + @TerminoBusqueda + '%' OR
            Descripcion LIKE '%' + @TerminoBusqueda + '%' OR
            Ubicacion LIKE '%' + @TerminoBusqueda + '%' OR
            Tipo LIKE '%' + @TerminoBusqueda + '%'
        )
        AND (@Categoria IS NULL OR Categoria = @Categoria)
    END
    
    ORDER BY Nombre
    OFFSET @Offset ROWS
    FETCH NEXT @RegistrosPorPagina ROWS ONLY;
    
    -- Total de registros
    SELECT COUNT(*) AS TotalRegistros
    FROM (
        SELECT HotelID FROM Hoteles WHERE Activo = 1 AND (
            Nombre LIKE '%' + @TerminoBusqueda + '%' OR
            Descripcion LIKE '%' + @TerminoBusqueda + '%' OR
            Ubicacion LIKE '%' + @TerminoBusqueda + '%'
        ) AND (@Categoria IS NULL OR Categoria = @Categoria)
        UNION ALL
        SELECT RestauranteID FROM Restaurantes WHERE Activo = 1 AND (
            Nombre LIKE '%' + @TerminoBusqueda + '%' OR
            Descripcion LIKE '%' + @TerminoBusqueda + '%' OR
            Ubicacion LIKE '%' + @TerminoBusqueda + '%' OR
            TipoCocina LIKE '%' + @TerminoBusqueda + '%'
        ) AND (@Categoria IS NULL OR TipoCocina = @Categoria)
        UNION ALL
        SELECT ActividadID FROM Actividades WHERE Activo = 1 AND (
            Titulo LIKE '%' + @TerminoBusqueda + '%' OR
            Descripcion LIKE '%' + @TerminoBusqueda + '%' OR
            Ubicacion LIKE '%' + @TerminoBusqueda + '%' OR
            Categoria LIKE '%' + @TerminoBusqueda + '%'
        ) AND (@Categoria IS NULL OR Categoria = @Categoria)
        UNION ALL
        SELECT DiversionID FROM Diversion WHERE Activo = 1 AND (
            Nombre LIKE '%' + @TerminoBusqueda + '%' OR
            Descripcion LIKE '%' + @TerminoBusqueda + '%' OR
            Ubicacion LIKE '%' + @TerminoBusqueda + '%' OR
            Tipo LIKE '%' + @TerminoBusqueda + '%'
        ) AND (@Categoria IS NULL OR Categoria = @Categoria)
    ) AS Total;
END;
GO

-- =============================================
-- Datos iniciales
-- =============================================

-- Insertar usuario administrador
IF NOT EXISTS (SELECT * FROM Usuarios WHERE Email = 'admin@trujilloturismo.com')
BEGIN
    DECLARE @PasswordHash NVARCHAR(255) = '$2a$10$YourHashedPasswordHere'; -- Password: Admin123!
    
    INSERT INTO Usuarios (Nombre, Apellido, Email, PasswordHash, Telefono, Rol, Estado, Newsletter)
    VALUES ('Administrador', 'Sistema', 'admin@trujilloturismo.com', @PasswordHash, '+51 987 654 321', 'admin', 'activo', 1);
    
    PRINT 'Usuario administrador creado.';
END

-- Insertar configuraciones iniciales
IF NOT EXISTS (SELECT * FROM Configuraciones WHERE Clave = 'sitio_titulo')
BEGIN
    INSERT INTO Configuraciones (Clave, Valor, Tipo, Categoria, Descripcion)
    VALUES 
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
        ('items_por_pagina', '20', 'number', 'Paginación', 'Items por página en listados');
    
    PRINT 'Configuraciones iniciales insertadas.';
END

PRINT '=============================================';
PRINT 'Base de datos configurada exitosamente.';
PRINT 'Usuario administrador: admin@trujilloturismo.com';
PRINT '=============================================';