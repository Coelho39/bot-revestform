#!/bin/bash
# Bot Rafaela - Atualizacao

set -e
cd "$(dirname "$0")"

NODE_BIN="/tmp/node-v20.11.0-linux-x64/bin"
export PATH="$NODE_BIN:$PATH"

echo "[atualizar] Iniciando atualizacao..."

# Para o bot via PM2 se estiver rodando
if command -v pm2 &> /dev/null; then
    echo "[atualizar] Parando bot via PM2..."
    pm2 stop bot-rafaela 2>/dev/null || true
fi

# Git pull se for repositorio
if [ -d ".git" ]; then
    echo "[atualizar] Atualizando codigo..."
    git pull
fi

# Reinstala dependencias
echo "[atualizar] Atualizando dependencias..."
npm install

# Reinicia
if command -v pm2 &> /dev/null; then
    echo "[atualizar] Reiniciando via PM2..."
    pm2 start ecosystem.config.cjs
else
    echo "[atualizar] PM2 nao encontrado. Inicie manualmente com: ./iniciar.sh"
fi

echo "[atualizar] Atualizacao concluida!"
