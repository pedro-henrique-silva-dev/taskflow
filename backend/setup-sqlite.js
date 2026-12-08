import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'taskflow.db');
const migrationPath = path.join(__dirname, '../database/migrations/001_initial_schema_sqlite.sql');

console.log('📦 Configurando SQLite para desenvolvimento...');

// Remover banco existente se desejar recomeçar
if (fs.existsSync(dbPath)) {
  console.log('🗑️  Removendo banco existente...');
  fs.unlinkSync(dbPath);
}

// Criar banco de dados
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

console.log('✅ Banco criado:', dbPath);

// Executar migração
const migration = fs.readFileSync(migrationPath, 'utf-8');
console.log('📝 Executando migração...');

db.exec(migration);

console.log('✨ Migração concluída com sucesso!');
console.log('📊 Banco de dados pronto para uso.');
