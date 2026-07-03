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
    AGENDAMENTO_VISITA: 'agendamento_visita',
    COLETA_ENDERECO: 'coleta_endereco',
    COLETA_EMAIL_VISITA: 'coleta_email_visita',
    CONFIRMACAO_VISITA: 'confirmacao_visita',
    ENCERRAMENTO: 'encerramento',
    FINALIZADO: 'finalizado'
};

function detectarNaoEntendi(texto) {
    const normalizado = texto.toLowerCase().trim();
    const termos = ['não entendi', 'nao entendi', 'como?', 'como assim', 'pode repetir', 'não compreendi', 'perdi', 'não entendi nada'];
    return termos.some(termo => normalizado.includes(termo));
}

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

        // Detectar "não entendi" e reformular pergunta
        if (detectarNaoEntendi(texto)) {
            return await this.reformularPergunta(sessao);
        }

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
            case ESTADOS.AGENDAMENTO_VISITA:
                resposta = await this.estadoAgendamentoVisita(sessao, texto);
                break;
            case ESTADOS.COLETA_ENDERECO:
                resposta = await this.estadoColetaEndereco(sessao, texto);
                break;
            case ESTADOS.COLETA_EMAIL_VISITA:
                resposta = await this.estadoColetaEmailVisita(sessao, texto);
                break;
            case ESTADOS.CONFIRMACAO_VISITA:
                resposta = await this.estadoConfirmacaoVisita(sessao, texto);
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

    async reformularPergunta(sessao) {
        const estado = sessao.estado;
        const contexto = this.kb.getContextForAI(sessao.dados.produto_interesse || '');

        const reformulacoes = {
            'inicio': 'Seu projeto e residencial ou comercial? Por exemplo: casa, apartamento, loja, escritorio, clinica?',
            'saudacao': sessao.dados.ambiente === 'residencial'
                ? 'Seu projeto e para casa ou apartamento? E quais ambientes voce quer revestir? Por exemplo: sala, quarto, cozinha, banheiro?'
                : sessao.dados.ambiente === 'comercial'
                ? 'Seu projeto e para loja, escritorio, clinica? E quais ambientes voce quer revestir?'
                : 'Seu projeto e residencial ou comercial? Por exemplo: casa, apartamento, loja, escritorio, clinica?',
            'contexto': 'Sua obra vai ser uma reforma completa ou voce quer trocar apenas o piso? Por exemplo: pintura, troca do piso, obra mais pesada?',
            'viabilizacao': 'Voce ja pesquisou alguma marca de piso? Ou tem alguma linha que te interessou?',
            'consciencia': 'Caso nao tenha olhado nenhuma marca, sem problemas! Posso te mostrar as opcoes que trabalhamos.',
            'filtro_produto': 'Voce tem uma ideia de quanto quer investir nessa troca de piso? Isso me ajuda a te indicar a melhor opcao.',
            'proximo_passo': 'Posso ir ai para ver o local, tirar suas duvidas e levar amostras. Qual dia seria melhor pra voce?',
            'agendamento_visita': 'Perfeito! Amanha de manha ou de tarde funciona melhor pra voce?',
            'coleta_endereco': 'Me passa o seu endereco completo pra eu adiantar sua ficha.',
            'coleta_email_visita': 'Me passa seu e-mail porque isso ja e a base pra gente construir sua ficha.',
            'confirmacao_visita': 'Ta tudo certinho, ta confirmado! Ja ja o pessoal entra em contato pra confirmar o horario.'
        };

        return reformulacoes[estado] || 'Pode me explicar melhor? Estou aqui pra te ajudar!';
    }

    async estadoAgendamentoVisita(sessao, texto) {
        if (texto.toLowerCase().includes('cancelar')) {
            sessao.estado = ESTADOS.ENCERRAMENTO;
            return 'Sem problemas! Se precisar de algo, e so chamar. Um abraco!';
        }

        const textoLower = texto.toLowerCase();
        const demonstrouInteresse = ['sim', 'pode', 'podemos', 'bora', 'vamos', 'quero', 'gostaria'].some(
            termo => textoLower.includes(termo)
        );

        if (demonstrouInteresse) {
            sessao.estado = ESTADOS.COLETA_ENDERECO;
            const amanha = this.getDataAmanha();
            return `Perfeito! Amanha (${amanha}) de manha ou de tarde funciona melhor pra voce?`;
        }

        sessao.estado = ESTADOS.PROXIMO_PASSO;
        return await this.ai.gerarRespostaConversacional('proximo_passo', sessao.dados, texto, this.kb.getContextForAI(sessao.dados.produto_interesse || ''));
    }

    getDataAmanha() {
        const amanha = new Date();
        amanha.setDate(amanha.getDate() + 1);
        const dias = ['Domingo', 'Segunda-feira', 'Terca-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sabado'];
        return `${dias[amanha.getDay()]} (${amanha.getDate().toString().padStart(2, '0')}/${(amanha.getMonth() + 1).toString().padStart(2, '0')})`;
    }

    async estadoColetaEndereco(sessao, texto) {
        if (texto.toLowerCase().includes('cancelar')) {
            sessao.estado = ESTADOS.ENCERRAMENTO;
            return 'Sem problemas! Se precisar de algo, e so chamar. Um abraco!';
        }

        const textoLower = texto.toLowerCase();
        const periodo = textoLower.includes('manha') || textoLower.includes('manhã') ? 'manhã' : 'tarde';

        sessao.dados.periodo_visita = periodo;
        sessao.estado = ESTADOS.COLETA_EMAIL_VISITA;

        return `Perfeito, ${periodo}! Vou passar pro pessoal mais tarde e eles entram em contato pra agendar o horario. Deixa eu adiantar sua ficha: me passa o seu endereco completo?`;
    }

    async estadoColetaEmailVisita(sessao, texto) {
        if (texto.toLowerCase().includes('cancelar')) {
            sessao.estado = ESTADOS.ENCERRAMENTO;
            return 'Sem problemas! Se precisar de algo, e so chamar. Um abraco!';
        }

        if (!texto.match(/\d/) || texto.length < 10) {
            return 'Pode me passar o endereco completo? Rua, numero, bairro, cidade...';
        }

        sessao.dados.endereco = texto;
        sessao.estado = ESTADOS.CONFIRMACAO_VISITA;

        return `Otimo! Me passa tambem o seu e-mail porque isso ja e a base pra gente construir sua ficha.`;
    }

    async estadoConfirmacaoVisita(sessao, texto) {
        if (texto.toLowerCase().includes('cancelar')) {
            sessao.estado = ESTADOS.ENCERRAMENTO;
            return 'Sem problemas! Se precisar de algo, e so chamar. Um abraco!';
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(texto)) {
            return 'Pode me passar seu e-mail? Preciso dele para sua ficha.';
        }

        sessao.dados.email = texto;
        sessao.estado = ESTADOS.ENCERRAMENTO;

        const d = sessao.dados;
        let mensagem = `Ta tudo certinho, ta confirmado! `;
        mensagem += `Amanha de ${d.periodo_visita} o pessoal entra em contato pra confirmar o horario. `;
        mensagem += `Endereco: ${d.endereco}. `;
        mensagem += `E-mail: ${d.email}. `;
        mensagem += `Em breve alguem da equipe entra em contato!`;

        await this.enviarLeadCRM(sessao);

        return mensagem;
    }

    async enviarLeadCRM(sessao) {
        try {
            const dados = sessao.dados;
            const payload = {
                data: {
                    nome_responsavel: dados.nome,
                    email: dados.email || '',
                    telefone: dados.telefone || '',
                    origem: 'Bot Rafaela',
                    produto_indicado: dados.indicacao_produto || '',
                    marca_indicada: dados.marcas_conhecidas || '',
                    justificativa_produto: `Ambiente: ${dados.ambiente || 'Nao informado'}, Tipo obra: ${dados.tipo_obra || 'Nao informado'}`,
                    observacoes: `Periodo visita: ${dados.periodo_visita || 'Nao informado'}, Endereco: ${dados.endereco || 'Nao informado'}`,
                    status: 'Lead Qualificado - Bot Rafaela',
                    proxima_acao: 'Agendar visita tecnica',
                    responsavel: 'lucas@revestiform.com.br',
                    ambiente: dados.ambiente || '',
                    tipo_obra: dados.tipo_obra || ''
                }
            };

            const response = await fetch('https://crm-loja.vercel.app/api/webhook-expad', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                console.log('[CRM] Lead enviado com sucesso');
            } else {
                console.error('[CRM] Erro ao enviar lead:', response.status);
            }
        } catch (error) {
            console.error('[CRM] Erro na comunicacao:', error.message);
        }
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
