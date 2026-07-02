/**
 * Fluxo de atendimento do Bot Rafaela
 */

import { normalizarTexto, detectarAmbiente, detectarObra, detectarProduto } from './utils.js';

const ESTADOS = {
    INICIO: 'inicio',
    SAUDACAO: 'saudacao',
    CONFIRMA_NOME: 'confirma_nome',
    COLETA_EMAIL: 'coleta_email',
    VALIDA_TELEFONE: 'valida_telefone',
    FILTRO_PRODUTO: 'filtro_produto',
    CONTEXTO: 'contexto',
    VIABILIZACAO: 'viabilizacao',
    CONSCIENCIA: 'consciencia',
    INDICACAO: 'indicacao',
    PROXIMO_PASSO: 'proximo_passo',
    ENCERRAMENTO: 'encerramento',
    FINALIZADO: 'finalizado'
};

class FlowManager {
    constructor(aiEngine, knowledgeBase, database) {
        this.ai = aiEngine;
        this.kb = knowledgeBase;
        this.db = database;
    }

    getSessao(telefone) {
        let sessao = this.db.getSessao(telefone);
        if (!sessao) {
            sessao = {
                estado: ESTADOS.INICIO,
                dados: {},
                historico: [],
                timestamp: Date.now()
            };
            this.db.salvarSessao(telefone, sessao);
        }
        return sessao;
    }

    async processarMensagem(telefone, nome, texto) {
        const textoNorm = texto.toLowerCase().trim();

        // Comandos especiais
        if (['menu', 'iniciar', 'recomeçar', 'recomecar', 'inicio', 'oi'].includes(textoNorm)) {
            this.db.removerSessao(telefone);
            const sessao = this.getSessao(telefone);
            sessao.historico.push({ role: 'user', content: texto });
            sessao.estado = ESTADOS.INICIO;
            return await this.estadoInicio(sessao, nome);
        }

        const sessao = this.getSessao(telefone);
        sessao.historico.push({ role: 'user', content: texto });

        const dadosColetados = this.analisarMensagem(texto, sessao.dados);
        Object.assign(sessao.dados, dadosColetados);

        let resposta;

        switch (sessao.estado) {
            case ESTADOS.INICIO:
                resposta = await this.estadoInicio(sessao, nome);
                break;
            case ESTADOS.SAUDACAO:
                resposta = await this.estadoSaudacao(sessao, texto);
                break;
            case ESTADOS.CONFIRMA_NOME:
                resposta = await this.estadoConfirmaNome(sessao, texto);
                break;
            case ESTADOS.COLETA_EMAIL:
                resposta = await this.estadoColetaEmail(sessao, texto);
                break;
            case ESTADOS.VALIDA_TELEFONE:
                resposta = await this.estadoValidaTelefone(sessao, texto);
                break;
            case ESTADOS.CONTEXTO:
                resposta = await this.estadoContexto(sessao, texto);
                break;
            case ESTADOS.VIABILIZACAO:
                resposta = await this.estadoViabilizacao(sessao, texto);
                break;
            case ESTADOS.CONSCIENCIA:
                resposta = await this.estadoConsciencia(sessao, texto);
                break;
            case ESTADOS.FILTRO_PRODUTO:
                resposta = await this.estadoFiltroProduto(sessao, texto);
                break;
            case ESTADOS.INDICACAO:
                resposta = await this.estadoIndicacao(sessao);
                break;
            case ESTADOS.PROXIMO_PASSO:
                resposta = await this.estadoProximoPasso(sessao, texto);
                break;
            case ESTADOS.ENCERRAMENTO:
                resposta = await this.estadoEncerramento(sessao);
                break;
            default:
                resposta = 'Como posso te ajudar?';
        }

        sessao.historico.push({ role: 'assistant', content: resposta });
        sessao.timestamp = Date.now();
        this.db.salvarSessao(telefone, sessao);
        return resposta;
    }

    analisarMensagem(texto, dadosAtuais) {
        const dados = {};

        if (!dadosAtuais.ambiente) {
            const ambiente = detectarAmbiente(texto);
            if (ambiente) dados.ambiente = ambiente;
        }

        if (!dadosAtuais.tipo_obra) {
            const tipoObra = detectarObra(texto);
            if (tipoObra) dados.tipo_obra = tipoObra;
        }

        if (!dadosAtuais.produto_interesse) {
            const produto = detectarProduto(texto);
            if (produto) dados.produto_interesse = produto;
        }

        return dados;
    }

    async estadoInicio(sessao, nome) {
        sessao.dados.nome = nome;
        sessao.estado = ESTADOS.SAUDACAO;
        const contexto = this.kb.getContextForAI('');
        return await this.ai.gerarRespostaConversacional('inicio', sessao.dados, `Novo contato de ${nome}`, contexto);
    }

    async estadoSaudacao(sessao, texto) {
        if (texto.toLowerCase().includes('cancelar')) {
            sessao.estado = ESTADOS.ENCERRAMENTO;
            return 'Sem problemas! Se precisar de algo, e so chamar. Um abraco!';
        }

        const ambiente = detectarAmbiente(texto);
        if (ambiente) {
            sessao.dados.ambiente = ambiente;
        }
        sessao.estado = ESTADOS.CONTEXTO;
        const contexto = this.kb.getContextForAI(sessao.dados.ambiente || '');
        return await this.ai.gerarRespostaConversacional('saudacao', sessao.dados, texto, contexto);
    }

    async estadoContexto(sessao, texto) {
        if (texto.toLowerCase().includes('cancelar')) {
            sessao.estado = ESTADOS.ENCERRAMENTO;
            return 'Sem problemas! Se precisar de algo, e so chamar. Um abraco!';
        }

        sessao.dados.ambientes = texto;

        if (!sessao.dados.tipo_obra) {
            const tipoObra = detectarObra(texto);
            if (tipoObra) sessao.dados.tipo_obra = tipoObra;
        }

        sessao.estado = ESTADOS.VIABILIZACAO;
        const contexto = this.kb.getContextForAI(sessao.dados.ambiente || '');
        return await this.ai.gerarRespostaConversacional('contexto', sessao.dados, texto, contexto);
    }

    async estadoViabilizacao(sessao, texto) {
        if (texto.toLowerCase().includes('cancelar')) {
            sessao.estado = ESTADOS.ENCERRAMENTO;
            return 'Sem problemas! Se precisar de algo, e so chamar. Um abraco!';
        }

        if (!sessao.dados.tipo_obra) {
            const tipoObra = detectarObra(texto);
            if (tipoObra) {
                sessao.dados.tipo_obra = tipoObra;
            } else {
                sessao.dados.tipo_obra = texto;
            }
        } else {
            sessao.dados.base = texto;
        }

        sessao.estado = ESTADOS.CONSCIENCIA;
        const contexto = this.kb.getContextForAI(sessao.dados.produto_interesse || '');
        return await this.ai.gerarRespostaConversacional('viabilizacao', sessao.dados, texto, contexto);
    }

    async estadoConsciencia(sessao, texto) {
        if (texto.toLowerCase().includes('cancelar')) {
            sessao.estado = ESTADOS.ENCERRAMENTO;
            return 'Sem problemas! Se precisar de algo, e so chamar. Um abraco!';
        }

        sessao.dados.marcas_conhecidas = texto;
        sessao.estado = ESTADOS.FILTRO_PRODUTO;
        const contexto = this.kb.getContextForAI(sessao.dados.produto_interesse || '');
        return await this.ai.gerarRespostaConversacional('consciencia', sessao.dados, texto, contexto);
    }

    async estadoFiltroProduto(sessao, texto) {
        if (texto.toLowerCase().includes('cancelar')) {
            sessao.estado = ESTADOS.ENCERRAMENTO;
            return 'Sem problemas! Se precisar de algo, e so chamar. Um abraco!';
        }

        sessao.dados.outros_orcamentos = texto;

        // Validação: garantir dados essenciais antes de indicar
        if (!sessao.dados.ambiente || !sessao.dados.tipo_obra) {
            if (!sessao.dados.ambiente) {
                return 'Antes de indicar, me conta: e residencial ou comercial?';
            }
            if (!sessao.dados.tipo_obra) {
                return 'Entendi! E reforma ou obra nova?';
            }
        }

        // Validação: se não tem produto definido, perguntar antes de indicar
        if (!sessao.dados.produto_interesse && !sessao.dados.marcas_conhecidas) {
            return 'Voce ja tem em mente algum tipo de piso? Vinilico, laminado, carpete?';
        }

        const contexto = this.kb.getContextForAI(
            `${sessao.dados.ambiente} ${sessao.dados.produto_interesse || ''}`
        );

        const indicacao = await this.ai.indicarProduto(sessao.dados, contexto);
        sessao.dados.indicacao_produto = indicacao;

        sessao.estado = ESTADOS.INDICACAO;
        return indicacao;
    }

    async estadoIndicacao(sessao) {
        sessao.estado = ESTADOS.PROXIMO_PASSO;

        // Montar resumo coletado
        const d = sessao.dados;
        let resumo = 'Otimo! ';
        if (d.produto_interesse) resumo += `Voce tem interesse em ${d.produto_interesse}. `;
        if (d.ambiente) resumo += `Ambiente: ${d.ambiente}. `;
        if (d.tipo_obra) resumo += `${d.tipo_obra === 'reforma' ? 'Reforma' : 'Obra nova'}. `;

        const contexto = this.kb.getContextForAI(d.produto_interesse || '');
        const aiResp = await this.ai.gerarRespostaConversacional('indicacao', d, 'Apos indicacao de produto', contexto);
        return `${resumo}\n${aiResp}`;
    }

    async estadoProximoPasso(sessao, texto) {
        if (texto.toLowerCase().includes('cancelar')) {
            sessao.estado = ESTADOS.ENCERRAMENTO;
            return 'Sem problemas! Se precisar de algo, e so chamar. Um abraco!';
        }

        // Validar horário: apenas 09h-11h ou 14h-17h
        const textoLower = texto.toLowerCase();
        const horaMatch = textoLower.match(/(\d{1,2})\s*(h|hrs?|horas?)/);
        if (horaMatch) {
            const hora = parseInt(horaMatch[1]);
            const dentroManha = hora >= 9 && hora <= 11;
            const dentroTarde = hora >= 14 && hora <= 17;
            if (!dentroManha && !dentroTarde) {
                return 'Nossas visitas sao realizadas entre 9h e 11h ou entre 14h e 17h. Qual periodo costuma ser melhor pra voce: manha ou tarde?';
            }
        }

        // Se mencionou apenas "manha" ou "tarde", aguardar confirmação
        if (textoLower === 'manha' || textoLower === 'manhã' || textoLower === 'tarde') {
            sessao.dados.periodo_visita = texto;
            sessao.dados.data_visita = texto;
            sessao.estado = ESTADOS.ENCERRAMENTO;
            const contexto = this.kb.getContextForAI(sessao.dados.produto_interesse || '');
            return await this.ai.gerarRespostaConversacional('proximo_passo', sessao.dados, texto, contexto);
        }

        sessao.dados.data_visita = texto;
        sessao.estado = ESTADOS.ENCERRAMENTO;
        const contexto = this.kb.getContextForAI(sessao.dados.produto_interesse || '');
        return await this.ai.gerarRespostaConversacional('proximo_passo', sessao.dados, texto, contexto);
    }

    async estadoEncerramento(sessao) {
        sessao.estado = ESTADOS.FINALIZADO;
        return null;
    }

    getDadosLead(telefone) {
        const sessao = this.db.getSessao(telefone);
        return sessao ? sessao.dados : null;
    }

    limparSessao(telefone) {
        this.db.removerSessao(telefone);
    }
}

export default FlowManager;
