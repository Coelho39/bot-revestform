/**
 * Persistência de sessões em JSON (leve, sem dependências nativas)
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, '..', 'data', 'sessoes.json');
const MSG_LOG_PATH = path.join(__dirname, '..', 'data', 'mensagens.json');

class Database {
    constructor() {
        this.sessoes = new Map();
        this.mensagens = [];
        this.salvando = false;
        this.timerSave = null;
    }

    async init() {
        const dataDir = path.join(__dirname, '..', 'data');
        try {
            await fs.mkdir(dataDir, { recursive: true });
        } catch {}

        await this.carregarSessoes();
        await this.carregarMensagens();
        console.log('[DB] Persistência carregada');
    }

    async carregarSessoes() {
        try {
            const raw = await fs.readFile(DB_PATH, 'utf-8');
            const data = JSON.parse(raw);
            for (const [telefone, sessao] of Object.entries(data)) {
                this.sessoes.set(telefone, sessao);
            }
            console.log(`[DB] ${this.sessoes.size} sessões carregadas`);
        } catch {
            console.log('[DB] Nenhuma sessão salva, iniciando vazio');
        }
    }

    async carregarMensagens() {
        try {
            const raw = await fs.readFile(MSG_LOG_PATH, 'utf-8');
            this.mensagens = JSON.parse(raw);
            console.log(`[DB] ${this.mensagens.length} mensagens no log`);
        } catch {
            this.mensagens = [];
        }
    }

    getSessao(telefone) {
        return this.sessoes.get(telefone) || null;
    }

    salvarSessao(telefone, sessao) {
        this.sessoes.set(telefone, sessao);
        this.agendarSave();
    }

    removerSessao(telefone) {
        this.sessoes.delete(telefone);
        this.agendarSave();
    }

    agendarSave() {
        if (this.timerSave) clearTimeout(this.timerSave);
        this.timerSave = setTimeout(() => this.salvar(), 2000);
    }

    async salvar() {
        if (this.salvando) return;
        this.salvando = true;

        try {
            const data = Object.fromEntries(this.sessoes);
            await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
        } catch (error) {
            console.error('[DB] Erro ao salvar sessões:', error.message);
        } finally {
            this.salvando = false;
        }
    }

    async logMensagem(telefone, tipo, conteudo) {
        this.mensagens.push({
            telefone,
            tipo,
            conteudo,
            timestamp: Date.now()
        });

        // Manter apenas últimos 10000 registros
        if (this.mensagens.length > 10000) {
            this.mensagens = this.mensagens.slice(-10000);
        }

        try {
            await fs.writeFile(MSG_LOG_PATH, JSON.stringify(this.mensagens, null, 2));
        } catch (error) {
            console.error('[DB] Erro ao salvar log:', error.message);
        }
    }

    async cleanup(maxAgeMinutos = 30) {
        const agora = Date.now();
        const cutoff = agora - (maxAgeMinutos * 60 * 1000);
        let removidas = 0;

        for (const [telefone, sessao] of this.sessoes.entries()) {
            if (sessao.timestamp < cutoff && sessao.estado !== 'finalizado') {
                this.sessoes.delete(telefone);
                removidas++;
            }
        }

        if (removidas > 0) {
            console.log(`[DB] ${removidas} sessões expiradas removidas`);
            await this.salvar();
        }
    }
}

export default Database;
