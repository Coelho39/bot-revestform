/**
 * Bot Rafaela - Ponto de entrada principal
 * Suporte comercial da Revestform
 */

import dotenv from 'dotenv';
dotenv.config();

import WhatsAppBot from './whatsapp.js';
import WebhookServer from './server.js';
import AIEngine from './ai.js';
import FlowManager from './flow.js';
import CRMIntegration from './crm.js';
import KnowledgeBase from './knowledge.js';
import Database from './database.js';
import config from './config.js';
import { extrairTelefone, delayHumanizado } from './utils.js';

function log(modulo, mensagem) {
    const agora = new Date().toISOString().slice(11, 19);
    console.log(`[${agora}] [${modulo}] ${mensagem}`);
}

class BotRafaela {
    constructor() {
        this.db = new Database();
        this.whatsapp = new WhatsAppBot(this.onMensagemRecebida.bind(this));
        this.server = new WebhookServer(this.onLeadRecebido.bind(this), this.getHealthStatus.bind(this));
        this.ai = new AIEngine();
        this.kb = new KnowledgeBase();
        this.flow = new FlowManager(this.ai, this.kb, this.db);
        this.crm = new CRMIntegration();
    }

    getHealthStatus() {
        return {
            whatsapp: this.whatsapp.isConnected() ? 'connected' : 'disconnected',
            whatsappStats: this.whatsapp.getStats(),
            knowledgeBase: this.kb.loaded ? 'loaded' : 'not_loaded',
            sessoesAtivas: this.db.sessoes.size
        };
    }

    async iniciar() {
        log('Bot', '=== Bot Rafaela - Revestform ===');
        log('Bot', 'Iniciando sistema...');

        await this.db.init();

        await this.kb.load();
        log('Bot', 'Knowledge Base carregada');

        this.server.start();
        log('Bot', 'Webhook server iniciado');

        await this.whatsapp.connect();
        log('Bot', 'WhatsApp conectado');

        log('Bot', '=== Bot Rafaela pronto! ===');

        // Cleanup de sessões expiradas a cada 10 minutos
        setInterval(() => this.db.cleanup(30), 10 * 60 * 1000);
    }

    async onMensagemRecebida(mensagem) {
        const { from, nome, texto } = mensagem;
        const telefone = extrairTelefone(from);

        console.log(`[Bot] Processando mensagem de ${nome} (${telefone})`);

        this.db.logMensagem(telefone, 'recebida', texto);

        // Comando para limpar historico (so limpa sessao, nao auth do WhatsApp)
        if (texto.toLowerCase().includes('limpar historico') || texto.toLowerCase().includes('limpar sessao')) {
            this.flow.limparSessao(telefone);
            await this.whatsapp.sendText(from, 'Historico limpo! Podemos comecar de novo. Como posso te ajudar?');
            return;
        }

        try {
            // Mostrar "digitando..." antes de processar
            await this.whatsapp.sendPresenceComposing(from);

            const resposta = await this.flow.processarMensagem(telefone, nome, texto);

            if (resposta) {
                // Delay humanizado antes de enviar
                const delayMin = config.bot.delay_minimo_ms || 2000;
                const delayMax = config.bot.delay_maximo_ms || 8000;
                await delayHumanizado(delayMin, delayMax);

                await this.whatsapp.sendText(from, resposta);
                this.db.logMensagem(telefone, 'enviada', resposta);
            }

            // Parar indicador "digitando..."
            await this.whatsapp.sendPresenceAvailable(from);

            const dadosLead = this.flow.getDadosLead(telefone);

            if (dadosLead && dadosLead.nome && dadosLead.email) {
                const leadCompleto = {
                    ...dadosLead,
                    telefone: telefone
                };

                console.log('[Bot] Lead qualificado, enviando para CRM...');
                await this.crm.enviarLead(leadCompleto);
            }
        } catch (error) {
            // Parar indicador em caso de erro
            await this.whatsapp.sendPresenceAvailable(from);
            console.error('[Bot] Erro ao processar mensagem:', error.message);
            await this.whatsapp.sendText(
                from,
                'Desculpe, tive um probleminha. Deixa eu verificar com a equipe e te retorno!'
            );
        }
    }

    async onLeadRecebido(lead) {
        console.log('[Bot] Lead recebido do Expad:', lead.nome);

        if (lead.telefone) {
            const telefone = lead.telefone.replace(/\D/g, '');
            const jid = `${telefone}@s.whatsapp.net`;

            // Conferência de Informações no CRM
            const clienteExistente = await this.crm.buscarCliente(telefone, lead.email);
            
            let mensagemInicial = `Oi! Tudo bem? Aqui e a Rafaela, do suporte comercial da Revestform.`;

            if (clienteExistente) {
                console.log(`[Bot] Cliente existente encontrado no CRM: ${clienteExistente.nome}. Vendedor: ${clienteExistente.vendedor_nome}`);
                lead.nome = clienteExistente.nome;
            }

            if (lead.nome) {
                mensagemInicial += ` Vi que voce demonstrou interesse nos nossos produtos.`;
            }

            if (lead.produto_interesse) {
                mensagemInicial += ` Vi que voce tem interesse em ${lead.produto_interesse}.`;
            }

            mensagemInicial += ` Como posso te ajudar?`;

            await this.whatsapp.sendText(jid, mensagemInicial);

            const sessao = this.flow.getSessao(telefone);
            sessao.dados = {
                ...sessao.dados,
                nome: lead.nome,
                email: lead.email || (clienteExistente ? clienteExistente.email : ''),
                empresa: lead.empresa,
                telefone: lead.telefone,
                produto_interesse: lead.produto_interesse
            };
        }
    }
}

const bot = new BotRafaela();
bot.iniciar().catch(console.error);
