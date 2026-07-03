# Bot Rafaela - Suporte Comercial Revestform

Assistente virtual inteligente para atendimento comercial via WhatsApp. Utiliza IA (Llama 3.3 70B) para conduzir qualificacao de leads, recomendar produtos de revestimento e agendar visitas tecnicas de forma automatizada.

---

## Funcionalidades

- **Atendimento 24/7** via WhatsApp (Baileys)
- **IA Conversacional** com Nvidia NIM (Llama 3.3 70B)
- **Qualificacao de Leads** com roteiro flexivel e adaptavel
- **Knowledge Base** com 48 arquivos de conhecimento (produtos, marcas, tecnicos, vendas)
- **Indicacao de Produtos** com hierarquia comercial por categoria
- **Integracao CRM** via webhook automatico
- **Webhook Expad** para recebimento de leads do Google Ads
- **Anti-Spam** e reconexao automatica

---

## Arquitetura

```
WhatsApp (Baileys) ──► index.js (Orquestrador)
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
         Flow Manager   AI Engine   Knowledge Base
         (Estados)    (Nvidia NIM)  (48 arquivos)
              │            │            │
              └────────────┼────────────┘
                           ▼
                    CRM Integration
```

### Modulos

| Modulo | Arquivo | Descricao |
|--------|---------|-----------|
| Orquestrador | `src/index.js` | Ponto de entrada, conecta todos os modulos |
| WhatsApp | `src/whatsapp.js` | Conexao persistente via Baileys |
| Flow Manager | `src/flow.js` | Maquina de estados do fluxo de atendimento |
| AI Engine | `src/ai.js` | Integracao com Nvidia NIM + prompt do sistema |
| Knowledge Base | `src/knowledge.js` | Carregador e busca na base de conhecimento |
| Webhook | `src/server.js` | Servidor HTTP para recebimento de leads |
| CRM | `src/crm.js` | Envio de leads qualificados para o CRM |
| Utilidades | `src/utils.js` | Funcoes de validacao e deteccao |

---

## Requisitos

| Requisito | Minimo | Recomendado |
|-----------|--------|-------------|
| Node.js | 18.x LTS | 20.x LTS |
| NPM | 9.x | 10.x |
| Memoria RAM | 2 GB | 4 GB |
| Espaco em Disco | 500 MB | 1 GB |

---

## Instalacao

```bash
# 1. Clonar o repositorio
git clone https://github.com/Coelho39/bot-revestform.git
cd bot-revestform

# 2. Instalar dependencias
npm install

# 3. Configurar variaveis de ambiente
cp .env.example .env
# Edite .env com suas chaves de API

# 4. Iniciar o bot
npm start
```

### Conexao WhatsApp

Ao iniciar, um QR Code sera exibido no terminal:

1. Abra o WhatsApp no celular
2. Va em **Menu** > **Dispositivos conectados**
3. Escaneie o QR Code
4. Aguardde a mensagem: `Bot conectado com sucesso!`

---

## Configuracao

### Variaveis de Ambiente (`.env`)

```bash
NVIDIA_API_KEY=sua-chave-nvidia-nim
CRM_WEBHOOK_URL=https://crm-loja.vercel.app/api/webhook-expad
EXPAD_WEBHOOK_PORT=3001
```

### config.json

```json
{
  "bot": {
    "nome": "Rafaela",
    "empresa": "Revestform",
    "timeout_minutos": 30,
    "anti_spam_segundos": 5
  },
  "ia": {
    "provider": "nvidia_nim",
    "models": ["meta/llama-3.1-8b-instruct"],
    "temperature": 0.7,
    "max_tokens": 1024
  }
}
```

---

## Fluxo de Atendimento

```
Inicio → Saudacao (residencial/comercial? casa, apartamento, loja, escritorio, clinica)
   → Contexto (quais ambientes? sala, quarto, cozinha, banheiro, corredor)
   → Viabilizacao (reforma completa ou apenas pontos? pintura, troca do piso, obra mais pesada?)
   → Consciencia (marcas conhecidas? ja olhou alguma marca?)
   → Filtro Produto (base de valor? quanto pensa em gastar?)
   → Indicacao → Agendamento Visita (amanha manha/tarde?)
   → Coleta Endereco → Coleta Email → Confirmacao Visita → Encerramento
```

O fluxo e flexivel: se o cliente ja mencionou informacoes (ambiente, tipo de obra, marca), o bot pula perguntas automaticamente.

**Tratamento de "Nao Entendi":** Quando o cliente diz "nao entendi", "como?", "pode repetir", o bot reformula a pergunta atual em vez de pular para a proxima.

### Hierarquia de Marcas

**Laminado:** Singular Floor > Quick-Step > Eucafloor > Durafloor

**Vinilico:** Tarkett > Singular Floor > Arktec > Eucafloor > Durafloor > Belgotex

---

## Knowledge Base

```
knowledge-base/
├── empresa/       (3 arquivos)  - Informacoes da Revestform
├── produtos/      (14 arquivos) - Detalhes de cada produto
├── marcas/        (19 arquivos) - Posicionamento comercial das marcas
├── vendas/        (4 arquivos)  - Scripts, FAQs, objecoes
├── tecnico/       (6 arquivos)  - Especificacoes tecnicas
├── limpeza/       (3 arquivos)  - Cuidados e manutencao
└── glossario/     (1 arquivo)   - Termos do setor
```

---

## Producao

### PM2 (recomendado)

```bash
npm install -g pm2

pm2 start src/index.js --name "bot-rafaela"
pm2 logs bot-rafaela
pm2 restart bot-rafaela
pm2 stop bot-rafaela

# Auto-start
pm2 startup
pm2 save
```

### Systemd (Linux)

```bash
sudo cp bot-rafaela.service /etc/systemd/system/
sudo systemctl enable bot-rafaela
sudo systemctl start bot-rafaela
```

---

## Comandos

| Acao | Comando |
|------|---------|
| Instalar deps | `npm install` |
| Iniciar | `npm start` |
| Ver logs (PM2) | `pm2 logs bot-rafaela` |
| Reiniciar (PM2) | `pm2 restart bot-rafaela` |
| Parar (PM2) | `pm2 stop bot-rafaela` |

---

## Contato

- **Responsavel:** Lucas
- **Email:** lucas@revestiform.com.br
- **Empresa:** Revestform
- **Endereco:** Rua Paracatu, 153 - Barro Preto - Belo Horizonte - MG
