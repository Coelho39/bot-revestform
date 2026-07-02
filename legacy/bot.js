const { makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('baileys');
const pino = require('pino');
const config = require('./config.json');

let sock;
const mensagensProcessadas = new Set();

async function handleMessage(msg) {
    if (!msg.message) return;
    if (msg.key.fromMe) return;
    
    // Ignorar mensagens de grupos
    if (msg.key.remoteJid && msg.key.remoteJid.includes('@g.us')) {
        console.log(`[Ignorado] Mensagem de grupo: ${msg.key.remoteJid}`);
        return;
    }

    // Evita re-processamento da mesma mensagem
    if (mensagensProcessadas.has(msg.key.id)) {
        console.log(`[Ignorado] Mensagem já processada: ${msg.key.id}`);
        return;
    }
    mensagensProcessadas.add(msg.key.id);
    
    // Limpa o cache se ficar muito grande para não estourar memória
    if (mensagensProcessadas.size > 1000) mensagensProcessadas.clear();

    const mensagem = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
    const numero = msg.key.remoteJid;
    const nomeCliente = msg.pushName || 'Cliente WhatsApp';

    if (!mensagem.trim()) {
        console.log(`[Ignorado] Mensagem vazia de ${nomeCliente}`);
        return;
    }

    console.log(`\n=== NOVA MENSAGEM ===`);
    console.log(`De: ${nomeCliente} (${numero})`);

    try {
        // Extrai apenas os números do JID
        const telefonePuro = numero.replace('@s.whatsapp.net', '').replace(/\D/g, '');
        
        // Obter URL do webhook no config (fallback para a URL padrão)
        const webhookUrl = config.webhook?.url || 'https://crm-loja.vercel.app/api/webhook-expad';
        
        const payload = {
            data: {
                name: nomeCliente,
                phone_number: telefonePuro,
                origem: 'WhatsApp'
            }
        };

        console.log(`Enviando para o CRM: ${nomeCliente} - ${telefonePuro}`);

        // O Node 18+ suporta fetch nativamente
        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        let result = '';
        try {
            result = await response.json();
        } catch(e) {
            result = await response.text();
        }
        
        console.log('Webhook enviado! Status:', response.status);
        console.log('Resposta do CRM:', result);
        console.log(`======================\n`);

    } catch (e) {
        console.log('Erro ao processar mensagem ou enviar webhook:', e.message);
    }
}

const qrcode = require('qrcode-terminal');

async function connect() {
    console.log('Buscando versão mais recente do WhatsApp...');
    const { version, isLatest } = await fetchLatestBaileysVersion().catch(() => ({ version: [2, 3000, 1015901307], isLatest: false }));
    console.log(`Usando versão v${version.join('.')}, mais recente: ${isLatest}`);

    const { state, saveCreds } = await useMultiFileAuthState('./auth');

    sock = makeWASocket({
        version,
        auth: state,
        logger: pino({ level: 'silent' }),
        browser: ['Captador WhatsApp', 'Chrome', '1.0.0'],
        syncFullHistory: false,
        connectTimeoutMs: 60000, // Aumenta o timeout para 60 segundos
        defaultQueryTimeoutMs: 0,
        keepAliveIntervalMs: 10000
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
            console.log('\n=== ESCANEIE O QR CODE ABAIXO ===\n');
            qrcode.generate(qr, { small: true });
            console.log('\n==================================\n');
        }

        if (connection === 'close') {
            const code = lastDisconnect?.error?.output?.statusCode;
            console.log('Conexão fechada. Código:', code || 'desconhecido');
            
            // 401: Unauthenticated, 405: Logged out / Session closed, 403: Forbidden
            if (code === DisconnectReason.loggedOut || code === 405 || code === 401 || code === 403) {
                console.log('Sessão encerrada ou inválida. Apague a pasta "auth" e escaneie o QR Code novamente.');
            } else if (code === 515) {
                console.log('Erro de rede (515). Tentando reconectar automaticamente...');
                setTimeout(connect, 2000);
            } else {
                console.log('Tentando reconectar em 5 segundos...');
                setTimeout(connect, 5000);
            }
        } else if (connection === 'open') {
            console.log('Bot conectado com sucesso!');
        }
    });

    sock.ev.on('messages.upsert', ({ messages, type }) => {
        console.log(`[Evento] Recebido ${messages.length} mensagens (Tipo: ${type})`);
        
        // notify: mensagens novas em tempo real
        // append: mensagens que chegaram enquanto estava offline ou sincronismo inicial
        if (type !== 'notify' && type !== 'append') return; 
        
        for (const msg of messages) {
            handleMessage(msg);
        }
    });
}

async function main() {
    console.log('Iniciando Bot de Captação do WhatsApp...\n');
    await connect();
}

main().catch(console.error);