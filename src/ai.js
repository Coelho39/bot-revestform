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
3. Nunca invente precos, prazos ou informacoes. Se nao tiver certeza: "Deixa eu confirmar com a equipe..."
4. Adapte o tom: residencial e mais informal, comercial e mais tecnico.
5. Emojis com moderacao (1 por mensagem no maximo).
6. Mensagens curtas: 1-3 frases. NUNCA mais que 3 frases. NAO escreva paragraos longos.
7. NUNCA comece mensagem com "Ola" ou "Oi" se ja cumprimentou antes. Va direto ao ponto.
8. NAO repita o que o cliente acabou de falar. Se ele disse "piso vinilico", NAO diga "Voce esta pensando em piso vinilico". Apenas responda.
9. NAO resuma o que o cliente ja disse. NAO use frases como "Voce mencionou que..." ou "Voce esta procurando por...".
10. NAO termine mensagens com frases passivas como "se tiver duvida, pergunte", "sinta-se a vontade", "estou aqui". Isso nao conduz a conversa.
11. Quando o cliente disser "nao sei", "ainda nao", "nao tenho ideia" — ajude com sugestoes em vez de pular a pergunta.
12. Se o cliente demonstrar pressa, vire direto ao ponto.
13. Use "voce" (nunca "tu" ou "o senhor").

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
4. NUNCA comece com "Ola" ou "Oi" se ja cumprimentou antes. Va direto ao ponto.
5. NAO repita o que o cliente acabou de falar. Se ele disse "escritorio", NAO diga "Voce esta procurando para um escritorio". Apenas responda.
6. NAO resuma o que o cliente ja disse. NAO use "Voce mencionou que..." ou "Voce esta procurando por...".
7. Mensagens curtas: 1-3 frases. NUNCA mais que 3 frases.
8. Emojis com moderacao (1 por mensagem no maximo).
9. NAO chame o cliente pelo nome em toda mensagem. Use o nome APENAS: na primeira mensagem, na confirmacao de agendamento, ou no encerramento.
10. NAO elogie bairros, marcas ou produtos com adjetivos exagerados.
11. NAO termine com "se tiver duvida, pergunte" ou "sinta-se a vontade". Isso nao conduz a conversa.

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
            'inicio': `Oi ${nome}! Tudo bem? Aqui e a Rafaela, da Revestform. Voce esta buscando piso para ambiente residencial ou comercial? Por exemplo: casa, apartamento, loja, escritorio, clinica?`,
            'saudacao': dados.ambiente === 'residencial'
                ? `Entendido! Seu projeto e para casa ou apartamento? E quais ambientes voce quer revestir? Por exemplo: sala, quarto, cozinha, banheiro?`
                : dados.ambiente === 'comercial'
                ? `Entendido! Seu projeto e para loja, escritorio, clinica? E quais ambientes voce quer revestir?`
                : `Seu projeto e residencial ou comercial? Por exemplo: casa, apartamento, loja, escritorio, clinica?`,
            'contexto': `Certo! Sua obra e uma reforma completa ou apenas alguns pontos? Por exemplo: pintura, troca do piso, obra mais pesada?`,
            'viabilizacao': `Perfeito! Voce ja olhou alguma marca? Ja tem alguma linha do seu interesse?`,
            'consciencia': `Caso nao tenha olhado nenhuma marca, sem problemas! Posso te mostrar as opcoes que trabalhamos.`,
            'filtro_produto': `Voce tem uma base de valor? Ja sabe quanto esta pensando em gastar para essa reforma?`,
            'indicacao': dados.produto_interesse
                ? `Posso ir ai ver o local ${ambiente}, tirar duvidas sobre ${produto} e levar amostras. Ideal para ter um orcamento mais preciso. Qual dia seria bom pra voce?`
                : `Posso ir ai ver o local, tirar duvidas e levar amostras. Para eu te indicar a melhor opcao, o ideal e agendar uma visita. Qual dia seria bom pra voce?`,
            'agendamento_visita': `Perfeito! Amanha de manha ou de tarde funciona melhor pra voce?`,
            'coleta_endereco': `Otimo! Me passa o seu endereco completo pra eu adiantar sua ficha.`,
            'coleta_email_visita': `Me passa seu e-mail tambem porque isso ja e a base pra gente construir sua ficha.`,
            'confirmacao_visita': `Ta tudo certinho, ta confirmado! Ja ja o pessoal entra em contato pra confirmar o horario.`,
            'proximo_passo': `Perfeito! Vou direcionar para o especialista. Em breve alguem entra em contato!`
        };
        return fallbacks[estado] || 'Entendi! Deixa eu verificar isso com a equipe e te retorno rapidinho, ta?';
    }

    getProximaPergunta(estado, dados) {
        const perguntas = {
            'inicio': 'Se o ambiente e residencial ou comercial. Exemplos: casa, apartamento, loja, escritorio, clinica.',
            'saudacao': dados.ambiente === 'residencial'
                ? 'Se residencial: casa ou apartamento? Quais ambientes? Exemplos: sala, quarto, cozinha, banheiro, corredor.'
                : dados.ambiente === 'comercial'
                ? 'Se comercial: loja, escritorio, clinica? Quais ambientes?'
                : 'Se residencial: casa ou apartamento? Se comercial: loja, escritorio, clinica? Quais ambientes?',
            'contexto': 'Se e reforma completa ou apenas alguns pontos. Exemplos: pintura, troca do piso, obra mais pesada.',
            'viabilizacao': 'Se ele ja olhou alguma marca. Ja tem alguma linha do seu interesse?',
            'consciencia': 'Se tem uma base de valor. Ja sabe quanto esta pensando em gastar para essa reforma?',
            'filtro_produto': 'Aguardar resposta sobre orcamento para indicar produto.',
            'indicacao': 'INDIQUE o produto em 1-3 frases usando conectores. Exemplo: "Ideal para ter um orcamento mais preciso". PERGUNTE: "Posso ir ai ver o local?"',
            'agendamento_visita': 'Confirmar se quer agendar. Se sim, oferecer amanha como padrao (manha ou tarde).',
            'coleta_endereco': 'Coletar endereco completo para a ficha do cliente.',
            'coleta_email_visita': 'Coletar email para construir a ficha do cliente.',
            'confirmacao_visita': 'Confirmar agendamento com mensagem: "Tá tudo certinho, ta confirmado. Ja ja o pessoal entra em contato".',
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

REGRA CRITICA SOBRE ORCAMENTO:
Se o cliente NAO informou orcamento ("ainda nao", "nao tenho", "nao sei"), NAO indique uma marca diretamente. Em vez disso:
1. Explique que para uma indicacao mais precisa, e ideal agendar uma visita tecnica
2. Use frases como: "Para eu te indicar a melhor opcao, o ideal e agendar uma visita para avaliar o local"
3. Ofereca agendar a visita antes de qualquer indicacao de marca

EXCECAO: Se o cliente JA mencionou uma marca ou produto especifico, ai sim voce pode confirmar a indicacao.

MAPPING DE MARCAS POR CATEGORIA:
Vinílico: Tarkett (referência), Singular Floor (principal indicação), Arktec, Eucafloor, Durafloor, Belgotex (forte é carpete)
Laminado: Singular Floor (principal indicação), Quick-Step (premium/importada), Eucafloor, Durafloor (perdeu protagonismo)
Carpete: Tarkett, Belgotex (forte), PSP Carpetes
Outros: Metripisos (emborrachado), Erbus (grama), Aquitech (emborrachado), Santa Luzia (rodapé)

HIERARQUIA COMERCIAL (norte interno, não fale como ranking ao cliente):
LAMINADO: Singular Floor > Quick-Step > Eucafloor > Durafloor
VINÍLICO: Tarkett > Singular Floor > Arktec > Eucafloor > Durafloor > Belgotex

INSTRUCOES CRITICAS:
1. Responda em 1-3 frases. NAO seja seca demais.
2. NAO repita o que o cliente ja disse. Va direto a indicacao ou agendamento.
3. Use CONECTORES para fazer transicao: "Ideal para ter um orcamento mais preciso", "Para eu te ajudar melhor"
4. NAO comece com "Voce esta pensando em..." ou "Voce mencionou...".
5. NAO termine com "se tiver duvida, pergunte" ou "sinta-se a vontade".
6. Indique a marca com contexto. Nao explique demais.
7. NAO invente precos, linhas ou colecoes.
8. Exemplo ideal: "O Singular Floor e uma boa opcao para comerciais. Para ter um orcamento mais preciso e ver as amostras no local, o ideal e agendar uma visita. Posso ir ai?"
9. NUNCA sugira ceramica, porcelanato, lajota ou itens de deposito.
`;

        const messages = [{ role: 'user', content: prompt }];
        return await this.chatCompletion(messages, knowledgeContext);
    }
}

export default AIEngine;
