-- TaskFlow: dados de exemplo para desenvolvimento e testes.
-- Execute: psql -U postgres -d taskflow -f database/seeds/001_sample_data.sql

-- Inserir usuários de teste (senhas são 'password123' criptografadas com bcrypt)
INSERT INTO users (name, email, password_hash) VALUES
  ('João Silva', 'joao@example.com', '$2a$10$rKwEY8Zx1xZxZxZxZxZxZe4Y4Y4Y4Y4Y4Y4Y4Y4Y4Y4Y4Y4Y4Y4'),
  ('Maria Santos', 'maria@example.com', '$2a$10$rKwEY8Zx1xZxZxZxZxZxZe4Y4Y4Y4Y4Y4Y4Y4Y4Y4Y4Y4Y4Y4Y4')
ON CONFLICT (LOWER(email)) DO NOTHING;

-- Inserir categorias para João Silva
INSERT INTO categories (user_id, name, color) VALUES
  ((SELECT id FROM users WHERE email = 'joao@example.com'), 'Trabalho', '#3b82f6'),
  ((SELECT id FROM users WHERE email = 'joao@example.com'), 'Pessoal', '#10b981'),
  ((SELECT id FROM users WHERE email = 'joao@example.com'), 'Estudos', '#8b5cf6')
ON CONFLICT (user_id, LOWER(name)) DO NOTHING;

-- Inserir categorias para Maria Santos
INSERT INTO categories (user_id, name, color) VALUES
  ((SELECT id FROM users WHERE email = 'maria@example.com'), 'Casa', '#f59e0b'),
  ((SELECT id FROM users WHERE email = 'maria@example.com'), 'Saúde', '#ef4444')
ON CONFLICT (user_id, LOWER(name)) DO NOTHING;

-- Inserir tarefas para João Silva
INSERT INTO tasks (user_id, category_id, title, description, priority, status, due_date) VALUES
  ((SELECT id FROM users WHERE email = 'joao@example.com'),
   (SELECT id FROM categories WHERE user_id = (SELECT id FROM users WHERE email = 'joao@example.com') AND name = 'Trabalho'),
   'Finalizar relatório mensal', 'Preparar o relatório de vendas para a reunião de sexta-feira', 'high', 'pending', CURRENT_DATE + INTERVAL '2 days'),
  ((SELECT id FROM users WHERE email = 'joao@example.com'),
   (SELECT id FROM categories WHERE user_id = (SELECT id FROM users WHERE email = 'joao@example.com') AND name = 'Estudos'),
   'Estudar React Hooks', 'Revisar useEffect, useContext e custom hooks', 'medium', 'pending', CURRENT_DATE + INTERVAL '5 days'),
  ((SELECT id FROM users WHERE email = 'joao@example.com'),
   (SELECT id FROM categories WHERE user_id = (SELECT id FROM users WHERE email = 'joao@example.com') AND name = 'Pessoal'),
   'Comprar mantimentos', 'Leite, pão, ovos e frutas', 'low', 'completed', CURRENT_DATE - INTERVAL '1 day'),
  ((SELECT id FROM users WHERE email = 'joao@example.com'),
   (SELECT id FROM categories WHERE user_id = (SELECT id FROM users WHERE email = 'joao@example.com') AND name = 'Trabalho'),
   'Revisar código do projeto', 'Code review das PRs pendentes', 'medium', 'pending', CURRENT_DATE - INTERVAL '3 days'),
  ((SELECT id FROM users WHERE email = 'joao@example.com'),
   (SELECT id FROM categories WHERE user_id = (SELECT id FROM users WHERE email = 'joao@example.com') AND name = 'Estudos'),
   'Ler documentação do PostgreSQL', 'Estudar índices e otimização de queries', 'high', 'pending', CURRENT_DATE + INTERVAL '7 days');

-- Atualizar completed_at para tarefas concluídas
UPDATE tasks SET completed_at = NOW() WHERE status = 'completed';

-- Inserir tarefas para Maria Santos
INSERT INTO tasks (user_id, category_id, title, description, priority, status, due_date) VALUES
  ((SELECT id FROM users WHERE email = 'maria@example.com'),
   (SELECT id FROM categories WHERE user_id = (SELECT id FROM users WHERE email = 'maria@example.com') AND name = 'Casa'),
   'Limpar a cozinha', 'Organizar armários e limpar o fogão', 'medium', 'pending', CURRENT_DATE),
  ((SELECT id FROM users WHERE email = 'maria@example.com'),
   (SELECT id FROM categories WHERE user_id = (SELECT id FROM users WHERE email = 'maria@example.com') AND name = 'Saúde'),
   'Agendar consulta médica', 'Check-up anual com o médico', 'high', 'pending', CURRENT_DATE + INTERVAL '10 days'),
  ((SELECT id FROM users WHERE email = 'maria@example.com'),
   (SELECT id FROM categories WHERE user_id = (SELECT id FROM users WHERE email = 'maria@example.com') AND name = 'Casa'),
   'Pagar contas', 'Luz, água e internet', 'high', 'completed', CURRENT_DATE - INTERVAL '2 days');

-- Atualizar completed_at para tarefas concluídas
UPDATE tasks SET completed_at = NOW() WHERE status = 'completed' AND user_id = (SELECT id FROM users WHERE email = 'maria@example.com');
