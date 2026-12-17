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
  sqliteDb.pragma('foreign_keys = ON');

  // Criar tabelas automaticamente
  initSqliteTables(sqliteDb);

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

function initSqliteTables(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      color TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE UNIQUE INDEX IF NOT EXISTS categories_user_name_unique ON categories (user_id, name);

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      user_id TEXT NOT NULL,
      category_id TEXT,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
      due_date TEXT,
      completed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS tasks_user_status_due_idx ON tasks (user_id, status, due_date);
    CREATE INDEX IF NOT EXISTS tasks_category_idx ON tasks (category_id);
  `);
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

  // Remover ILIKE e usar LIKE (SQLite é case-insensitive com COLLATE NOCASE)
  converted = converted.replace(/ILIKE/g, 'LIKE');

  // Remover LOWER() em índices
  converted = converted.replace(/LOWER\(([^)]+)\)/g, '$1');

  // Remover NULLS LAST
  converted = converted.replace(/NULLS LAST/g, '');

  // Remover triggers PostgreSQL
  converted = converted.replace(/CREATE OR REPLACE FUNCTION.*?LANGUAGE plpgsql;/gs, '');
  converted = converted.replace(/DROP TRIGGER.*?;/g, '');
  converted = converted.replace(/CREATE TRIGGER.*?EXECUTE FUNCTION.*?;/g, '');

  // Remover ::varchar e ::text casts
  converted = converted.replace(/::varchar/g, '');
  converted = converted.replace(/::text/g, '');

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
