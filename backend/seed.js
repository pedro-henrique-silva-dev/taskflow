import pg from 'pg';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'taskflow',
});

async function seed() {
  try {
    console.log('🌱 Conectando ao banco de dados...');
    await pool.connect();

    // Hash das senhas
    const passwordHash = await bcrypt.hash('password123', 10);

    console.log('📝 Inserindo usuários...');
    await pool.query(`
      INSERT INTO users (name, email, password_hash) VALUES
        ('João Silva', 'joao@example.com', $1),
        ('Maria Santos', 'maria@example.com', $2)
      ON CONFLICT (LOWER(email)) DO NOTHING
    `, [passwordHash, passwordHash]);

    console.log('📁 Inserindo categorias para João Silva...');
    await pool.query(`
      INSERT INTO categories (user_id, name, color) VALUES
        ((SELECT id FROM users WHERE email = 'joao@example.com'), 'Trabalho', '#3b82f6'),
        ((SELECT id FROM users WHERE email = 'joao@example.com'), 'Pessoal', '#10b981'),
        ((SELECT id FROM users WHERE email = 'joao@example.com'), 'Estudos', '#8b5cf6')
      ON CONFLICT (user_id, LOWER(name)) DO NOTHING
    `);

    console.log('📁 Inserindo categorias para Maria Santos...');
    await pool.query(`
      INSERT INTO categories (user_id, name, color) VALUES
        ((SELECT id FROM users WHERE email = 'maria@example.com'), 'Casa', '#f59e0b'),
        ((SELECT id FROM users WHERE email = 'maria@example.com'), 'Saúde', '#ef4444')
      ON CONFLICT (user_id, LOWER(name)) DO NOTHING
    `);

    console.log('✅ Inserindo tarefas para João Silva...');
    await pool.query(`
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
         'Ler documentação do PostgreSQL', 'Estudar índices e otimização de queries', 'high', 'pending', CURRENT_DATE + INTERVAL '7 days')
    `);

    console.log('✅ Inserindo tarefas para Maria Santos...');
    await pool.query(`
      INSERT INTO tasks (user_id, category_id, title, description, priority, status, due_date) VALUES
        ((SELECT id FROM users WHERE email = 'maria@example.com'),
         (SELECT id FROM categories WHERE user_id = (SELECT id FROM users WHERE email = 'maria@example.com') AND name = 'Casa'),
         'Limpar a cozinha', 'Organizar armários e limpar o fogão', 'medium', 'pending', CURRENT_DATE),
        ((SELECT id FROM users WHERE email = 'maria@example.com'),
         (SELECT id FROM categories WHERE user_id = (SELECT id FROM users WHERE email = 'maria@example.com') AND name = 'Saúde'),
         'Agendar consulta médica', 'Check-up anual com o médico', 'high', 'pending', CURRENT_DATE + INTERVAL '10 days'),
        ((SELECT id FROM users WHERE email = 'maria@example.com'),
         (SELECT id FROM categories WHERE user_id = (SELECT id FROM users WHERE email = 'maria@example.com') AND name = 'Casa'),
         'Pagar contas', 'Luz, água e internet', 'high', 'completed', CURRENT_DATE - INTERVAL '2 days')
    `);

    // Atualizar completed_at para tarefas concluídas
    console.log('🔄 Atualizando datas de conclusão...');
    await pool.query(`UPDATE tasks SET completed_at = NOW() WHERE status = 'completed'`);

    console.log('✨ Seed concluído com sucesso!');
    console.log('📧 Usuários de teste:');
    console.log('   - joao@example.com / password123');
    console.log('   - maria@example.com / password123');
  } catch (error) {
    console.error('❌ Erro ao executar seed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seed();
