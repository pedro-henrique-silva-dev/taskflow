#!/bin/bash
# Script para facilitar o deploy do TaskFlow

echo "🚀 TaskFlow Deploy Helper"
echo "========================"

# Verificar se está no diretório correto
if [ ! -f "package.json" ]; then
    echo "❌ Execute este script na raiz do projeto"
    exit 1
fi

echo ""
echo "📦 Instalando dependências..."
cd backend && npm install && cd ..
cd frontend && npm install && cd ..

echo ""
echo "🔨 Build do frontend..."
cd frontend && npm run build && cd ..

echo ""
echo "✅ Build concluído!"
echo ""
echo "📋 Próximos passos:"
echo "1. Deploy do backend no Render (veja DEPLOY.md)"
echo "2. Deploy do frontend no Netlify (veja DEPLOY.md)"
echo "3. Configurar variáveis de ambiente"
echo "4. Rodar migrações do banco"
echo ""
echo "📖 Leia DEPLOY.md para instruções detalhadas"
