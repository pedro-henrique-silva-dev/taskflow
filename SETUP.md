# Guia de Configuração do TaskFlow

## Pré-requisitos

1. **Node.js 20+** - [Download aqui](https://nodejs.org/)
2. **PostgreSQL 16+** - [Download aqui](https://www.postgresql.org/download/windows/)

## Instalação do PostgreSQL no Windows

### Opção 1: Instalador (Recomendado)

1. Baixe o instalador do PostgreSQL em https://www.postgresql.org/download/windows/
2. Execute o instalador com as configurações padrão
3. Anote a senha que você definir para o usuário `postgres`
4. Adicione o caminho do PostgreSQL ao PATH do Windows:
   - Normalmente: `C:\Program Files\PostgreSQL\16\bin`
   - Para isso: Painel de Controle > Sistema > Configurações avançadas do sistema > Variáveis de ambiente > Editar variáveis do sistema > Path > Novo

### Opção 2: Docker (Alternativa)

Se você tiver Docker Desktop instalado:

```bash
docker run --name taskflow-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=taskflow -p 5432:5432 -d postgres:16
```

## Configuração do Banco de Dados

### Com PostgreSQL instalado:

```bash
# Abra o SQL Shell (psql) ou cmd com PostgreSQL no PATH
psql -U postgres

# No psql:
CREATE DATABASE taskflow;
\c taskflow
\i C:/Users/Win/OneDrive/projeto repositorio/database/migrations/001_initial_schema.sql
\q
```

### Atualizar configuração do backend

Edite `backend/.env` e atualize a senha do PostgreSQL:

```env
DB_PASSWORD=sua_senha_aqui
```

## Executar a Aplicação

### Terminal 1 - Backend:
```bash
cd "C:\Users\Win\OneDrive\projeto repositorio\backend"
npm run dev
```

### Terminal 2 - Frontend:
```bash
cd "C:\Users\Win\OneDrive\projeto repositorio\frontend"
npm install
npm run dev
```

### Opcional - Popular com dados de teste:
```bash
cd "C:\Users\Win\OneDrive\projeto repositorio\backend"
npm run seed
```

## Acessar a Aplicação

Abra o navegador em: http://localhost:5173

### Usuários de teste (após rodar o seed):
- joao@example.com / password123
- maria@example.com / password123

Ou crie uma nova conta na página de registro.
