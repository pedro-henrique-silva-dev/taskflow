-- Seed de demonstração para o TaskFlow (idempotente)
-- Senha do usuário demo: "123456" (hash bcrypt)

WITH demo_user AS (
  INSERT INTO users (name, email, password_hash)
  VALUES (
    'Usuário Demo',
    'demo@taskflow.dev',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy'
  )
  ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
  RETURNING id
),
cat_trabalho AS (
  INSERT INTO categories (user_id, name, color)
  SELECT id, 'Trabalho', '#4f46e5' FROM demo_user
  ON CONFLICT DO NOTHING
  RETURNING id, user_id
),
cat_pessoal AS (
  INSERT INTO categories (user_id, name, color)
  SELECT id, 'Pessoal', '#10b981' FROM demo_user
  ON CONFLICT DO NOTHING
  RETURNING id, user_id
),
cat_estudos AS (
  INSERT INTO categories (user_id, name, color)
  SELECT id, 'Estudos', '#f59e0b' FROM demo_user
  ON CONFLICT DO NOTHING
  RETURNING id, user_id
)
INSERT INTO tasks (user_id, category_id, title, description, priority, status, due_date, completed_at)
SELECT
  u.id,
  (SELECT id FROM categories WHERE user_id = u.id AND name = 'Trabalho' LIMIT 1),
  'Revisar pull requests da sprint',
  'Validar testes unitários e cobertura antes do merge.',
  'high',
  'pending',
  CURRENT_DATE + INTERVAL '1 day',
  NULL
FROM demo_user u
WHERE NOT EXISTS (
  SELECT 1 FROM tasks t WHERE t.user_id = u.id AND t.title = 'Revisar pull requests da sprint'
);
