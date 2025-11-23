#!/bin/bash

function start_backend {
    echo "Iniciando Backend na porta 8000..."
    cd backend
    source venv/bin/activate
    # Garante que nada está usando a porta 8000
    fuser -k 8000/tcp > /dev/null 2>&1
    uvicorn app.main:app --reload --port 8000
}

function start_frontend {
    echo "Iniciando Frontend..."
    cd frontend
    # Garante que nada está usando a porta 3000
    fuser -k 3000/tcp > /dev/null 2>&1
    rm -f .next/dev/lock
    if [ ! -d "node_modules" ]; then
        echo "Instalando dependências..."
        npm install --legacy-peer-deps
    fi
    npm run dev
}

if [ "$1" == "backend" ]; then
    start_backend
elif [ "$1" == "frontend" ]; then
    start_frontend
else
    echo "Use: ./start.sh backend OU ./start.sh frontend"
fi

