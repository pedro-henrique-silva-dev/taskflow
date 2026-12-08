import pg from 'pg';
import Database from 'better-sqlite3';
import { env } from './env.js';

// Colunas DATE voltam como texto 'AAAA-MM-DD', evitando deslocamentos de fuso horário.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value);

// Verifica se deve usar SQLite (para desenvolvimento sem PostgreSQL)
const USE_SQLITE = env.db.useSqlite || process.env.USE_SQLITE === 'true';

export let pool = null;
let sqliteDb = null;

if (USE_SQLITE) {
  // Configuração SQLite para desenvolvimento
  const dbPath = env.db.database || './taskflow.db';
  sqliteDb = new Database(dbPath);
  sqliteDb.pragma('journal_mode = WAL');

  console.log('📦 Usando SQLite para desenvolvimento:', dbPath);
} else {
  // Configuração PostgreSQL
  const connectionConfig = env.db.databaseUrl
    ? { connectionString: env.db.databaseUrl, ssl: { rejectUnauthorized: false } }
    : { ...env.db, max: 10 };
  pool = new pg.Pool(connectionConfig);
}

export async function query(text, params) {
  if (USE_SQLITE) {
    // Converter SQL PostgreSQL para SQLite
    const sql = convertPostgresToSQLite(text);
    const stmt = sqliteDb.prepare(sql);
    try {
      // Se a query tem RETURNING, usar get() para retornar o registro
      if (/RETURNING/i.test(sql)) {
        const result = stmt.get(...(params || []));
        return { rows: result ? [result] : [], rowCount: result ? 1 : 0 };
      }
      // Para SELECT, usar all()
      if (/SELECT/i.test(sql)) {
        const result = stmt.all(...(params || []));
        return { rows: result, rowCount: result.length };
      }
      // Para INSERT/UPDATE/DELETE sem RETURNING, usar run()
      const result = stmt.run(...(params || []));
      return { rows: [], rowCount: result.changes };
    } catch (error) {
      throw error;
    }
  } else {
    return pool.query(text, params);
  }
}

// Conversão básica de SQL PostgreSQL para SQLite
function convertPostgresToSQLite(sql) {
  // Substituir $1, $2 por ?, ?, ?
  let converted = sql.replace(/\$\d+/g, () => '?');

  // Substituir gen_random_uuid() por lower(hex(randomblob(16)))
  converted = converted.replace(/gen_random_uuid\(\)/g, "lower(hex(randomblob(16)))");

  // Substituir NOW() por datetime('now')
  converted = converted.replace(/NOW\(\)/g, "datetime('now')");

  // Substituir TIMESTAMPTZ por TEXT
  converted = converted.replace(/TIMESTAMPTZ/g, 'TEXT');

  // Substituir UUID por TEXT
  converted = converted.replace(/UUID/g, 'TEXT');

  // Substituir VARCHAR(255) por TEXT
  converted = converted.replace(/VARCHAR\(\d+\)/g, 'TEXT');

  // Substituir CHAR(7) por TEXT
  converted = converted.replace(/CHAR\(\d+\)/g, 'TEXT');

  // Substituir INTERVAL por cálculos de data
  converted = converted.replace(/INTERVAL '(\d+) days'/g, "+ '$1 days'");
  converted = converted.replace(/INTERVAL '(\d+) day'/g, "+ '$1 day'");
  converted = converted.replace(/CURRENT_DATE/g, "date('now')");

  // Remover ON DELETE CASCADE/SET NULL (SQLite não suporta bem em todas as versões)
  converted = converted.replace(/ON DELETE CASCADE/g, '');
  converted = converted.replace(/ON DELETE SET NULL/g, '');

  // Substituir ~ por LIKE para pattern matching
  converted = converted.replace(/~/g, 'LIKE');

  // Remover CHECK constraints complexos que SQLite não suporta
  converted = converted.replace(/CHECK \([^)]+\)/g, '');

  return converted;
}

export async function closePool() {
  if (pool) {
    await pool.end();
  }
  if (sqliteDb) {
    sqliteDb.close();
  }
}
