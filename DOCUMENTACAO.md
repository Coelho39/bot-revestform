# Manual Completo - Bot Rafaela v2.0

**Suporte Comercial Inteligente da Revestform**

---

## Sumario

1. Visao Geral
2. Arquitetura do Sistema
3. Instalacao
4. Configuracao
5. Modulos do Sistema
6. Fluxo de Atendimento
7. Knowledge Base
8. Integracao com IA
9. Webhook Expad
10. Integracao CRM
11. Guia de Uso
12. Troubleshooting
13. Referencia Tecnica
14. Glossario

---

## 1. Visao Geral

### 1.1 O que e o Bot Rafaela

O **Bot Rafaela** e um assistente virtual inteligente que atua como suporte comercial da Revestform. Ele:

- Atende clientes via WhatsApp de forma automatizada
- Conduz um roteiro flexivel de qualificacao de leads
- Utiliza Inteligencia Artificial (Nvidia NIM) para respostas naturais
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
| 9 | Indicador "Digitando..." | Mostra que o bot esta processando |
| 10 | Delay Humanizado | Intervalo aleatorio entre respostas (anti-bloqueio) |

### 1.4 Versoes

| Caracteristica | Bot v1.0 (bot.js) | Bot Rafaela v2.0 |
|--------------|----------------|----------------|
| Arquitetura | Arquivo unico | Modulos separados |
| IA | Nao tinha | Nvidia NIM |
| Knowledge Base | Nao tinha | 48 arquivos .md |
| Fluxo | Fixo | Flexivel e adaptavel |
| Webhook | Nao tinha | Porta 3001 |
| Qualificacao | Nenhuma | 8 estados completos |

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
bot-revestform/
├── src/
│   ├── index.js          Ponto de entrada e orquestrador
│   ├── server.js         Servidor HTTP para webhooks
│   ├── whatsapp.js       Conexao WhatsApp via Baileys
│   ├── flow.js           Maquina de estados do fluxo
│   ├── ai.js             Integracao com Nvidia NIM
│   ├── crm.js            Envio para o CRM
│   ├── knowledge.js      Carregador da Knowledge Base
│   ├── config.js         Leitor de configuracoes
│   ├── database.js       Gerenciamento de sessoes
│   └── utils.js          Funcoes auxiliares
│
├── knowledge-base/       48 arquivos de conhecimento
│   ├── empresa/          (3 arquivos)
│   ├── produtos/         (14 arquivos)
│   ├── marcas/           (19 arquivos)
│   ├── vendas/           (4 arquivos)
│   ├── tecnico/          (6 arquivos)
│   ├── limpeza/          (3 arquivos)
│   └── glossario/        (1 arquivo)
│
├── legacy/
│   └── bot.js            Versao anterior (v1.0)
│
├── .env                  Chaves de API (nao versionado)
├── config.json           Configuracoes do sistema
├── package.json          Dependencias
├── bot-rafaela.service   Configuracao systemd
└── ecosystem.config.cjs  Configuracao PM2
```

---

## 3. Instalacao

### 3.1 Requisitos

| Requisito | Minimo | Recomendado |
|-----------|--------|-------------|
| Node.js | 18.x LTS | 20.x LTS |
| NPM | 9.x | 10.x |
| Memoria RAM | 2 GB | 4 GB |
| Espaco em Disco | 500 MB | 1 GB |

### 3.2 Instalacao

```bash
# Clonar repositorio
git clone https://github.com/Coelho39/bot-revestform.git
cd bot-revestform

# Instalar dependencias
npm install

# Configurar variaveis de ambiente
cp .env.example .env
# Edite .env com suas chaves

# Iniciar
npm start
```

### 3.3 Conexao WhatsApp

1. Ao iniciar, um QR Code sera exibido no terminal
2. Abra o WhatsApp no celular
3. Va em **Menu** > **Dispositivos conectados**
4. Escaneie o QR Code
5. Aguarde: `Bot conectado com sucesso!`

---

## 4. Configuracao

### 4.1 Variaveis de Ambiente

```bash
# Chave da API Nvidia NIM
NVIDIA_API_KEY=nvapi-XXXX

# URL do webhook do CRM
CRM_WEBHOOK_URL=https://crm-loja.vercel.app/api/webhook-expad

# Porta do webhook Expad
EXPAD_WEBHOOK_PORT=3001

# Supabase (opcional)
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJxxx
```

### 4.2 config.json

```json
{
  "bot": {
    "nome": "Rafaela",
    "empresa": "Revestform",
    "timeout_minutos": 30,
    "anti_spam_segundos": 5,
    "delay_minimo_ms": 2000,
    "delay_maximo_ms": 8000
  },
  "ia": {
    "provider": "nvidia_nim",
    "models": [
      "meta/llama-3.1-8b-instruct",
      "google/gemma-2-9b-it",
      "mistralai/mistral-7b-instruct-v0.3"
    ],
    "base_url": "https://integrate.api.nvidia.com/v1",
    "temperature": 0.7,
    "max_tokens": 1024
  },
  "contato": {
    "telefone": "(31) 3337-5777",
    "email": "revestiform@revestiform.com.br",
    "endereco": "Rua Paracatu, 153 - Barro Preto - Belo Horizonte - MG",
    "horario": "Segunda a Sexta, 8h as 18h"
  }
}
```

### 4.3 Marcas e Hierarquia Comercial

O bot utiliza uma hierarquia de recomendacao por categoria:

**Laminado (ordem de prioridade):**
1. Singular Floor - principal indicacao
2. Quick-Step - premium/importada
3. Eucafloor - custo-beneficio
4. Durafloor - marca conhecida, menos protagonismo

**Vinilico (ordem de prioridade):**
1. Tarkett - referencia consolidada
2. Singular Floor - principal indicacao
3. Arktec - bom preco
4. Eucafloor - alternativa viavel
5. Durafloor - menos protagonismo
6. Belgotex - forte e carpete

---

## 5. Modulos do Sistema

### 5.1 index.js - Orquestrador

Ponto de entrada que conecta todos os modulos.

**Fluxo:**
1. Carrega Knowledge Base
2. Inicia servidor webhook (porta 3001)
3. Conecta WhatsApp
4. Processa mensagens recebidas
5. Mostra indicador "digitando..." durante processamento
6. Aplica delay humanizado antes de enviar resposta
7. Envia leads qualificados para CRM

### 5.2 flow.js - Maquina de Estados

Gerencia o fluxo de atendimento com os seguintes estados:

| Estado | Descricao |
|--------|-----------|
| INICIO | Primeiro contato |
| SAUDACAO | Apresentacao e pergunta sobre ambiente (residencial/comercial com exemplos) |
| CONTEXTO | Pergunta sobre ambientes especificos (sala, quarto, cozinha, etc.) |
| VIABILIZACAO | Pergunta sobre tipo de obra (reforma completa ou apenas alguns pontos) |
| CONSCIENCIA | Pergunta sobre marcas conhecidas (ja olhou alguma marca?) |
| FILTRO_PRODUTO | Analise e indicacao de produto |
| INDICACAO | Apresentacao da indicacao com conectores |
| PROXIMO_PASSO | Agendamento de visita |
| AGENDAMENTO_VISITA | Processo de agendamento com coleta de dados |
| COLETA_ENDERECO | Coleta do endereco completo |
| COLETA_EMAIL_VISITA | Coleta do e-mail para ficha |
| CONFIRMACAO_VISITA | Confirmacao final do agendamento |
| ENCERRAMENTO | Despedida |
| FINALIZADO | Sessao encerrada |

**Flexibilidade:** Se o cliente ja mencionou informacoes, o bot pula perguntas automaticamente.

**Tratamento de "Nao Entendi":** Quando o cliente diz "nao entendi", "como?", "pode repetir", o bot reformula a pergunta atual em vez de pular para a proxima.

### 5.3 ai.js - Motor de IA

Integracao com Nvidia NIM para respostas naturais.

**Modelos utilizados (fallback):**
- meta/llama-3.1-8b-instruct
- google/gemma-2-9b-it
- mistralai/mistral-7b-instruct-v0.3

**Funcionalidades:**
- Respostas naturais e contextualizadas
- Integracao com Knowledge Base
- Fallback para respostas pre-definidas
- Prompt do sistema com hierarquia comercial

### 5.4 knowledge.js - Knowledge Base

Carrega e busca informacoes na base de conhecimento.

**Metodos:**
- `search(query)` - Busca por relevancia
- `getProduto(nome)` - Busca por produto
- `getMarca(nome)` - Busca por marca
- `getContextForAI(query)` - Contexto para a IA

### 5.5 utils.js - Funcoes Auxiliares

- `detectarAmbiente(texto)` - residencial ou comercial
- `detectarObra(texto)` - obra nova ou reforma
- `detectarProduto(texto)` - tipo de produto
- `detectarMarca(texto)` - marca mencionada
- `validarEmail(email)` - validacao de email
- `validarTelefone(telefone)` - validacao de telefone
- `delayHumanizado(minMs, maxMs)` - delay aleatorio para parecer humano

---

## 6. Fluxo de Atendimento

### 6.1 Fluxo Completo

```
CLIENTE                    BOT                       CRM
   │                        │                         │
   │  "Ola, quero piso"    │                         │
   │ ────────────────────►  │                         │
   │                        │                         │
   │              ┌─────────┴─────────┐               │
   │              │    INICIO          │               │
   │              └─────────┬─────────┘               │
   │                        │                         │
   │              ┌─────────┴─────────┐               │
   │              │    SAUDACAO       │               │
   │              │  Residencial ou   │               │
   │              │  Comercial?       │               │
   │              └─────────┬─────────┘               │
   │                        │                         │
   │              ┌─────────┴─────────┐               │
   │              │    CONTEXTO       │               │
   │              │  Quais ambientes? │               │
   │              └─────────┬─────────┘               │
   │                        │                         │
   │              ┌─────────┴─────────┐               │
   │              │   VIABILIZACAO    │               │
   │              │  Reforma ou obra  │               │
   │              │  nova?            │               │
   │              └─────────┬─────────┘               │
   │                        │                         │
   │              ┌─────────┴─────────┐               │
   │              │   CONSCIENCIA     │               │
   │              │  Marcas           │               │
   │              │  conhecidas?      │               │
   │              └─────────┬─────────┘               │
   │                        │                         │
   │              ┌─────────┴─────────┐               │
   │              │  FILTRO_PRODUTO   │               │
   │              │  IA analisa       │               │
   │              └─────────┬─────────┘               │
   │                        │                         │
   │              ┌─────────┴─────────┐               │
   │              │    INDICACAO      │               │
   │              │  Produto ideal    │               │
   │              └─────────┬─────────┘               │
   │                        │                         │
   │              ┌─────────┴─────────┐               │
   │              │  PROXIMO_PASSO    │               │
   │              │  Agenda visita    │               │
   │              └─────────┬─────────┘               │
   │                        │                         │
   │              ┌─────────┴─────────┐    ──────►    │
   │              │   ENCERRAMENTO    │    Lead       │
   │              └───────────────────┘    qualificado│
```

### 6.2 Exemplo de Conversa

**Exemplo 1 - Cliente Comercial:**
```
Cliente: Ola, quero piso para minha loja

Bot: Oi! Tudo bem? Aqui e a Rafaela, do suporte comercial da Revestform.
Voce esta buscando piso para ambiente residencial ou comercial? Por exemplo:
casa, apartamento, loja, escritorio, clinica?

Cliente: Comercial, e uma loja de roupas

Bot: Show! E quais ambientes da sua loja voce esta querendo revestir?
Por exemplo: salao principal, provador, deposito?

Cliente: Todo o salao principal e o provador

Bot: Certo! Sua obra e uma reforma completa ou apenas alguns pontos?
Por exemplo: pintura, troca do piso, obra mais pesada?

Cliente: Reforma, so trocar o piso

Bot: Voce ja olhou alguma marca? Ja tem alguma linha do seu interesse?

Cliente: Vi uns videos da Tarkett

Bot: A Tarkett tem opcoes excelentes para lojas. Para ter um orcamento
mais preciso e ver as amostras no local, o ideal e agendar uma visita.
Posso ir ai?

Cliente: Sim

Bot: Perfeito! Amanha de manha ou de tarde funciona melhor pra voce?

Cliente: Manha

Bot: Perfeito, manha! Vou passar pro pessoal mais tarde e eles entram
em contato pra agendar o horario. Me passa o seu endereco completo?

Cliente: Rua X, 123 - Centro - BH

Bot: Otimo! Me passa tambem o seu e-mail porque isso ja e a base pra
gente construir sua ficha.

Cliente: email@email.com

Bot: Ta tudo certinho, ta confirmado! Amanha de manha o pessoal entra
em contato pra confirmar o horario. Em breve alguem da equipe entra em contato!
```

**Exemplo 2 - Cliente Residencial:**
```
Cliente: Oi, quero piso pra minha casa

Bot: Oi! Tudo bem? Aqui e a Rafaela, da Revestform. Seu projeto e para
casa ou apartamento?

Cliente: Casa

Bot: Entendido! E quais ambientes voce quer revestir? Por exemplo:
sala, quarto, cozinha, banheiro, corredor?

Cliente: Sala e quarto

Bot: Certo! Sua obra e uma reforma completa ou apenas alguns pontos?
Por exemplo: pintura, troca do piso, obra mais pesada?

Cliente: So trocar o piso

Bot: Voce ja olhou alguma marca? Ja tem alguma linha do seu interesse?

Cliente: Nao sei

Bot: Sem problemas! Posso te mostrar as opcoes que trabalhamos.
Voce tem uma base de valor? Ja sabe quanto esta pensando em gastar?

Cliente: Ainda nao

Bot: Para eu te indicar a melhor opcao, o ideal e agendar uma visita
para avaliar o local. Posso ir ai?

Cliente: Sim

Bot: Perfeito! Amanha de manha ou de tarde funciona melhor pra voce?

Cliente: Manha

Bot: Perfeito, manha! Vou passar pro pessoal mais tarde e eles entram
em contato pra agendar o horario. Me passa o seu endereco completo?

Cliente: Rua Y, 456 - Bairro - Cidade

Bot: Otimo! Me passa tambem o seu e-mail porque isso ja e a base pra
gente construir sua ficha.

Cliente: cliente@email.com

Bot: Ta tudo certinho, ta confirmado! Amanha de manha o pessoal entra
em contato pra confirmar o horario. Em breve alguem da equipe entra em contato!
```

---

## 7. Knowledge Base

### 7.1 Estrutura

| Categoria | Arquivos | Descricao |
|-----------|----------|-----------|
| empresa/ | 3 | Historia, contato, servicos da Revestform |
| produtos/ | 14 | Detalhes de cada produto (vinilico, laminado, etc.) |
| marcas/ | 19 | Posicionamento comercial de cada marca |
| vendas/ | 4 | Scripts, FAQs, objecoes, comparativos |
| tecnico/ | 6 | Contrapiso, instalacao, normas |
| limpeza/ | 3 | Produtos recomendados, proibidos, manutencao |
| glossario/ | 1 | Termos do setor |

### 7.2 Como Funciona

1. **Carregamento:** Ao iniciar, todos os arquivos .md sao carregados para memoria
2. **Busca:** Quando o cliente faz uma pergunta, o bot busca por palavras-chave
3. **Contexto:** As informacoes relevantes sao enviadas para a IA
4. **Resposta:** A IA gera uma resposta natural usando o contexto

### 7.3 Expandindo a Knowledge Base

Para adicionar novo conteudo:

1. Crie um arquivo `.md` na categoria desejada
2. Use Markdown para formatacao
3. Reinicie o bot

---

## 8. Integracao com IA

### 8.1 Nvidia NIM

O bot utiliza a API Nvidia NIM com fallback entre modelos:
- meta/llama-3.1-8b-instruct (principal)
- google/gemma-2-9b-it (fallback 1)
- mistralai/mistral-7b-instruct-v0.3 (fallback 2)

### 8.2 Prompt do Sistema

O prompt define:
- Identidade da Rafaela (suporte comercial da Revestform)
- Regras de comportamento (nao parecer bot, uma pergunta por vez)
- Regra de marcas (mapeamento marca-produto)
- Hierarquia comercial por categoria (laminado e vinilico)
- Regras de indicacao (nao inventar linhas, respeitar categorias)

### 8.3 Fallbacks

Quando a IA falha, o bot usa respostas pre-definidas:

| Tipo de Pergunta | Resposta Fallback |
|-----------------|-------------------|
| Preco/Valor | "Preciso verificar com a equipe comercial..." |
| Garantia | "Trabalhamos com garantia sim!..." |
| Prazo | "O prazo depende da area e do tipo de piso..." |
| Geral | "Deixa eu verificar isso com a equipe..." |

---

## 9. Webhook Expad

### 9.1 Configuracao

O webhook recebe leads do sistema Expad (origem: Google Ads).

**Endpoint:** `http://SEU_IP:3001/webhook-expad`

**Payload recebido:**
```json
{
  "nome": "Nome do Cliente",
  "email": "email@cliente.com",
  "telefone": "31999998888",
  "produto_interesse": "Piso Vinilico",
  "mensagem": "Mensagem original do cliente"
}
```

### 9.2 Testando

```bash
# Health check
curl http://localhost:3001/health

# Enviar lead de teste
curl -X POST http://localhost:3001/webhook-expad \
  -H "Content-Type: application/json" \
  -d '{"nome":"Teste","email":"teste@email.com","telefone":"31999998888"}'
```

---

## 10. Integracao CRM

### 10.1 URL

```
https://crm-loja.vercel.app/api/webhook-expad
```

### 10.2 Payload Enviado

```json
{
  "data": {
    "nome_responsavel": "Nome do Cliente",
    "email": "email@cliente.com",
    "telefone": "31999998888",
    "origem": "Google",
    "produto_indicado": "Piso Vinilico - Tarkett",
    "marca_indicada": "Tarkett",
    "justificativa_produto": "Ideal para area comercial",
    "observacoes": "Resumo da conversa...",
    "status": "Lead Qualificado - Bot Rafaela",
    "proxima_acao": "Agendar visita tecnica",
    "responsavel": "lucas@revestiform.com.br",
    "ambiente": "comercial",
    "tipo_obra": "reforma"
  }
}
```

---

## 11. Guia de Uso

### 11.1 Comandos

| Acao | Comando |
|------|---------|
| Instalar deps | `npm install` |
| Iniciar | `npm start` |
| Ver logs | `pm2 logs bot-rafaela` |
| Reiniciar | `pm2 restart bot-rafaela` |
| Parar | `pm2 stop bot-rafaela` |

### 11.2 Producao

**PM2 (recomendado):**
```bash
pm2 start src/index.js --name "bot-rafaela"
pm2 startup
pm2 save
```

**Systemd:**
```bash
sudo cp bot-rafaela.service /etc/systemd/system/
sudo systemctl enable bot-rafaela
sudo systemctl start bot-rafaela
```

### 11.3 Monitoramento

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

### 12.5 Bot Desconecta Frequentemente

| Causa | Solucao |
|-------|---------|
| Internet instavel | Melhore conexao |
| WhatsApp atualizou | Atualize Baileys |
| Sessao corrompida | Delete `auth/` e reconecte |

### 12.6 Bot Bloqueado pela Meta

| Causa | Solucao |
|-------|---------|
| Respostas muito rapidas | Aumente `delay_maximo_ms` |
| Volume alto de mensagens | Reduza frequencia de envio |
| Padrao de comportamento | Verifique se `delay_minimo_ms` > 1500 |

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

---

## 14. Glossario

| Termo | Significado |
|-------|-------------|
| Baileys | Biblioteca para conexao com WhatsApp Web |
| CRM | Customer Relationship Management |
| Expad | Sistema de gestao de anuncios Google |
| Fallback | Resposta alternativa quando a IA falha |
| JID | WhatsApp ID (identificador unico) |
| Knowledge Base | Base de conhecimento |
| Lead | Potencial cliente identificado |
| Nvidia NIM | Plataforma de IA da Nvidia |
| PushName | Nome do contato no WhatsApp |
| QR Code | Codigo para pareamento do WhatsApp |
| Sessao | Conversa em andamento com um cliente |
| Webhook | Endpoint HTTP para recebimento de dados |

---

**Responsavel:** Lucas  
**Email:** lucas@revestiform.com.br  
**Empresa:** Revestform  
**Endereco:** Rua Paracatu, 153 - Barro Preto - Belo Horizonte - MG
