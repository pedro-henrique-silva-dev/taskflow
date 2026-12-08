# Guia de Deploy do TaskFlow

## Arquitetura de Deploy

- **Frontend**: Netlify (grátis)
- **Backend**: Render (grátis) ou Railway
- **Banco de Dados**: PostgreSQL gerenciado (Render/Railway)

## Passo 1: Deploy do Backend (Render)

### 1.1 Criar conta no Render
1. Acesse https://render.com
2. Crie uma conta com GitHub

### 1.2 Deploy do Backend
1. Clique em "New +" → "Web Service"
2. Conecte seu repositório GitHub
3. Configure:
   - **Name**: taskflow-api
   - **Environment**: Node
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
   - **Root Directory**: (deixe vazio)

### 1.3 Configurar Variáveis de Ambiente
No painel do Render, vá em "Environment" e adicione:

```
NODE_ENV=production
PORT=3333
CORS_ORIGIN=https://seu-frontend.netlify.app
JWT_SECRET=seu_segredo_muito_longo_aqui
JWT_EXPIRES_IN=1d
```

### 1.4 Criar PostgreSQL
1. No Render, clique em "New +" → "PostgreSQL"
2. Configure:
   - **Name**: taskflow-db
   - **Database**: taskflow
   - **User**: taskflow
   - **Plan**: Free
3. Copie as credenciais (host, port, user, password, database)

### 1.5 Conectar Backend ao PostgreSQL
Adicione as variáveis de ambiente do banco no Render:

```
DB_HOST=seu-host.render.com
DB_PORT=5432
DB_USER=taskflow
DB_PASSWORD=sua_senha
DB_NAME=taskflow
```

### 1.6 Rodar Migrações
No painel do Render, vá em "Shell" e execute:

```bash
cd backend
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f ../database/migrations/001_initial_schema.sql
```

## Passo 2: Deploy do Frontend (Netlify)

### 2.1 Criar conta no Netlify
1. Acesse https://netlify.com
2. Crie uma conta com GitHub

### 2.2 Deploy do Frontend
1. Clique em "New site from Git"
2. Conecte seu repositório GitHub
3. Configure:
   - **Build command**: `cd frontend && npm run build`
   - **Publish directory**: `frontend/dist`
   - **Base directory**: (deixe vazio ou `frontend`)

### 2.3 Configurar Variáveis de Ambiente
No painel do Netlify, vá em "Site settings" → "Environment variables" e adicione:

```
VITE_API_URL=https://taskflow-api.onrender.com/api
```

(Substitua pela URL real do seu backend no Render)

### 2.4 Fazer Deploy
1. Clique em "Deploy site"
2. Aguarde o build
3. Anote a URL do seu site (ex: `https://taskflow.netlify.app`)

## Passo 3: Atualizar CORS

No Render, atualize a variável `CORS_ORIGIN` com a URL do seu frontend:

```
CORS_ORIGIN=https://taskflow.netlify.app
```

## Passo 4: Popular Dados (Opcional)

No Render, vá em "Shell" e execute:

```bash
cd backend
npm run seed
```

## URLs Finais

- **Frontend**: https://seu-frontend.netlify.app
- **Backend API**: https://seu-backend.onrender.com/api
- **Health Check**: https://seu-backend.onrender.com/api/health

## Usuários de Teste

Após rodar o seed:
- `joao@example.com` / `password123`
- `maria@example.com` / `password123`

## Troubleshooting

### Backend não conecta ao banco
- Verifique se as variáveis `DB_*` estão corretas
- Confirme que o PostgreSQL está "Available" no Render

### CORS error
- Verifique se `CORS_ORIGIN` no backend corresponde à URL do frontend
- O frontend deve estar na lista de origens permitidas

### Frontend não carrega dados
- Verifique se `VITE_API_URL` está correto
- Confirme que o backend está rodando
- Verifique o console do navegador para erros
