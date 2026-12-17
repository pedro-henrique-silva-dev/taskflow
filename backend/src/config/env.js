import 'dotenv/config';

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Variável de ambiente obrigatória ausente: ${name}`);
  return value;
}

const jwtSecret = required('JWT_SECRET');
if (jwtSecret.length < 32) {
  throw new Error('JWT_SECRET deve ter pelo menos 32 caracteres.');
}

const useSqlite = process.env.USE_SQLITE === 'true';
const databaseUrl = process.env.DATABASE_URL;

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3333),
  corsOrigins: (process.env.CORS_ORIGIN ?? 'http://localhost:5173,https://benevolent-youtiao-249bd0.netlify.app')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  db: {
    useSqlite,
    databaseUrl,
    host: process.env.DB_HOST ?? process.env.PGHOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? process.env.PGPORT ?? 5432),
    user: useSqlite ? null : (process.env.DB_USER ?? process.env.PGUSER ?? required('DB_USER')),
    password: useSqlite ? null : (process.env.DB_PASSWORD ?? process.env.PGPASSWORD ?? required('DB_PASSWORD')),
    database: process.env.DB_DATABASE ?? process.env.PGDATABASE ?? (useSqlite ? './taskflow.db' : required('DB_NAME')),
  },
  jwt: {
    secret: jwtSecret,
    expiresIn: process.env.JWT_EXPIRES_IN ?? '1d',
  },
});
