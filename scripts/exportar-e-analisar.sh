#!/bin/bash
# Exporta conversas das últimas 24h e roda MiMo para gerar plano de melhoria
# Executa diariamente às 10h via cron

REPO_DIR="/home/bot/Desktop/bot-rafaela"
LOG_FILE="$REPO_DIR/logs/export.log"
MIMO="/home/bot/.mimocode/bin/mimo"

mkdir -p "$REPO_DIR/logs"

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Iniciando exportação..." >> "$LOG_FILE"

# Passo 1: Exportar conversas
cd "$REPO_DIR" && node scripts/exportar.js >> "$LOG_FILE" 2>&1

# Passo 2: Rodar MiMo com skill de vendas
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Rodando MiMo..." >> "$LOG_FILE"
cd "$REPO_DIR" && $MIMO run "/analise-bot" --dir "$REPO_DIR" --dangerously-skip-permissions 2>> "$LOG_FILE"

# Passo 3: Limpar mensagens com +7 dias
cd "$REPO_DIR" && node scripts/limpar.js >> "$LOG_FILE" 2>&1

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Concluído." >> "$LOG_FILE"
