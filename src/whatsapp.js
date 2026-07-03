/**
 * Conexao WhatsApp via Baileys
 */

import { makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from 'baileys';
import pino from 'pino';
import qrcode from 'qrcode-terminal';
import config from './config.js';

const ANTI_SPAM_MS = (config.bot.anti_spam_segundos || 5) * 1000;

class WhatsAppBot {
    constructor(onMessage) {
        this.sock = null;
        this.onMessage = onMessage;
        this.mensagensProcessadas = new Map();
        this.connected = false;
        this.ultimoEnvio = 0;
        this.stats = {
            mensagensRecebidas: 0,
            mensagensEnviadas: 0,
            reconexoes: 0,
            conectadoEm: null
        };
    }

    async connect() {
        console.log('[WhatsApp] Buscando versao mais recente...');
        const { version, isLatest } = await fetchLatestBaileysVersion().catch(() => ({
            version: [2, 3000, 1015901307],
            isLatest: false
        }));
        console.log(`[WhatsApp] Usando versao v${version.join('.')}, mais recente: ${isLatest}`);

        const { state, saveCreds } = await useMultiFileAuthState('./auth');

        this.sock = makeWASocket({
            version,
            auth: state,
            logger: pino({ level: 'silent' }),
            browser: ['Bot Rafaela Revestform', 'Chrome', '1.0.0'],
            syncFullHistory: false,
            connectTimeoutMs: 60000,
            defaultQueryTimeoutMs: 0,
            keepAliveIntervalMs: 10000
        });

        this.sock.ev.on('creds.update', saveCreds);

        this.sock.ev.on('connection.update', (update) => {
            const { connection, lastDisconnect, qr } = update;

            if (qr) {
                console.log('\n[WhatsApp] ESCANEIE O QR CODE ABAIXO:\n');
                qrcode.generate(qr, { small: true });
                console.log('\n');
            }

            if (connection === 'close') {
                const code = lastDisconnect?.error?.output?.statusCode;
                console.log('[WhatsApp] Conexao fechada. Codigo:', code || 'desconhecido');
                this.connected = false;
                this.stats.reconexoes++;

                if (code === DisconnectReason.loggedOut || code === 405 || code === 401 || code === 403) {
                    console.log('[WhatsApp] Sessao encerrada. Apague "auth" e escaneie novamente.');
                } else if (code === 515) {
                    console.log('[WhatsApp] Erro 515. Reconectando em 2s...');
                    setTimeout(() => this.connect(), 2000);
                } else {
                    console.log('[WhatsApp] Reconectando em 5s...');
                    setTimeout(() => this.connect(), 5000);
                }
            } else if (connection === 'open') {
                console.log('[WhatsApp] Bot conectado com sucesso!');
                this.connected = true;
                this.stats.conectadoEm = Date.now();
            }
        });

        this.sock.ev.on('messages.upsert', ({ messages, type }) => {
            if (type !== 'notify' && type !== 'append') return;

            for (const msg of messages) {
                this.handleMessage(msg);
            }
        });
    }

    async handleMessage(msg) {
        if (!msg.message) return;
        if (msg.key.fromMe) return;
        if (msg.key.remoteJid && msg.key.remoteJid.includes('@g.us')) return;

        if (this.mensagensProcessadas.has(msg.key.id)) return;
        this.mensagensProcessadas.set(msg.key.id, Date.now());

        // LRU: remover entradas mais antigas quando passar de 500
        if (this.mensagensProcessadas.size > 500) {
            const primeira = this.mensagensProcessadas.keys().next().value;
            this.mensagensProcessadas.delete(primeira);
        }

        const mensagem = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
        const numero = msg.key.remoteJid;
        const nomeCliente = msg.pushName || 'Cliente WhatsApp';

        if (!mensagem.trim()) return;

        this.stats.mensagensRecebidas++;
        console.log(`\n[WhatsApp] Mensagem de ${nomeCliente} (${numero}) [Total: ${this.stats.mensagensRecebidas}]`);

        if (this.onMessage) {
            await this.onMessage({
                from: numero,
                nome: nomeCliente,
                texto: mensagem,
                msg: msg
            });
        }
    }

    async sendText(jid, text) {
        if (!this.sock || !this.connected) {
            console.error('[WhatsApp] Nao conectado');
            return false;
        }

        // Anti-spam: delay mínimo entre envios
        const agora = Date.now();
        const tempoEspera = ANTI_SPAM_MS - (agora - this.ultimoEnvio);
        if (tempoEspera > 0) {
            await new Promise(resolve => setTimeout(resolve, tempoEspera));
        }

        try {
            await this.sock.sendMessage(jid, { text });
            this.ultimoEnvio = Date.now();
            this.stats.mensagensEnviadas++;
            return true;
        } catch (error) {
            console.error('[WhatsApp] Erro ao enviar mensagem:', error.message);
            return false;
        }
    }

    async sendPresenceComposing(jid) {
        if (!this.sock || !this.connected) return;
        try {
            await this.sock.sendPresenceUpdate('composing', jid);
        } catch (error) {
            console.error('[WhatsApp] Erro ao enviar presença:', error.message);
        }
    }

    async sendPresenceAvailable(jid) {
        if (!this.sock || !this.connected) return;
        try {
            await this.sock.sendPresenceUpdate('available', jid);
        } catch (error) {
            console.error('[WhatsApp] Erro ao enviar presença:', error.message);
        }
    }

    isConnected() {
        return this.connected;
    }

    getStats() {
        return { ...this.stats };
    }
}

export default WhatsAppBot;
