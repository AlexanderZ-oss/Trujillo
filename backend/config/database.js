// database.js - Configuración de conexión a SQL Server

const sql = require('mssql');

// Configuración de la base de datos
const dbConfig = {
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || 'YourStrong!Passw0rd',
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'TrujilloTurismoDB',
  port: parseInt(process.env.DB_PORT) || 1433,
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: process.env.DB_TRUST_CERT === 'true',
    enableArithAbort: true
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

// Pool de conexiones
let pool = null;

/**
 * Conectar a la base de datos
 */
const connectDB = async () => {
  try {
    if (!pool) {
      pool = await sql.connect(dbConfig);
      console.log('✅ Conectado a SQL Server');
    }
    return pool;
  } catch (error) {
    console.error('❌ Error al conectar a SQL Server:', error.message);
    throw error;
  }
};

/**
 * Probar conexión
 */
const testConnection = async () => {
  try {
    const connection = await connectDB();
    const result = await connection.request().query('SELECT 1 as test');
    return result.recordset[0].test === 1;
  } catch (error) {
    console.error('❌ Error al probar conexión:', error.message);
    throw error;
  }
};

/**
 * Ejecutar consulta
 */
const executeQuery = async (query, params = {}) => {
  let connection = null;
  try {
    connection = await connectDB();
    const request = connection.request();
    
    // Agregar parámetros
    Object.keys(params).forEach(key => {
      request.input(key, params[key]);
    });
    
    const result = await request.query(query);
    return result.recordset;
  } catch (error) {
    console.error('❌ Error en consulta SQL:', error.message);
    console.error('Consulta:', query);
    console.error('Parámetros:', params);
    throw error;
  }
};

/**
 * Ejecutar procedimiento almacenado
 */
const executeStoredProcedure = async (procedureName, params = {}) => {
  let connection = null;
  try {
    connection = await connectDB();
    const request = connection.request();
    
    // Agregar parámetros
    Object.keys(params).forEach(key => {
      request.input(key, params[key]);
    });
    
    const result = await request.execute(procedureName);
    return result.recordset;
  } catch (error) {
    console.error('❌ Error en procedimiento almacenado:', error.message);
    console.error('Procedimiento:', procedureName);
    console.error('Parámetros:', params);
    throw error;
  }
};

/**
 * Iniciar transacción
 */
const beginTransaction = async () => {
  try {
    const connection = await connectDB();
    const transaction = new sql.Transaction(connection);
    await transaction.begin();
    return transaction;
  } catch (error) {
    console.error('❌ Error al iniciar transacción:', error.message);
    throw error;
  }
};

/**
 * Ejecutar consulta en transacción
 */
const executeQueryInTransaction = async (transaction, query, params = {}) => {
  try {
    const request = new sql.Request(transaction);
    
    // Agregar parámetros
    Object.keys(params).forEach(key => {
      request.input(key, params[key]);
    });
    
    const result = await request.query(query);
    return result.recordset;
  } catch (error) {
    console.error('❌ Error en consulta con transacción:', error.message);
    throw error;
  }
};

/**
 * Cerrar conexión
 */
const closeConnection = async () => {
  try {
    if (pool) {
      await pool.close();
      pool = null;
      console.log('🔌 Conexión a SQL Server cerrada');
    }
  } catch (error) {
    console.error('❌ Error al cerrar conexión:', error.message);
    throw error;
  }
};

module.exports = {
  connectDB,
  testConnection,
  executeQuery,
  executeStoredProcedure,
  beginTransaction,
  executeQueryInTransaction,
  closeConnection,
  sql
};