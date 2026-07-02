#!/bin/bash
# Bot Rafaela - Inicio robusto

set -e
cd "$(dirname "$0")"

NODE_BIN="/tmp/node-v20.11.0-linux-x64/bin"
export PATH="$NODE_BIN:$PATH"

# Verifica Node.js
if ! command -v node &> /dev/null; then
    echo "[iniciar] Node.js nao encontrado. Instalando v20.11.0..."
    curl -fsSL https://nodejs.org/dist/v20.11.0/node-v20.11.0-linux-x64.tar.xz -o /tmp/node.tar.xz
    tar -xf /tmp/node.tar.xz -C /tmp
    rm -f /tmp/node.tar.xz
fi

echo "[iniciar] Node: $(node -v)"

# Verifica espaco em disco (minimo 100MB)
DISPONIVEL=$(df --output=avail . | tail -1)
if [ "$DISPONIVEL" -lt 102400 ]; then
    echo "[iniciar] AVISO: Pouco espaco em disco ($(( DISPONIVEL / 1024 ))MB)"
fi

# Verifica memoria (minimo 50MB livres)
MEM_LIVRE=$(free -m | awk '/Mem:/{print $7}')
if [ "$MEM_LIVRE" -lt 50 ]; then
    echo "[iniciar] AVISO: Pouca memoria livre (${MEM_LIVRE}MB)"
fi

# Instala dependencias
if [ ! -d "node_modules" ]; then
    echo "[iniciar] Instalando dependencias..."
    npm install
fi

# Cria diretorios necessarios
mkdir -p logs data

# Inicia o bot
echo "[iniciar] Iniciando Bot Rafaela..."
exec node src/index.js
