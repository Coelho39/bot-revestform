/**
 * Servidor HTTP para receber webhooks do Expad
 */

import http from 'http';
import config from './config.js';

class WebhookServer {
    constructor(onLeadRecebido, healthChecker) {
        this.onLeadRecebido = onLeadRecebido;
        this.healthChecker = healthChecker;
        this.server = null;
        this.startTime = Date.now();
    }

    start(port = config.webhook.expad_port || 3001) {
        this.server = http.createServer((req, res) => {
            if (req.method === 'POST' && req.url === '/webhook-expad') {
                this.handleWebhook(req, res);
            } else if (req.method === 'GET' && req.url === '/health') {
                const components = this.healthChecker ? this.healthChecker() : {};
                const uptime = Math.floor((Date.now() - this.startTime) / 1000);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    status: 'ok',
                    bot: config.bot.nome,
                    uptime,
                    ...components
                }));
            } else {
                res.writeHead(404);
                res.end('Not Found');
            }
        });

        this.server.listen(port, () => {
            console.log(`[Webhook] Servidor escutando na porta ${port}`);
            console.log(`[Webhook] Endpoint: http://localhost:${port}/webhook-expad`);
        });
    }

    handleWebhook(req, res) {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                console.log('[Webhook] Lead recebido do Expad:', data);

                const lead = {
                    nome: data.nome || data.name || '',
                    email: data.email || '',
                    empresa: data.empresa || data.company || '',
                    telefone: data.telefone || data.phone || data.phone_number || '',
                    origem: 'Google',
                    produto_interesse: data.produto_interesse || data.product || '',
                    mensagem: data.mensagem || data.message || ''
                };

                if (this.onLeadRecebido) {
                    this.onLeadRecebido(lead);
                }

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, message: 'Lead recebido com sucesso' }));
            } catch (error) {
                console.error('[Webhook] Erro ao processar payload:', error.message);
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: 'Payload invalido' }));
            }
        });
    }

    stop() {
        if (this.server) {
            this.server.close();
            console.log('[Webhook] Servidor encerrado');
        }
    }
}

export default WebhookServer;
