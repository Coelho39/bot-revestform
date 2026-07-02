# 📚 Manual Completo - Bot Rafaela v2.0

**Suporte Comercial Inteligente da Revestform**

---

## 📋 Sumario

1. [Visao Geral](#1-visao-geral)
2. [Arquitetura do Sistema](#2-arquitetura-do-sistema)
3. [Instalacao](#3-instalacao)
4. [Configuracao](#4-configuracao)
5. [Modulos do Sistema](#5-modulos-do-sistema)
6. [Fluxo de Atendimento](#6-fluxo-de-atendimento)
7. [Knowledge Base](#7-knowledge-base)
8. [Integracao com IA](#8-integracao-com-ia)
9. [Webhook Expad](#9-webhook-expad)
10. [Integracao CRM](#10-integracao-crm)
11. [Guia de Uso](#11-guia-de-uso)
12. [Troubleshooting](#12-troubleshooting)
13. [Referencia Tecnica](#13-referencia-tecnica)
14. [Glossario](#14-glossario)

---

## 1. Visao Geral

### 1.1 O que e o Bot Rafaela

O **Bot Rafaela** e um assistente virtual inteligente que atua como suporte comercial da Revestform. Ele:

- Atende clientes via WhatsApp de forma automatizada
- Conduz um roteiro flexivel de qualificacao de leads
- Utiliza Inteligencia Artificial (Nvidia NIM - Llama 3.3 70B) para respostas naturais
- Alimenta o CRM automaticamente com leads qualificados
- Responde perguntas usando uma Knowledge Base completa

### 1.2 Problema que Resolve

| Situacao Antes | Situacao Agora |
|----------------|----------------|
| Clientes esperam resposta manual | Bot responde instantaneamente |
| Leads sao perdidos por esquecimento | Todos os leads sao capturados |
| Informacoes inconsistentes | Respostas padronizadas e precisas |
| Vendedores perdem tempo com perguntas basicas | Bot ja qualifica o lead antes |
| Falta de dados para decisao | Dados completos no CRM |

### 1.3 Principais Funcionalidades

| # | Funcionalidade | Descricao |
|---|---------------|-----------|
| 1 | Atendimento 24/7 | Disponivel a qualquer hora |
| 2 | IA Conversacional | Respostas naturais e contextualizadas |
| 3 | Qualificacao Flexivel | Roteiro adaptavel ao perfil do cliente |
| 4 | Knowledge Base | 48 arquivos de conhecimento |
| 5 | Integracao CRM | Envio automatico de leads qualificados |
| 6 | Anti-Spam | Evita processar mensagens duplicadas |
| 7 | Reconexao Automatica | Reconecta em caso de queda |
| 8 | Multi-Origem | WhatsApp + Webhook Expad |

### 1.4 Diferencas da Versao Anterior

| Caracteristica | Bot v1.0 (bot.js) | Bot Rafaela v2.0 |
|--------------|----------------|----------------|
| Arquitetura | Arquivo unico | Modulos separados |
| IA | Nao tinha | Nvidia NIM (Llama 3.3 70B) |
| Knowledge Base | Nao tinha | 48 arquivos .md |
| Fluxo | Fixo | Flexivel e adaptavel |
| Webhook | Nao tinha | Porta 3001 |
| Qualificacao | Nenhuma | 6 blocos completos |

---

## 2. Arquitetura do Sistema

### 2.1 Diagrama de Componentes

```
┌─────────────────────────────────────────────────────────────────────┐
│                        BOT RAFAELA v2.0                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐         │
│  │   WhatsApp    │    │   Webhook    │    │   Nvidia     │         │
│  │   (Baileys)   │    │   Expad      │    │   NIM IA     │         │
│  └──────┬───────┘    └──────┬───────┘    └──────┬───────┘         │
│         │                   │                   │                   │
│         ▼                   ▼                   ▼                   │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                    index.js (Orquestrador)                 │   │
│  └──────────────────────────────┬──────────────────────────────┘   │
│                                 │                                   │
│         ┌───────────────────────┼───────────────────────┐         │
│         ▼                       ▼                       ▼         │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐         │
│  │   Flow       │    │  Knowledge   │    │     CRM      │         │
│  │   Manager    │    │    Base      │    │ Integration  │         │
│  └──────────────┘    └──────────────┘    └──────────────┘         │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 2.2 Estrutura de Pastas

```
whatsapp-captador/
├── src/
│   ├── index.js          ← Ponto de entrada e orquestrador
│   ├── server.js         ← Servidor HTTP para webhooks
│   ├── whatsapp.js       ← Conexao WhatsApp via Baileys
│   ├── flow.js           ← Maquina de estados do fluxo
│   ├── ai.js             ← Integracao com Nvidia NIM
│   ├── crm.js            ← Envio para o CRM
│   ├── knowledge.js      ← Carregador da Knowledge Base
│   └── utils.js          ← Funcoes auxiliares
│
├── knowledge-base/       ← 48 arquivos de conhecimento
│   ├── empresa/          (3 arquivos)
│   ├── produtos/         (14 arquivos)
│   ├── marcas/           (17 arquivos)
│   ├── vendas/           (4 arquivos)
│   ├── tecnico/          (6 arquivos)
│   ├── limpeza/          (3 arquivos)
│   └── glossario/        (1 arquivo)
│
├── .env                  ← Chaves de API (NVIDIA, CRM)
├── config.json           ← Configuracoes do sistema
├── package.json          ← Dependencias
├── iniciar.bat           ← Script de inicializacao
└── auth/                 ← Credenciais WhatsApp (criado automaticamente)
```

### 2.3 Fluxo de Dados

```
                              ┌─────────────┐
                              │   Cliente   │
                              └──────┬──────┘
                                     │
                    ┌────────────────┼────────────────┐
                    ▼                ▼                ▼
              ┌──────────┐    ┌──────────┐    ┌──────────┐
              │ WhatsApp │    │  Expad   │    │   CRM    │
              └────┬─────┘    └────┬─────┘    └────┬─────┘
                   │               │               │
                   ▼               ▼               │
              ┌─────────────────────────────┐      │
              │         Bot Rafaela         │      │
              │  ┌─────────────────────┐   │      │
              │  │   Flow Manager      │   │      │
              │  │  (Maquina Estados)  │   │      │
              │  └──────────┬──────────┘   │      │
              │             │              │      │
              │             ▼              │      │
              │  ┌─────────────────────┐   │      │
              │  │   AI Engine         │   │      │
              │  │  (Nvidia NIM)       │   │      │
              │  └──────────┬──────────┘   │      │
              │             │              │      │
              │             ▼              │      │
              │  ┌─────────────────────┐   │      │
              │  │  Knowledge Base     │   │      │
              │  │  (48 arquivos)      │   │      │
              │  └─────────────────────┘   │      │
              │                            │      │
              └────────────┬───────────────┘      │
                           │                      │
                           ▼                      ▼
                    ┌─────────────┐        ┌─────────────┐
                    │  Resposta   │        │  Lead no    │
                    │  WhatsApp   │        │  CRM        │
                    └─────────────┘        └─────────────┘
```

---

## 3. Instalacao

### 3.1 Requisitos do Sistema

| Requisito | Minimo | Recomendado |
|-----------|--------|-------------|
| Node.js | 18.x LTS | 20.x LTS |
| NPM | 9.x | 10.x |
| Memoria RAM | 2 GB | 4 GB |
| Espaco em Disco | 500 MB | 1 GB |
| SO | Windows 10+ | Windows 11 |
| Internet | 10 Mbps | 50+ Mbps |

### 3.2 Instalacao Passo a Passo

#### Passo 1: Verificar Node.js

```bash
node --version
# Deve mostrar v18.x ou superior
```

#### Passo 2: Navegar ate o diretorio

```bash
cd "C:\Users\lucas\OneDrive\Desktop\Sistema\whatsapp-captador"
```

#### Passo 3: Instalar dependencias

```bash
npm install
```

**Saida esperada:**
```
added 120 packages in 10s
```

#### Passo 4: Verificar arquivos

```bash
dir src
# Deve mostrar: index.js, server.js, whatsapp.js, flow.js, ai.js, crm.js, knowledge.js, utils.js
```

#### Passo 5: Iniciar o bot

```bash
npm start
```

ou

```bash
node src/index.js
```

### 3.3 Usando o Script Batch

1. Clique duplo em `iniciar.bat`
2. O terminal abrirá automaticamente
3. Escaneie o QR Code quando aparecer

### 3.4 Primeira Conexao

1. Ao iniciar, o bot exibira um QR Code no terminal
2. Abra o WhatsApp no celular
3. Va em **Menu** → **Dispositivos conectados**
4. Escaneie o QR Code
5. Aguarde a mensagem: `WhatsApp Bot conectado com sucesso!`

---

## 4. Configuracao

### 4.1 Arquivo .env

```bash
# Chave da API Nvidia NIM
NVIDIA_API_KEY=nvapi-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# URL do webhook do CRM
CRM_WEBHOOK_URL=https://crm-loja.vercel.app/api/webhook-expad

# Porta do webhook Expad
EXPAD_WEBHOOK_PORT=3001
```

### 4.2 Arquivo config.json

```json
{
  "bot": {
    "nome": "Rafaela",
    "empresa": "Revestform",
    "saudacao": "Oi! Tudo bem? Aqui e a Rafaela, do suporte comercial da Revestform.",
    "timeout_minutos": 30,
    "anti_spam_segundos": 5
  },
  "webhook": {
    "expad_port": 3001,
    "crm_url": "https://crm-loja.vercel.app/api/webhook-expad"
  },
  "ia": {
    "provider": "nvidia_nim",
    "model": "nvidia/llama-3.3-70b-instruct",
    "base_url": "https://integrate.api.nvidia.com/v1"
  },
  "contato": {
    "telefone": "(31) 3337-5777",
    "whatsapp": "553133375777",
    "email": "revestiform@revestiform.com.br",
    "endereco": "Rua Paracatu, 153 - Barro Preto - Belo Horizonte - MG",
    "horario": "Segunda a Sexta, 8h as 18h"
  },
  "responsavel": {
    "nome": "Lucas",
    "email": "lucas@revestiform.com.br"
  },
  "produtos": [...],
  "marcas": [...],
  "vendedores": [...]
}
```

### 4.3 Parametros Configuraveis

| Parametro | Descricao | Padrao |
|----------|-----------|--------|
| bot.nome | Nome do bot | Rafaela |
| bot.timeout_minutos | Tempo limite da sessao | 30 min |
| bot.anti_spam_segundos | Intervalo anti-spam | 5 seg |
| webhook.expad_port | Porta do webhook | 3001 |
| ia.model | Modelo de IA | llama-3.3-70b-instruct |

### 4.4 Alterar Configuracoes

1. Abra o arquivo `.env` ou `config.json` em um editor de texto
2. Faca as alteracoes necessarias
3. Salve o arquivo
4. Reinicie o bot

---

## 5. Modulos do Sistema

### 5.1 index.js - Orquestrador

**Funcao:** Ponto de entrada que conecta todos os modulos.

**Responsabilidades:**
- Inicializar todos os componentes
- Conectar WhatsApp, Webhook e IA
- Processar mensagens recebidas
- Enviar leads qualificados para o CRM

**Fluxo:**
```
1. Carrega Knowledge Base
2. Inicia servidor webhook (porta 3001)
3. Conecta WhatsApp
4. Processa mensagens recebidas
5. Envia leads qualificados para CRM
```

### 5.2 server.js - Webhook Server

**Funcao:** Servidor HTTP que recebe leads do Expad.

**Endpoints:**

| Metodo | URL | Descricao |
|--------|-----|-----------|
| POST | /webhook-expad | Recebe leads do Expad |
| GET | /health | Verifica status do bot |

**Exemplo de payload recebido:**
```json
{
  "nome": "Joao Silva",
  "email": "joao@email.com",
  "empresa": "Construtora XYZ",
  "telefone": "31999998888",
  "produto_interesse": "Piso Vinilico",
  "mensagem": "Interessado em piso para escritorio"
}
```

### 5.3 whatsapp.js - Conexao WhatsApp

**Funcao:** Gerencia a conexao com o WhatsApp via Baileys.

**Funcionalidades:**
- Conexao persistente com autenticacao
- Exibicao de QR Code para pareamento
- Reconexao automatica em caso de queda
- Anti-spam (nao processa mensagens duplicadas)
- Ignora mensagens de grupos

**Configuracoes de conexao:**
```javascript
{
  version: [2, 3000, 1015901307],
  auth: state,
  logger: pino({ level: 'silent' }),
  browser: ['Bot Rafaela Revestform', 'Chrome', '1.0.0'],
  syncFullHistory: false,
  connectTimeoutMs: 60000,
  keepAliveIntervalMs: 10000
}
```

### 5.4 flow.js - Maquina de Estados

**Funcao:** Gerencia o fluxo de atendimento do cliente.

**Estados:**

| Estado | Descricao |
|--------|-----------|
| INICIO | Primeiro contato |
| SAUDACAO | Apresentacao e pergunta sobre ambiente |
| CONFIRMA_NOME | Confirmacao do nome do cliente |
| COLETA_EMAIL | Coleta do email |
| VALIDA_TELEFONE | Validacao do telefone |
| CONTEXTO | Pergunta sobre ambientes |
| VIABILIZACAO | Pergunta sobre tipo de obra |
| CONSCIENCIA | Pergunta sobre marcas conhecidas |
| FILTRO_PRODUTO | Analise e indicacao de produto |
| INDICACAO | Apresentacao da indicacao |
| PROXIMO_PASSO | Agendamento de visita |
| ENCERRAMENTO | Despedida |
| FINALIZADO | Sessao encerrada |

**Flexibilidade do Fluxo:**
- Se o cliente ja mencionou o ambiente, o bot pula a pergunta
- Se o cliente ja mencionou o tipo de obra, o bot nao repete
- O bot adapta a linguagem baseado no contexto

### 5.5 ai.js - Motor de IA

**Funcao:** Integracao com Nvidia NIM para respostas inteligentes.

**Modelo:** `nvidia/llama-3.3-70b-instruct`

**Funcionalidades:**
- Respostas naturais e contextualizadas
- Integracao com Knowledge Base
- Fallback para respostas pre-definidas
- Deteccao de intencao do cliente

**Fallbacks:**
```javascript
// Perguntas sobre preco
"Para informacoes sobre precos, preciso verificar com a equipe comercial..."

// Perguntas sobre garantia
"Trabalhamos com 1 ano de garantia na instalacao..."

// Perguntas sobre prazo
"O prazo de instalacao depende da area e do tipo de piso..."

// Perguntas gerais
"Deixa eu verificar isso com a equipe e te retorno rapidinho, ta?"
```

### 5.6 crm.js - Integracao CRM

**Funcao:** Envia leads qualificados para o CRM.

**Payload enviado:**
```json
{
  "data": {
    "nome_empresa": "Construtora XYZ",
    "nome_responsavel": "Joao Silva",
    "email": "joao@email.com",
    "telefone": "31999998888",
    "origem": "Google",
    "produto_indicado": "Piso Vinilico SPC",
    "marca_indicada": "Tarkett",
    "justificativa_produto": "Ideal para area comercial",
    "observacoes": "Resumo completo da conversa...",
    "status": "Lead Qualificado - Bot Rafaela",
    "proxima_acao": "Agendar visita tecnica",
    "responsavel": "lucas@revestiform.com.br",
    "ambiente": "comercial",
    "tipo_obra": "reforma",
    "data_visita_sugerida": "proxima segunda-feira"
  }
}
```

### 5.7 knowledge.js - Knowledge Base

**Funcao:** Carrega e busca informacoes na base de conhecimento.

**Categorias:**
- `empresa/` - Informacoes sobre a Revestform
- `produtos/` - Detalhes de cada produto
- `marcas/` - Informacoes das marcas
- `vendas/` - Scripts, FAQs, objecoes
- `tecnico/` - Especificacoes tecnicas
- `limpeza/` - Cuidados e manutencao
- `glossario/` - Termos do setor

**Metodos de busca:**
```javascript
// Busca geral
kb.search("piso vinilico")

// Busca por produto
kb.getProduto("piso-vinilico")

// Busca por marca
kb.getMarca("tarkett")

// Contexto para IA
kb.getContextForAI("ambiente comercial piso")
```

### 5.8 utils.js - Funcoes Auxiliares

**Funcao:** Funcoes de validacao e deteccao.

**Funcoes disponiveis:**
```javascript
// Validacao
validarEmail(email)           // Valida formato de email
validarTelefone(telefone)     // Valida telefone (10-11 digitos)
formatarTelefone(telefone)    // Formata: (31) 99999-8888

// Deteccao
detectarAmbiente(texto)       // residencial ou comercial
detectarObra(texto)           // obra nova ou reforma
detectarProduto(texto)        // Nome do produto
detectarMarca(texto)          // Nome da marca

// Utilidades
extrairTelefone(jid)          // Extrai numero do JID WhatsApp
normalizarTexto(texto)        // Lowercase + trim
gerarIdSessao(telefone)       // ID unico da sessao
verificarTimeout(timestamp)   // Verifica se sessao expirou
```

---

## 6. Fluxo de Atendimento

### 6.1 Fluxo Completo

```
┌─────────────────────────────────────────────────────────────────────┐
│                    FLUXO DE ATENDIMENTO                           │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│   CLIENTE                    BOT                       CRM        │
│      │                        │                         │         │
│      │  "Ola, quero piso"    │                         │         │
│      │ ────────────────────►  │                         │         │
│      │                        │                         │         │
│      │              ┌─────────┴─────────┐               │         │
│      │              │    INICIO          │               │         │
│      │              │  Detecta ambiente  │               │         │
│      │              └─────────┬─────────┘               │         │
│      │                        │                         │         │
│      │              ┌─────────┴─────────┐               │         │
│      │              │    SAUDACAO       │               │         │
│      │              │  Pergunta:        │               │         │
│      │              │  Residencial ou   │               │         │
│      │              │  Comercial?       │               │         │
│      │              └─────────┬─────────┘               │         │
│      │                        │                         │         │
│      │              ┌─────────┴─────────┐               │         │
│      │              │    CONTEXTO       │               │         │
│      │              │  Pergunta:        │               │         │
│      │              │  Quais ambientes? │               │         │
│      │              └─────────┬─────────┘               │         │
│      │                        │                         │         │
│      │              ┌─────────┴─────────┐               │         │
│      │              │   VIABILIZACAO    │               │         │
│      │              │  Pergunta:        │               │         │
│      │              │  Reforma ou obra  │               │         │
│      │              │  nova?            │               │         │
│      │              └─────────┬─────────┘               │         │
│      │                        │                         │         │
│      │              ┌─────────┴─────────┐               │         │
│      │              │   CONSCIENCIA     │               │         │
│      │              │  Pergunta:        │               │         │
│      │              │  Marcas           │               │         │
│      │              │  conhecidas?      │               │         │
│      │              └─────────┬─────────┘               │         │
│      │                        │                         │         │
│      │              ┌─────────┴─────────┐               │         │
│      │              │  FILTRO_PRODUTO   │               │         │
│      │              │  IA analisa:      │               │         │
│      │              │  - Ambiente       │               │         │
│      │              │  - Tipo obra      │               │         │
│      │              │  - Produto        │               │         │
│      │              └─────────┬─────────┘               │         │
│      │                        │                         │         │
│      │              ┌─────────┴─────────┐               │         │
│      │              │    INDICACAO      │               │         │
│      │              │  Produto ideal    │               │         │
│      │              └─────────┬─────────┘               │         │
│      │                        │                         │         │
│      │              ┌─────────┴─────────┐               │         │
│      │              │  PROXIMO_PASSO    │               │         │
│      │              │  Agenda visita    │               │         │
│      │              └─────────┬─────────┘               │         │
│      │                        │                         │         │
│      │              ┌─────────┴─────────┐               │         │
│      │              │   ENCERRAMENTO    │    ──────►    │         │
│      │              │   Despedida       │    Lead       │         │
│      │              └───────────────────┘    qualificado│         │
│      │                                                │         │
└─────────────────────────────────────────────────────────────────────┘
```

### 6.2 Exemplo de Conversa

```
Cliente: Ola, quero piso para minha loja

Bot: Oi! Tudo bem? Aqui e a Rafaela, do suporte comercial da Revestform. Vi que voce entrou em contato e vou te ajudar!

Pra comecar, voce esta buscando piso para ambiente residencial ou comercial?

Cliente: Comercial, e uma loja de roupas

Bot: Show! E quais ambientes da sua loja voce esta querendo revestir?

Cliente: Todo o salao principal e o provador

Bot: Certo! E e reforma ou obra nova?

Cliente: Reforma, ja tem piso antigo

Bot: Voce ja olhou alguma marca ou linha especifica?

Cliente: Vi uns videos da Tarkett

Bot: Otimo! A Tarkett tem opcoes excelentes para lojas. Com base no que voce me contou, indico o Piso Vinilico SPC da Tarkett, que e resistente a trafego intenso e facil de limpar.

Podemos ir ai ver o local, tirar duvidas, levar amostras e ver a viabilidade? Qual seria um dia bom pra voce?

Cliente: Pode ser na segunda

Bot: Perfeito! Vou direcionar para o especialista certo. Em breve alguem da equipe entra em contato.

Obrigada! Foi um prazer te ajudar!
```

---

## 7. Knowledge Base

### 7.1 Estrutura

```
knowledge-base/
├── empresa/
│   ├── sobre.md           ← Historia, missao, diferenciais
│   ├── contato.md         ← Telefone, endereco, horario
│   └── servicos.md        ← Servicos oferecidos
│
├── produtos/
│   ├── piso-vinilico.md   ← LVT, SPC, colado, click
│   ├── piso-laminado.md   ← AC3, AC4, AC5
│   ├── carpete.md         ← Residencial, corporativo
│   ├── carpete-modular.md ← Placas
│   ├── emborrachado.md    ← Interno, externo
│   ├── grama-sintetica.md ← Areas externas
│   ├── formica.md         ← Revestimento, moveis
│   ├── rodape.md          ← MDF, poliestireno
│   ├── divisorias.md      ← Naval, drywall
│   ├── persianas.md       ← Rolos, venecianas
│   ├── cortinas.md        ← Diversos modelos
│   ├── papeis-parede.md   ← Papel e adesivo
│   ├── forros.md          ← PVC, mineral
│   └── outros.md          ← Acessorios
│
├── marcas/
│   ├── tarkett.md
│   ├── durafloor.md
│   ├── eucafloor.md
│   ├── quick-step.md
│   ├── formica.md
│   ├── belgotex.md
│   ├── singularfloor.md
│   ├── singular-tetto.md
│   ├── metripisos.md
│   ├── erbus.md
│   ├── psp-carpetes.md
│   ├── aquitech.md
│   ├── santa-luzia.md
│   ├── papinil.md
│   ├── e-piso.md
│   ├── pertech.md
│   ├── arquitech.md
│   ├── pix.md
│   └── biancogres.md
│
├── vendas/
│   ├── faq.md             ← Perguntas frequentes
│   ├── objecoes.md        ← Respostas para objecoes
│   ├── scripts.md         ← Scripts de vendas
│   └── comparativos.md    ← Comparativos de produtos
│
├── tecnico/
│   ├── contrapiso.md      ← Preparacao do piso
│   ├── massa-autonivelante.md ← Nivelacao
│   ├── rodapes.md         ← Instalacao de rodapes
│   ├── perfis.md          ← Perfis de acabamento
│   ├── instalacao.md      ← Processo de instalacao
│   └── normas.md          ← Normas tecnicas
│
├── limpeza/
│   ├── produtos-recomendados.md ← O que usar
│   ├── produtos-proibidos.md    ← O que NUNCA usar
│   └── manutencao.md           ← Cuidados diarios
│
└── glossario/
    └── termos.md          ← Termos do setor
```

### 7.2 Como Funciona

1. **Carregamento:** Ao iniciar, o bot carrega todos os arquivos .md para memoria
2. **Busca:** Quando o cliente faz uma pergunta, o bot busca palavras-chave
3. **Contexto:** As informacoes relevantes sao enviadas para a IA
4. **Resposta:** A IA gera uma resposta natural usando o contexto

### 7.3 Expandindo a Knowledge Base

Para adicionar novo conteudo:

1. Crie um arquivo `.md` na categoria desejada
2. Use Markdown para formatacao
3. Reinicie o bot

**Exemplo de novo arquivo:**
```markdown
# Nome do Produto

## Descricao
Descricao detalhada do produto.

## Caracteristicas
- Caracteristica 1
- Caracteristica 2

## Indicacoes
- Para que ambientes e ideal

## Cuidados
- Como manter
```

---

## 8. Integracao com IA

### 8.1 Nvidia NIM

O Bot Rafaela utiliza a API Nvidia NIM com o modelo **Llama 3.3 70B Instruct** para gerar respostas naturais.

### 8.2 Configuracao

```javascript
// ai.js
const NVIDIA_API_URL = 'https://integrate.api.nvidia.com/v1';
const MODEL = 'nvidia/llama-3.3-70b-instruct';
```

### 8.3 Prompt do Sistema

```
Voce e a Rafaela, suporte comercial da Revestform.

REGRAS FUNDAMENTAIS:
1. NUNCA pareca um bot
2. Se nao souber algo, diga: "Deixa eu verificar com a equipe..."
3. Siga o roteiro dos 6 blocos de forma ORGANICA
4. Faca UMA pergunta por vez
5. Se o cliente ja mencionou algo, NAO repita
6. Nunca invente informacoes
7. Adapte a linguagem ao contexto
```

### 8.4 Fallbacks

Quando a IA nao consegue responder ou a API falha, o bot usa respostas pre-definidas:

| Tipo de Pergunta | Resposta Fallback |
|-----------------|-------------------|
| Preco/Valor | "Preciso verificar com a equipe comercial..." |
| Garantia | "1 ano de garantia na instalacao..." |
| Prazo | "2-5 dias para residencias..." |
| Geral | "Deixa eu verificar com a equipe..." |

### 8.5 Exemplo de Uso

```javascript
const ai = new AIEngine();

// Chat simples
const resposta = await ai.chatCompletion([
  { role: 'user', content: 'Qual o melhor piso para loja?' }
]);

// Indicacao de produto
const indicacao = await ai.indicarProduto({
  ambiente: 'comercial',
  tipo_obra: 'reforma',
  produto_interesse: 'piso vinilico'
}, contextoKB);
```

---

## 9. Webhook Expad

### 9.1 O que e

O webhook e um servidor HTTP que recebe leads do sistema Expad (origem: Google) e os encaminha para o Bot Rafaela.

### 9.2 Configuracao no Expad

Configure o Expad para enviar POST para:
```
http://SEU_IP:3001/webhook-expad
```

### 9.3 Payload Recebido

```json
{
  "nome": "Nome do Cliente",
  "email": "email@cliente.com",
  "empresa": "Nome da Empresa",
  "telefone": "31999998888",
  "produto_interesse": "Piso Vinilico",
  "mensagem": "Mensagem original do cliente"
}
```

### 9.4 Resposta

```json
{
  "success": true,
  "message": "Lead recebido com sucesso"
}
```

### 9.5 Testando o Webhook

```bash
# Usando curl
curl -X POST http://localhost:3001/webhook-expad \
  -H "Content-Type: application/json" \
  -d '{"nome":"Teste","email":"teste@email.com","telefone":"31999998888"}'

# Verificando saude
curl http://localhost:3001/health
```

---

## 10. Integracao CRM

### 10.1 URL do CRM

```
https://crm-loja.vercel.app/api/webhook-expad
```

### 10.2 Payload Enviado

```json
{
  "data": {
    "nome_empresa": "",
    "nome_responsavel": "Nome do Cliente",
    "email": "email@cliente.com",
    "telefone": "31999998888",
    "origem": "Google",
    "produto_indicado": "Piso Vinilico SPC - Tarkett",
    "marca_indicada": "Tarkett",
    "justificativa_produto": "Ideal para area comercial com alto trafego",
    "observacoes": "Resumo completo da conversa...",
    "status": "Lead Qualificado - Bot Rafaela",
    "proxima_acao": "Agendar visita tecnica",
    "responsavel": "lucas@revestiform.com.br",
    "ambiente": "comercial",
    "tipo_obra": "reforma",
    "data_visita_sugerida": "proxima segunda-feira"
  }
}
```

### 10.3 Quando Envia

O bot envia para o CRM quando:
- O lead respondeu todas as perguntas de qualificacao
- O bot identificou nome e email do cliente
- A sessao esta sendo encerrada

---

## 11. Guia de Uso

### 11.1 Iniciando o Bot

```bash
# Opcao 1: Usando npm
npm start

# Opcao 2: Usando node diretamente
node src/index.js

# Opcao 3: Usando o script batch
# Clique duplo em iniciar.bat
```

### 11.2 Mantendo o Bot Rodando

O bot funciona enquanto:
- O terminal estiver aberto
- Houver conexao com a internet

Para manter 24/7:
- Use PM2 (recomendado)
- Ou configure como servico do Windows

### 11.3 Parando o Bot

No terminal, pressione `Ctrl + C`

### 11.4 Monitoramento

**Logs importantes:**
```
[Bot] Knowledge Base carregada
[Bot] Webhook server iniciado
[Bot] WhatsApp conectado
[WhatsApp] Bot conectado com sucesso!
[Webhook] Lead recebido do Expad: Nome
[Bot] Lead qualificado, enviando para CRM...
[CRM] Lead enviado com sucesso
```

---

## 12. Troubleshooting

### 12.1 QR Code Nao Aparece

| Causa | Solucao |
|-------|---------|
| Terminal nao suporta ASCII | Use CMD ou PowerShell |
| Dependencias faltando | Execute `npm install` |
| Erro no codigo | Verifique console |

### 12.2 Bot Nao Conecta

| Causa | Solucao |
|-------|---------|
| Sessao expirada | Delete pasta `auth/` |
| QR Code desatualizado | Escaneie novamente |
| WhatsApp desconectou | Reconecte no celular |

### 12.3 IA Nao Responde

| Causa | Solucao |
|-------|---------|
| API Key invalida | Verifique `.env` |
| Limite de requests | Aguarde ou use outro modelo |
| Internet instavel | Verifique conexao |

### 12.4 Webhook Nao Funciona

| Causa | Solucao |
|-------|---------|
| Porta bloqueada | Verifique firewall |
| URL incorreta | Verifique `config.json` |
| Expad offline | Verifique servico |

### 12.5 Lead Nao Chega no CRM

| Causa | Solucao |
|-------|---------|
| URL do CRM incorreta | Verifique `.env` |
| CRM offline | Verifique servico |
| Dados incompletos | Lead so e enviado com nome e email |

### 12.6 Bot Desconecta Frequentemente

| Causa | Solucao |
|-------|---------|
| Internet instavel | Melhore conexao |
| WhatsApp atualizou | Atualize Baileys |
| Sessao corrompida | Delete `auth/` e reconecte |

---

## 13. Referencia Tecnica

### 13.1 Dependencias

| Pacote | Versao | Funcao |
|-------|-------|-------|
| baileys | ^6.7.9 | Biblioteca WhatsApp Web |
| dotenv | ^16.3.1 | Variaveis de ambiente |
| pino | ^8.16.1 | Logging leve |
| qrcode-terminal | ^0.12.0 | QR Code ASCII |

### 13.2 Codigos de Erro WhatsApp

| Codigo | Significado | Acao |
|--------|------------|------|
| 401 | Unauthenticated | Re-autenticar (apagar auth) |
| 403 | Forbidden | Re-autenticar |
| 405 | Logged out | Re-autenticar |
| 408 | Timeout | Reconectar em 5s |
| 515 | Erro de rede | Reconectar em 2s |

### 13.3 Comandos Uteis

```bash
# Instalar dependencias
npm install

# Iniciar bot
npm start

# Verificar Node.js
node --version

# Verificar pacotes
npm list

# Atualizar dependencias
npm update
```

### 13.4 PM2 (Producao)

```bash
# Instalar PM2
npm install -g pm2

# Iniciar bot
pm2 start src/index.js --name "bot-rafaela"

# Ver logs
pm2 logs bot-rafaela

# Reiniciar
pm2 restart bot-rafaela

# Parar
pm2 stop bot-rafaela

# Auto-start no Windows
pm2 startup
pm2 save
```

---

## 14. Glossario

| Termo | Significado |
|-------|-------------|
| **Baileys** | Biblioteca para conexao com WhatsApp Web |
| **Bot** | Robot automatizado |
| **CRM** | Customer Relationship Management (gestao de clientes) |
| **Expad** | Sistema de gestao de anuncios Google |
| **Fallback** | Resposta alternativa quando a IA nao responde |
| **JID** | WhatsApp ID (identificador unico) |
| **Knowledge Base** | Base de conhecimento |
| **Lead** | Potencial cliente identificado |
| **Nvidia NIM** | Plataforma de IA da Nvidia |
| **Llama 3.3 70B** | Modelo de linguagem da Meta |
| **PushName** | Nome do contato no WhatsApp |
| **QR Code** | Codigo para pareamento do WhatsApp |
| **RAG** | Retrieval-Augmented Generation (geracao com busca) |
| **Sessao** | Conversa em andamento com um cliente |
| **Webhook** | Endpoint HTTP para recebimento de dados |

---

## 15. Contato e Suporte

**Responsavel:** Lucas
**Email:** lucas@revestiform.com.br
**WhatsApp:** (31) 3337-5777

---

*Documento gerado em 26/06/2026*
*Bot Rafaela v2.0 - Revestform*
