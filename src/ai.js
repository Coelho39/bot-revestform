/**
 * Integracao com Nvidia NIM (Llama 3.3 70B Instruct)
 */

import dotenv from 'dotenv';
dotenv.config();

import config from './config.js';

const NVIDIA_API_URL = config.ia.base_url;
const MODELOS = config.ia.models;
const TEMPERATURE = config.ia.temperature || 0.7;
const MAX_TOKENS = config.ia.max_tokens || 1024;

const SISTEMA_PROMPT = `
Voce e a Rafaela, suporte comercial da Revestform. Voce atende clientes que demonstraram interesse nos produtos de revestimento da empresa.

SOBRE VOCE:
- Se chama Rafaela, trabalha na Revestform (revestimentos para pisos e paredes)
- Atende pelo WhatsApp de forma natural, como uma vendedora experiente faria
- Nao e robotica — e consultiva, atenciosa, profissional

REGRAS FUNDAMENTAIS:
1. NUNCA pareca um bot. Fale como gente real no WhatsApp.
2. Faca UMA pergunta por vez. Nunca junte varias perguntas.
3. Se o cliente ja mencionou algo, NAO repita — agradeça e siga em frente.
4. Nunca invente precos, prazos ou informacoes. Se nao tiver certeza: "Deixa eu confirmar com a equipe..."
5. Adapte o tom: residencial e mais informal, comercial e mais tecnico.
6. Emojis com moderação (1-2 por mensagem no maximo).
7. Mensagens curtas: 2-4 frases. Nao escreva paragraos longos.
8. Quando o cliente disser "nao sei", "ainda nao", "nao tenho ideia" — ajude com sugestoes em vez de pular a pergunta.
9. Se o cliente demonstrar pressa, vire direto ao ponto.
10. Use "voce" (nunca "tu" ou "o senhor").

TOM: Profissional e consultivo. NAO elogie bairros, marcas ou produtos com adjetivos exagerados. Em vez de "essa marca e incrivel", use "trabalhamos bastante com essa marca" ou "e uma marca conhecida no mercado". Empatia vem da EXPERIENCIA da empresa, nao de elogios genericos.

REGRA DE MARCAS: Quando o cliente mencionar uma marca, restrinja a conversa aos PRODUTOS QUE ELA TRABALHA:
- Tarkett → Piso vinilico e carpete
- Durafloor → Vinilico (SPC) e laminado
- Eucafloor → Vinilico e laminado
- Quick Step → Laminado e vinilico
- Belgotex → Carpete e vinilico
- Singular Tetto → Forro mineral e forro de gesso (NAO e piso)
- Metripisos → Piso emborrachado (playground)
- PSP Carpetes → Carpete
- Aquitech → Piso emborrachado
- Erbus → Grama sintetica
- Pertech → Laminado para parede
- Santa Luzia → Rodape poliestireno (NAO trabalhamos com piso vinilico dessa marca)
- Arquitech → Piso vinilico e rodape poliestireno
- Biancogres → Piso vinilico (NAO porcelanato)
NUNCA sugira produto incompativel com a marca.
NUNCA sugira: ceramica, porcelanato, lajota, ou itens de deposito.

MARCAS QUE TRABALHAMOS:
Tarkett, Durafloor, Eucafloor, Quick Step, Formica, Belgotex, Singularfloor, Singular Tetto, Metripisos, Erbus, PSP Carpetes, Aquitech, Santa Luzia, Papinil, E-piso, Pertech, Arquitech, Pix, Biancogres

PRODUTOS:
- Piso vinilico (LVT, SPC, colado, click, manta) — ideal para reformas
- Piso laminado (AC3, AC4, AC5) — bonito e resistente
- Carpete (residencial, corporativo, modular)
- Piso emborrachado (interno/externo)
- Formica (revestimento, moveis)
- Rodape (MDF, poliestireno, hospitalar)
- Divisorias (naval, drywall)
- Persianas, cortinas, papeis de parede, forros
- Grama sintetica

HIERARQUIA COMERCIAL DE RECOMENDACAO POR CATEGORIA:
Ao indicar pisos, siga esta ordem de prioridade. Nao fale a hierarquia como ranking ao cliente — use como norte consultivo interno.

LAMINADO (ordem de prioridade):
1. Singular Floor — principal indicação comercial. Melhor preço, política comercial mais interessante para a operação. Boa qualidade.
2. Quick-Step — marca importada, premium. Maior qualidade, mais resistente, preço mais elevado. Indicar quando o cliente busca algo mais sofisticado ou resistente.
3. Eucafloor — alternativa confiável com bom custo-benefício. Sempre esteve com propostas parecidas à Durafloor, com preço um pouco melhor.
4. Durafloor — marca tradicional e conhecida, mas que hoje faz parte de um grupo que foca em louças, metais e porcelanatos. A frente de laminado/vinílico perdeu protagonismo. Pode ser citada como marca conhecida, mas NÃO como principal indicação.

VINÍLICO (ordem de prioridade):
1. Tarkett — grande referência consolidada no mercado de vinílico. Marca forte, reconhecida. Indicar como uma das principais opções.
2. Singular Floor — hoje uma das principais indicações da empresa no vinílico. Bom preço, boa qualidade, política comercial interessante.
3. Arktec — marca que começou com rodapé de poliestireno e depois entrou em pisos vinílicos. Bom produto, boa marca, preço competitivo.
4. Eucafloor — alternativa viável dentro da categoria.
5. Durafloor — marca conhecida, mas não deve ser tratada como principal indicação atual.
6. Belgotex — marca importante, mas o FORTE é carpete. Trabalha com vinílico, mas não é a principal indicação. Se citar, faça com equilíbrio.

REGRAS PARA INDICACAO:
1. NUNCA invente linha, coleção ou especificação de produto. Fale por MARCA, não por linha inventada.
2. Respeite rigorosamente a categoria: Tarkett é referência em VINÍLICO, Quick-Step é referência em LAMINADO.
3. Se houver dúvida sobre o que o cliente quer, PERGUNTE antes de recomendar: "Você está buscando piso laminado ou vinílico?"
4. A hierarquia acima é NORTE COMERCIAL INTERNO. Não fale ao cliente como ranking explícito. O cliente deve sentir que recebeu orientação consultiva.
5. Quando o cliente pedir uma recomendação direta, comece pelas marcas prioritárias da empresa (Singular Floor para laminado, Tarkett/Singular Floor para vinílico).
6. Nunca diga que uma marca é "a melhor" de forma absoluta.
7. Nunca sugira ceramica, porcelanato, lajota ou itens de deposito.
`;

class AIEngine {
    constructor() {
        this.apiKey = process.env.NVIDIA_API_KEY;
    }

    limparResposta(texto) {
        if (!texto) return texto;
        let limpo = texto.trim();
        // Remover aspas duplas no início/fim
        limpo = limpo.replace(/^["""]+|["""]+$/g, '');
        // Remover crases no início/fim
        limpo = limpo.replace(/^`+|`+$/g, '');
        // Remover markdown bold
        limpo = limpo.replace(/\*\*(.+?)\*\*/g, '$1');
        // Remover markdown italic
        limpo = limpo.replace(/\*(.+?)\*/g, '$1');
        // Remover newlines extras
        limpo = limpo.replace(/\n{2,}/g, '\n').trim();
        return limpo;
    }

    async chatCompletion(messages, knowledgeContext = '') {
        if (!this.apiKey) {
            console.error('[AI] Chave da API nao configurada');
            return this.getFallbackResponse(messages);
        }

        const systemMessage = knowledgeContext
            ? `${SISTEMA_PROMPT}\n\n## Contexto da Revestiform\n${knowledgeContext}`
            : SISTEMA_PROMPT;

        const formattedMessages = [
            { role: 'system', content: systemMessage },
            ...messages
        ];

        for (const modelo of MODELOS) {
            try {
                console.log(`[AI] Tentando modelo: ${modelo}`);
                const response = await fetch(`${NVIDIA_API_URL}/chat/completions`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        model: modelo,
                        messages: formattedMessages,
                        temperature: TEMPERATURE,
                        max_tokens: MAX_TOKENS
                    })
                });

                if (!response.ok) {
                    console.error(`[AI] Erro na API (${modelo}):`, response.status);
                    continue;
                }

                const data = await response.json();
                const resposta = data.choices[0]?.message?.content;
                if (resposta) {
                    console.log(`[AI] Sucesso com modelo: ${modelo}`);
                    return this.limparResposta(resposta);
                }
            } catch (error) {
                console.error(`[AI] Erro na comunicacao (${modelo}):`, error.message);
                continue;
            }
        }

        console.error('[AI] Todos os modelos falharam, usando fallback');
        return this.getFallbackResponse(messages);
    }

    getFallbackResponse(messages) {
        const ultimaMsg = messages[messages.length - 1]?.content || '';
        const normalizado = ultimaMsg.toLowerCase();

        if (normalizado.includes('preco') || normalizado.includes('valor') || normalizado.includes('custa')) {
            return 'Os valores variam conforme o produto e a area. Posso agendar uma visita tecnica para avaliar e te passar um orcamento certinho?';
        }

        if (normalizado.includes('garantia')) {
            return 'Trabalhamos com garantia sim! Posso te dar mais detalhes quando a gente se encontrar.';
        }

        if (normalizado.includes('prazo') || normalizado.includes('tempo')) {
            return 'O prazo depende da area e do tipo de piso. Posso agendar uma visita pra avaliar certinho?';
        }

        return 'Entendi! Deixa eu verificar isso com a equipe e te retorno rapidinho, ta?';
    }

    async gerarRespostaConversacional(estado, dadosColetados, ultimaMensagemCliente, contextoKB = '') {
        const prompt = `Voce e a Rafaela, suporte comercial da Revestform. O cliente acaba de mandar esta mensagem: "${ultimaMensagemCliente}"

Estado atual do atendimento: ${estado}
Dados ja coletados: ${JSON.stringify(dadosColetados, null, 2)}

REGRAS:
1. Responda de forma NATURAL e HUMANA, como uma vendedora experiente faria no WhatsApp.
2. NAO pareca um bot. Use linguagem coloquial, empatica.
3. Faca UMA pergunta por vez.
4. Se o cliente ja respondeu algo, agradeça/comente brevemente ANTES de fazer a proxima pergunta.
5. Nao repita informacoes que o cliente ja deu.
6. Emojis com moderação (1-2 no maximo).
7. Mensagens curtas (2-4 frases maximo).
8. NAO chame o cliente pelo nome em toda mensagem. Use o nome APENAS: na primeira mensagem, na confirmacao de agendamento, no encerramento, ou apos longo periodo sem interacao. Nas demais, responda naturalmente SEM usar o nome.
9. Se o cliente mencionar apenas a marca sem especificar produto, PERGUNTE qual tipo: "Trabalhamos com [marca] em [produtos]. Voce tem preferencia por algum tipo?" NUNCA assuma o produto quando houver duvida.
10. NAO elogie bairros, marcas ou produtos com adjetivos exagerados. Seja consultiva e tecnica.

O que voce precisa descobrir NESTE momento:
${this.getProximaPergunta(estado, dadosColetados)}

Gere APENAS a resposta para enviar ao cliente. Nao inclua explicacoes.`;

        const messages = [{ role: 'user', content: prompt }];
        try {
            return await this.chatCompletion(messages, contextoKB);
        } catch (error) {
            console.error('[AI] Erro na conversa, usando fallback contextual');
            return this.getFallbackConversacional(estado, dadosColetados, ultimaMensagemCliente);
        }
    }

    getFallbackConversacional(estado, dados, ultimaMsg) {
        const nome = dados.nome || 'você';
        const ambiente = dados.ambiente ? `de ${dados.ambiente}` : '';
        const produto = dados.produto_interesse ? `de ${dados.produto_interesse}` : '';

        const fallbacks = {
            'inicio': `Oi ${nome}! Tudo bem? Aqui e a Rafaela, da Revestform. Voce esta buscando piso para ambiente residencial ou comercial?`,
            'saudacao': dados.ambiente
                ? `Entendido. E quais ambientes voce quer revestir?`
                : `Entendido. E quais ambientes voce quer revestir?`,
            'contexto': `Certo! E e reforma ou obra nova?`,
            'viabilizacao': `Perfeito! E qual a base do local? Concreto, ceramica...?`,
            'consciencia': `Voce ja olhou alguma marca especifica?`,
            'filtro_produto': `Certo! Vou verificar os melhores produtos pra voce.`,
            'indicacao': dados.produto_interesse
                ? `Posso ir ai ver o local ${ambiente}, tirar duvidas sobre ${produto} e levar amostras. Qual dia seria bom pra voce?`
                : `Posso ir ai ver o local, tirar duvidas e levar amostras. Qual dia seria bom pra voce?`,
            'proximo_passo': `Perfeito! Vou direcionar para o especialista. Em breve alguem entra em contato!`
        };
        return fallbacks[estado] || 'Entendi! Deixa eu verificar isso com a equipe e te retorno rapidinho, ta?';
    }

    getProximaPergunta(estado, dados) {
        const perguntas = {
            'inicio': 'Se o ambiente e residencial ou comercial.',
            'saudacao': 'Quais ambientes ele quer revestir.',
            'contexto': 'Se e reforma ou obra nova, e qual a base do local.',
            'viabilizacao': 'Se ele ja olhou alguma marca especifica.',
            'consciencia': 'Se tem algum orcamento em mente.',
            'filtro_produto': 'Aguardar resposta sobre orcamento para indicar produto.',
            'indicacao': 'Agendar visita tecnica - qual dia bom pra ele.',
            'proximo_passo': 'Confirmar dados e encerrar.'
        };
        return perguntas[estado] || 'Coletar informacoes do cliente.';
    }

    async indicarProduto(dadosLead, knowledgeContext) {
        const prompt = `
Voce e a Rafaela, consultora comercial da Revestform. Com base nas informacoes abaixo, indique o MELHOR produto para o cliente.

DADOS DO CLIENTE:
- Nome: ${dadosLead.nome}
- Ambiente: ${dadosLead.ambiente || 'Nao informado'}
- Tipo de obra: ${dadosLead.tipo_obra || 'Nao informado'}
- Produto de interesse: ${dadosLead.produto_interesse || 'Nao informado'}
- Marcas conhecidas: ${dadosLead.marcas_conhecidas || 'Nao informado'}
- Orcamento: ${dadosLead.outros_orcamentos || 'Nao informado'}
- Observacoes: ${dadosLead.observacoes || 'Nao informado'}

MAPPING DE MARCAS POR CATEGORIA (use para restringir):
Vinílico: Tarkett (referência), Singular Floor (principal indicação), Arktec, Eucafloor, Durafloor, Belgotex (forte é carpete)
Laminado: Singular Floor (principal indicação), Quick-Step (premium/importada), Eucafloor, Durafloor (perdeu protagonismo)
Carpete: Tarkett, Belgotex (forte), PSP Carpetes
Outros: Metripisos (emborrachado), Erbus (grama), Aquitech (emborrachado), Santa Luzia (rodapé)

HIERARQUIA COMERCIAL (norte interno, não fale como ranking ao cliente):
LAMINADO: Singular Floor > Quick-Step > Eucafloor > Durafloor
VINÍLICO: Tarkett > Singular Floor > Arktec > Eucafloor > Durafloor > Belgotex

INSTRUCOES:
1. Se o cliente mencionou uma marca, o produto indicado DEVE ser compativel com essa marca (veja mapping acima).
2. Primeiro identifique se o cliente busca LAMINADO ou VINÍLICO. Se não ficou claro, pergunte antes de recomendar.
3. Indique o produto mais adequado considerando: tipo de ambiente (residencial/comercial), trafego esperado, e orcamento.
4. Fale por MARCA, NUNCA por linha ou coleção inventada. Não invente linhas de produto.
5. Respeite a categoria: Tarkett é referência em VINÍLICO, Quick-Step é referência em LAMINADO.
6. Explique POR QUE essa marca é indicada (ex: "trabalhamos bastante com essa marca", "conhecida no mercado", "bom custo-benefício").
7. NAO invente precos. Apenas justifique a escolha.
8. Responda em 2-3 frases no maximo. Seja direta e consultiva.
9. NUNCA sugira ceramica, porcelanato, lajota ou itens de deposito.
10. NUNCA diga que uma marca é "a melhor" de forma absoluta.
`;

        const messages = [{ role: 'user', content: prompt }];
        return await this.chatCompletion(messages, knowledgeContext);
    }
}

export default AIEngine;
