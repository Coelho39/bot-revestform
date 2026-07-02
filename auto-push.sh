#!/bin/bash
# Auto-commit e push do Bot Rafaela - Revestform
# Executa diariamente as 9h via cron

REPO_DIR="/home/bot/Desktop/bot-rafaela"
CRED_FILE="/home/bot/Desktop/bot-rafaela/.git-credentials"
LOG_FILE="/home/bot/Desktop/bot-rafaela/logs/auto-push.log"

cd "$REPO_DIR" || exit 1

# Verificar se ha mudancas
git add -A
CHANGES=$(git diff --cached --stat)

if [ -z "$CHANGES" ]; then
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Nenhuma mudanca detectada." >> "$LOG_FILE"
    exit 0
fi

# Commit com timestamp
DATE=$(date '+%Y-%m-%d %H:%M')
git commit -m "auto: backup diario - $DATE"

# Push com credenciais do arquivo
if [ -f "$CRED_FILE" ]; then
    TOKEN=$(cat "$CRED_FILE")
    git remote set-url origin "https://Coelho39:${TOKEN}@github.com/Coelho39/bot-revestform.git"
    git push origin main 2>> "$LOG_FILE"
    git remote set-url origin https://github.com/Coelho39/bot-revestform.git
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Push realizado com sucesso." >> "$LOG_FILE"
else
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] ERRO: Arquivo de credenciais nao encontrado." >> "$LOG_FILE"
    exit 1
fi
