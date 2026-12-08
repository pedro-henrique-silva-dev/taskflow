import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const db = new Database('./taskflow.db');

function generateId() {
  return crypto.randomUUID();
}

async function seed() {
  try {
    console.log('🌱 Populando banco SQLite...');

    // Hash das senhas
    const passwordHash = await bcrypt.hash('password123', 10);

    console.log('📝 Inserindo usuários...');
    const user1Id = generateId();
    const user2Id = generateId();

    db.prepare(`
      INSERT INTO users (id, name, email, password_hash) VALUES
        (?, 'João Silva', 'joao@example.com', ?),
        (?, 'Maria Santos', 'maria@example.com', ?)
    `).run(user1Id, passwordHash, user2Id, passwordHash);

    console.log('📁 Inserindo categorias para João Silva...');
    const cat1Id = generateId();
    const cat2Id = generateId();
    const cat3Id = generateId();

    db.prepare(`
      INSERT INTO categories (id, user_id, name, color) VALUES
        (?, ?, 'Trabalho', '#3b82f6'),
        (?, ?, 'Pessoal', '#10b981'),
        (?, ?, 'Estudos', '#8b5cf6')
    `).run(cat1Id, user1Id, cat2Id, user1Id, cat3Id, user1Id);

    console.log('📁 Inserindo categorias para Maria Santos...');
    const cat4Id = generateId();
    const cat5Id = generateId();

    db.prepare(`
      INSERT INTO categories (id, user_id, name, color) VALUES
        (?, ?, 'Casa', '#f59e0b'),
        (?, ?, 'Saúde', '#ef4444')
    `).run(cat4Id, user2Id, cat5Id, user2Id);

    console.log('✅ Inserindo tarefas para João Silva...');
    const today = new Date().toISOString().split('T')[0];

    db.prepare(`
      INSERT INTO tasks (id, user_id, category_id, title, description, priority, status, due_date) VALUES
        (?, ?, ?, 'Finalizar relatório mensal', 'Preparar o relatório de vendas para a reunião de sexta-feira', 'high', 'pending', date('now', '+2 days')),
        (?, ?, ?, 'Estudar React Hooks', 'Revisar useEffect, useContext e custom hooks', 'medium', 'pending', date('now', '+5 days')),
        (?, ?, ?, 'Comprar mantimentos', 'Leite, pão, ovos e frutas', 'low', 'completed', date('now', '-1 day')),
        (?, ?, ?, 'Revisar código do projeto', 'Code review das PRs pendentes', 'medium', 'pending', date('now', '-3 days')),
        (?, ?, ?, 'Ler documentação do PostgreSQL', 'Estudar índices e otimização de queries', 'high', 'pending', date('now', '+7 days'))
    `).run(
      generateId(), user1Id, cat1Id,
      generateId(), user1Id, cat3Id,
      generateId(), user1Id, cat2Id,
      generateId(), user1Id, cat1Id,
      generateId(), user1Id, cat3Id
    );

    // Atualizar completed_at para tarefas concluídas
    db.prepare(`UPDATE tasks SET completed_at = datetime('now') WHERE status = 'completed'`).run();

    console.log('✅ Inserindo tarefas para Maria Santos...');
    db.prepare(`
      INSERT INTO tasks (id, user_id, category_id, title, description, priority, status, due_date) VALUES
        (?, ?, ?, 'Limpar a cozinha', 'Organizar armários e limpar o fogão', 'medium', 'pending', date('now')),
        (?, ?, ?, 'Agendar consulta médica', 'Check-up anual com o médico', 'high', 'pending', date('now', '+10 days')),
        (?, ?, ?, 'Pagar contas', 'Luz, água e internet', 'high', 'completed', date('now', '-2 days'))
    `).run(
      generateId(), user2Id, cat4Id,
      generateId(), user2Id, cat5Id,
      generateId(), user2Id, cat4Id
    );

    // Atualizar completed_at para tarefas concluídas
    db.prepare(`UPDATE tasks SET completed_at = datetime('now') WHERE status = 'completed' AND user_id = ?`).run(user2Id);

    console.log('✨ Seed concluído com sucesso!');
    console.log('📧 Usuários de teste:');
    console.log('   - joao@example.com / password123');
    console.log('   - maria@example.com / password123');
  } catch (error) {
    console.error('❌ Erro ao executar seed:', error);
    process.exit(1);
  } finally {
    db.close();
  }
}

seed();
