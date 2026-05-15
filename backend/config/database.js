// database.js - [DEPRECATED] 
// Este archivo está desactivado. El proyecto ahora utiliza Supabase (config/supabase.js).

module.exports = {
  connectDB: async () => { console.warn('⚠️ Intentando usar DB deprecada'); return null; },
  testConnection: async () => false,
  executeQuery: async () => { throw new Error('Base de datos SQL Server desactivada. Usa Supabase.'); },
  executeStoredProcedure: async () => { throw new Error('Base de datos SQL Server desactivada. Usa Supabase.'); },
  closeConnection: async () => {},
  sql: {}
};