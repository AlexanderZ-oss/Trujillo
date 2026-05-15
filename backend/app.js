// app.js - Punto de entrada principal del backend con Supabase

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');

// Importar rutas
const authRoutes = require('./routes/authRoutes');
const hotelRoutes = require('./routes/hotelRoutes');
const restauranteRoutes = require('./routes/restauranteRoutes');
const actividadRoutes = require('./routes/actividadRoutes');
const diversionRoutes = require('./routes/diversionRoutes');
const adminRoutes = require('./routes/adminRoutes');
const reporteRoutes = require('./routes/reporteRoutes');

// Importar middleware
const { errorHandler } = require('./middleware/errorMiddleware');
const { authenticateToken, requireAdmin } = require('./middleware/authMiddleware');

// Importar configuración de Supabase
const { testConnection } = require('./config/supabase');

// Configurar Express
const app = express();
const PORT = process.env.PORT || 5000;

// Trust proxy (importante para Vercel, Heroku, etc.)
app.set('trust proxy', 1);

// Configuración de seguridad mejorada
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
      imgSrc: ["'self'", "data:", "https:", "http:"],
      connectSrc: [
        "'self'",
        process.env.SUPABASE_URL || '',
        "https://*.supabase.co"
      ].filter(Boolean)
    }
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Configuración de CORS mejorada
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5000',
  process.env.FRONTEND_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null
].filter(Boolean);

const corsOptions = {
  origin: function (origin, callback) {
    // Permitir requests sin origin (como mobile apps o curl)
    if (!origin) return callback(null, true);

    if (allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
      callback(null, true);
    } else {
      callback(new Error('No permitido por CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

app.use(cors(corsOptions));

// Middleware para parsing de JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compresión GZIP
app.use(compression());

// Logging
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Rate limiting general
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // límite de 100 peticiones por IP
  message: {
    success: false,
    message: 'Demasiadas peticiones desde esta IP, por favor inténtalo de nuevo más tarde.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Rate limiting estricto para autenticación
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // máximo 5 intentos de login
  message: {
    success: false,
    message: 'Demasiados intentos de inicio de sesión. Por favor, espera 15 minutos.'
  },
  skipSuccessfulRequests: true
});

app.use('/api/', generalLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, '../frontend')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    database: 'Supabase',
    version: '2.0.0'
  });
});

// Swagger documentation
if (process.env.NODE_ENV !== 'production') {
  try {
    const swaggerUi = require('swagger-ui-express');
    const swaggerJsdoc = require('swagger-jsdoc');

    const swaggerOptions = {
      definition: {
        openapi: '3.0.0',
        info: {
          title: 'Trujillo Turismo API',
          version: '2.0.0',
          description: 'API para el sistema de turismo de Trujillo - Powered by Supabase',
          contact: {
            name: 'Trujillo Turismo',
            email: 'info@trujilloturismo.com'
          }
        },
        servers: [
          {
            url: `http://localhost:${PORT}/api`,
            description: 'Servidor de desarrollo'
          }
        ],
        components: {
          securitySchemes: {
            bearerAuth: {
              type: 'http',
              scheme: 'bearer',
              bearerFormat: 'JWT',
              description: 'Token JWT de Supabase Auth'
            }
          }
        },
        security: [{
          bearerAuth: []
        }]
      },
      apis: ['./routes/*.js', './controllers/*.js']
    };

    const swaggerSpec = swaggerJsdoc(swaggerOptions);
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
      customCss: '.swagger-ui .topbar { display: none }',
      customSiteTitle: 'Trujillo Turismo API Documentation'
    }));
  } catch (error) {
    console.warn('⚠️ Swagger no disponible en este entorno');
  }
}

// Rutas API
app.use('/api/auth', authRoutes);
app.use('/api/hoteles', hotelRoutes);
app.use('/api/restaurantes', restauranteRoutes);
app.use('/api/actividades', actividadRoutes);
app.use('/api/diversion', diversionRoutes);
app.use('/api/admin', authenticateToken, requireAdmin, adminRoutes);
app.use('/api/reportes', authenticateToken, reporteRoutes);

// Ruta para servir el frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Middleware de manejo de errores
app.use(errorHandler);

// Inicializar servidor
const startServer = async () => {
  try {
    console.log('🔄 Iniciando servidor...');
    console.log(`📍 Entorno: ${process.env.NODE_ENV || 'development'}`);

    // Probar conexión a Supabase
    await testConnection();
    console.log('✅ Conexión a Supabase establecida correctamente');

    app.listen(PORT, () => {
      console.log('═══════════════════════════════════════════════════════');
      console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`);
      console.log(`📚 Documentación API: http://localhost:${PORT}/api-docs`);
      console.log(`🌐 Frontend: http://localhost:${PORT}`);
      console.log(`🗄️ Base de datos: Supabase (PostgreSQL)`);
      console.log(`🔐 Autenticación: Supabase Auth`);
      console.log('═══════════════════════════════════════════════════════');
    });
  } catch (error) {
    console.error('❌ Error al conectar con Supabase:', error.message);
    console.log('⚠️ Iniciando servidor sin conexión a base de datos...');
    console.log('⚠️ Verifica tu configuración en .env');

    app.listen(PORT, () => {
      console.log('═══════════════════════════════════════════════════════');
      console.log(`🚀 Servidor (Modo Offline) ejecutándose en puerto ${PORT}`);
      console.log(`🌐 Frontend: http://localhost:${PORT}`);
      console.log('⚠️ Base de datos NO conectada - Funcionalidad limitada');
      console.log('═══════════════════════════════════════════════════════');
    });
  }
};

// Manejar cierre gracioso
process.on('SIGTERM', () => {
  console.log('🛑 Recibido SIGTERM. Cerrando servidor...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 Recibido SIGINT. Cerrando servidor...');
  process.exit(0);
});

// Manejo de errores no capturados
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled Rejection:', error);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

// Iniciar servidor
startServer();