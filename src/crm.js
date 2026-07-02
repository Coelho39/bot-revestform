/**
 * Envio de dados para o CRM
 */

import config from './config.js';

class CRMIntegration {
    constructor() {
        this.webhookUrl = process.env.CRM_WEBHOOK_URL || config.webhook.crm_url;
        this.supabaseUrl = process.env.SUPABASE_URL;
        this.supabaseKey = process.env.SUPABASE_ANON_KEY;
    }

    async buscarCliente(telefone, email) {
        if (!this.supabaseUrl || !this.supabaseKey) {
            console.warn('[CRM] Supabase URL ou Key não configurada. Ignorando busca.');
            return null;
        }

        try {
            // Limpar telefone
            const telLimpo = telefone ? String(telefone).replace(/\D/g, '') : '';
            
            // Monta query filters
            let query = '';
            if (telLimpo && email) {
                query = `or=(telefone.eq.${telLimpo},email.eq.${email})`;
            } else if (telLimpo) {
                query = `telefone=eq.${telLimpo}`;
            } else if (email) {
                query = `email=eq.${email}`;
            } else {
                return null;
            }

            const url = `${this.supabaseUrl}/rest/v1/clientes?select=id,nome,email,telefone,vendedor_id,vendedor_nome&limit=1&${query}`;

            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': this.supabaseKey,
                    'Authorization': `Bearer ${this.supabaseKey}`
                }
            });

            if (!response.ok) {
                console.error('[CRM] Erro ao buscar cliente:', response.statusText);
                return null;
            }

            const data = await response.json();
            if (data && data.length > 0) {
                console.log('[CRM] Cliente já cadastrado no CRM:', data[0].nome);
                return data[0];
            }

            return null;
        } catch (error) {
            console.error('[CRM] Erro ao buscar cliente:', error.message);
            return null;
        }
    }

    async enviarLead(dadosLead) {
        const payload = {
            data: {
                nome_empresa: dadosLead.empresa || '',
                nome_responsavel: dadosLead.nome || '',
                email: dadosLead.email || '',
                telefone: dadosLead.telefone || '',
                origem: 'Google',
                produto_indicado: dadosLead.indicacao_produto || dadosLead.produto_interesse || '',
                marca_indicada: dadosLead.marca_indicada || '',
                justificativa_produto: dadosLead.justificativa || '',
                observacoes: this.gerarObservacoes(dadosLead),
                status: 'Lead Qualificado - Bot Rafaela',
                proxima_acao: 'Agendar visita tecnica',
                responsavel: config.responsavel.email,
                ambiente: dadosLead.ambiente || '',
                tipo_obra: dadosLead.tipo_obra || '',
                data_visita_sugerida: dadosLead.data_visita || ''
            }
        };

        try {
            const response = await fetch(this.webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();
            console.log('[CRM] Lead enviado com sucesso:', result);
            return { success: true, data: result };
        } catch (error) {
            console.error('[CRM] Erro ao enviar lead:', error.message);
            return { success: false, error: error.message };
        }
    }

    gerarObservacoes(dadosLead) {
        let observacoes = 'Resumo gerado pelo Bot Rafaela:\n\n';

        if (dadosLead.nome) {
            observacoes += `Nome: ${dadosLead.nome}\n`;
        }
        if (dadosLead.email) {
            observacoes += `Email: ${dadosLead.email}\n`;
        }
        if (dadosLead.empresa) {
            observacoes += `Empresa: ${dadosLead.empresa}\n`;
        }
        if (dadosLead.ambiente) {
            observacoes += `Ambiente: ${dadosLead.ambiente}\n`;
        }
        if (dadosLead.ambientes) {
            observacoes += `Ambientes especificos: ${dadosLead.ambientes}\n`;
        }
        if (dadosLead.tipo_obra) {
            observacoes += `Tipo de obra: ${dadosLead.tipo_obra}\n`;
        }
        if (dadosLead.base) {
            observacoes += `Base do local: ${dadosLead.base}\n`;
        }
        if (dadosLead.produto_interesse) {
            observacoes += `Produto de interesse: ${dadosLead.produto_interesse}\n`;
        }
        if (dadosLead.marcas_conhecidas) {
            observacoes += `Marcas conhecidas: ${dadosLead.marcas_conhecidas}\n`;
        }
        if (dadosLead.outros_orcamentos) {
            observacoes += `Outros orcamentos: ${dadosLead.outros_orcamentos}\n`;
        }
        if (dadosLead.indicacao_produto) {
            observacoes += `Indicacao do bot: ${dadosLead.indicacao_produto}\n`;
        }
        if (dadosLead.data_visita) {
            observacoes += `Data sugerida para visita: ${dadosLead.data_visita}\n`;
        }

        return observacoes;
    }
}

export default CRMIntegration;
