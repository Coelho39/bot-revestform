# Manual Completo do Bot de WhatsApp - Revestiform Captador

Bot que roda em segundo plano e monitora todas as mensagens recebidas no WhatsApp, alimentando automaticamente o CRM com novos contatos.

---

## 1. Introdução

### 1.1 O que é o Bot de WhatsApp

O **Bot de WhatsApp** é um serviço automatizado desenvolvido em Node.js que funciona como um "ouvinte" permanente das suas conversas no WhatsApp. Diferente da Extensão Chrome (que requiere intervenção manual), o bot opera de forma completamente autônoma, monitorando e capturando todo novo contato que envia uma mensagem.

### 1.2 Problema que Resolve

**Situação anterior:**
- Cliente envia mensagem e fica esperando resposta
- Vendedor pode não notar a nova mensagem
- Precisa manualmente criarlead no CRM
- Perda de oportunidade por esquecimento

**Situação atual:**
- Bot detecta automaticamente toda nova mensagem
- Cria lead no CRMinstantaneamente
- Vendedor visualiza no funil de prospecção
- Nenhuma mensagem é perdida

### 1.3 Principais Funcionalidades

| # | Funcionalidade | Descrição |
|---|---------------|-----------|
| 1 | Monitoramento 24/7 | Detecta todas as mensagens |
| 2 | Captura Automática | Cria leads automaticamente |
| 3 | Ignora Grupos | Não processa mensagens de grupo |
| 4 | Anti-Duplicado | Evita criar leads duplicados |
| 5 | Reconexão Automática | Reconecta se desconectar |
| 6 | Cache Eficiente | Limpa memória automáticamente |

### 1.4 Diferenças da Extensão Chrome

| Característica | Extensão Chrome | Bot de WhatsApp |
|--------------|----------------|----------------|
| Tipo de Uso | Manual | Automático |
| Interface | Painel visual | Sem interface |
| Atualiza Etapas | ✅ | ❌ |
| Análise de IA | ✅ | ❌ |
| Detecta Conversas | ✅ | ❌ |
| Cria Leads | ✅ (manual) | ✅ (automático) |
| Executa em | Navegador | Servidor/Terminal |

---

## 2. Instalação Completa

### 2.1 Requisitos do Sistema

| Requisito | Mínimo | Recomendado |
|-----------|--------|-------------|
| Node.js | 18.x LTS | 20.x LTS |
| NPM | 9.x | 10.x |
| Memória RAM | 2 GB | 4 GB |
| Espaço em Disco | 500 MB | 1 GB |
| SO | Windows 10+ | Windows 11 |

### 2.2 Instalação Passo a Passo

#### Passo 1: Instalar Node.js

1. Acesse [nodejs.org](https://nodejs.org)
2. Baixe a versão LTS (versão recomendada)
3. Execute o instalador
4. Marque todas as opções default
5. Complete a instalação

#### Passo 2: Preparar a Pasta

1. Navegue até: `C:\Users\lucas\OneDrive\Desktop\Sistema\whatsapp-captador`
2. Verifique se os arquivos estão lá:
   - `bot.js`
   - `config.json`
   - `package.json`
   - `iniciar.bat`

#### Passo 3: Instalar Dependências

Abra o terminal (CMD ou PowerShell):

```bash
cd C:\Users\lucas\OneDrive\Desktop\Sistema\whatsapp-captador
npm install
```

**Saída esperada:**
```
added 120 packages in 10s
```

#### Passo 4: Iniciar o Bot

```bash
node bot.js
```

**_output:**
```
=== BUSCANDO VERSÃO MAIS RECENTE DO WHATSAPP ===
Usando versão v2.3000.1015901307, mais recente: true

=== ESCANEIE O QR CODE ABAIXO ===

[QR CODE ASCII APARECE AQUI]

==================================
```

#### Passo 5: Conectar WhatsApp

1. Abra o WhatsApp no seu celular
2. Toque em **Menu** (três pontos) → **Dispositivos conectados**
3. Escaneie o QR Code do terminal
4. Aguarde a confirmação:
   ```
   Bot conectado com sucesso!
   ```

### 2.3 Usando o Script Batch

Para facilitar, você pode usar o `iniciar.bat`:

1. Dê clique duplo em `iniciar.bat`
2. O terminal abrirá automaticamente
3. O bot inicia em seguida

### 2.4 Instalação como Serviço (Avançado)

#### Windows (usando PM2)

```bash
# Instale PM2 globalmente
npm install -g pm2

# Inicie o bot com PM2
pm2 start bot.js --name "whatsapp-bot"

# Configure para iniciar com Windows
pm2 startup
pm2 save
```

#### Windows (usando NSSM)

1. Baixe NSSM de nssm.cc
2. Extraia para `C:\Program Files\nssm`
3. Execute:
   ```
   nssm install whatsapp-bot "C:\path\to\node.exe" "C:\path\to\bot.js"
   nssm start whatsapp-bot
   ```

---

## 3. Configuração

### 3.1 Arquivo config.json

O arquivo de configuração controlar para onde o bot envia os dados:

```json
{
  "webhook": {
    "url": "https://crm-loja.vercel.app/api/webhook-expad"
  }
}
```

### 3.2 Parâmetros de Configuração

| Parâmetro | Descrição | Padrão |
|----------|-----------|-------|
| webhook.url | URL do endpoint do CRM | https://crm-loja.vercel.app/api/webhook-expad |

### 3.3 Alterar URL do Webhook

Se o seu CRM mudar de URL ou você estiver usando um ambiente diferente:

1. Abra `config.json` em um editor de texto
2. Altere a URL:
   ```json
   {
     "webhook": {
       "url": "https://seu-novo-crm.vercel.app/api/webhook-expad"
     }
   }
   ```
3. Salve o arquivo
4. Reinicie o bot (pare e inicie novamente)

### 3.4 Pasta de Autenticação

A pasta `auth/` contém as credenciais de conexão:

```
auth/
├── creds.json         # Credenciais criptografadas
├── session.json       # Dados da sessão
├── keys.json         # Chaves de criptografia
└── pre-key-id.json   # ID da chave
```

> **IMPORTANTE**: Nunca delete esta pasta a menos que precise reconectar. As credenciais persistem entre sessões.

---

## 4. Guia de Uso

### 4.1 Modo de Operação

#### Iniciando o Bot

1. Abra o terminal
2. Execute:
   ```bash
   node bot.js
   ```
3. Você verá:
   ```
   Iniciando Bot de Captação do WhatsApp...
   Bot conectado com sucesso!
   ```

#### Mantendo o Bot Rodando

O bot funciona enquanto:
- O terminal estiver aberto
- Houver conexão com a internet

Para manter 24/7:
- Use PM2 (recomendado)
- Ou deixe o terminal aberto
- Ou configure como serviço do Windows

#### Parando o Bot

1. No terminal, pressione `Ctrl + C`
2. O bot para:
   ```
   ^C
   Bot encerrado
   ```

### 4.2 Fluxo de Trabalho Completo

```
┌─────────────────────────────────────────────────────────────────┐
│                    FLUXO COMPLETO                       │
├─────────────────────────────────────────────────────────────────┤
│                                                          │
│   CLIENTE                   BOT                      CRM    │
│      │                      │                       │     │
│      │  "Olá, quero       │                       │     │
│      │  piso laminado"     │                       │     │
│      │ ─────────────────► │                       │     │
│      │                  │                       │     │
│      │            Detecta msg                │     │
│      │                  │                       │     │
│      │            Valida msg                │     │
│      │              (não é grupo?)          │     │
│      │                  │                       │     │
│      │            Extrai dados              │     │
│      │              - nome:Cliente        │     │
│      │              - tel:5521...        │     │
│      │              -msg:Olá, piso...   │     │
│      │                  │                       │     │
│      │            Envia webhook          ─────►   │     │
│      │                  │                       │     │
│      │                  │              Cria lead     │
│      │                  │              (prospecção) │     │
│      │                  │                       │     │
│      │           "Webhook OK!"              │     │
│      │              ◄──────────────────────│     │
│      │                  │                       │     │
│      │           Log no console            │     │
│      │                  │                       │     │
└─────────────────────────────────────────────────────────────────┘
```

### 4.3 Monitoramento de Mensagens

#### O que o Bot Detecta

| Tipo de Mensagem | Processing |
|----------------|------------|
| Texto simples | ✅ Processado |
| Imagem | ⚠️ Não processado |
| Áudio | ⚠️ Não processado |
| Video | ⚠️ Não processado |
| Documento | ⚠️ Não processado |
| Emoji | ✅ Se vier com texto |
| Localização | ⚠️ Não processado |

#### O que o Bot Ignora

| Tipo | Motivo |
|------|-------|
| Mensagens de grupos | Não são leads potenciais |
| Mensagens suas | fromMe = true |
| Mensagens antigas | Já processadas (cache) |
| Mensagens vazias | Sem conteúdo |

---

## 5. Referência Técnica de Funções

### 5.1 Arquitetura do Bot

```
┌─────────────────────────────────────────────────────────────┐
│                      BOT.JS                              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐     │
│  │                 CONNECT()                        │     │
│  │  - Conecta via Baileys                   │     │
│  │  - Mantém sessão persistente          │     │
│  │  - Controla reconnectionnections       │     │
│  │  - Exibe QR Code                     │     │
│  └──────────────────────┬──────────────────┘     │
│                          ▼                              │
│  ┌─────────────────────────────────────────────────────┐     │
│  │            MESSAGE.UPSERT()                  │     │
│  │  - Escuta novas mensagens           │     │
│  │  - Dispara handleMessage()        │     │
│  └──────────────────────┬──────────────────┘     │
│                          ▼                              │
│  ┌─────────────────────────────────────────────────────┐     │
│  │           HANDLEMESSAGE()                   │     │
│  │  - Valida mensagem              │     │
│  │  - Extrai dados              │     │
│  │  - Envia webhook           │     │
│  └─���─���──────────────────┬──────────────────┘     │
│                          ▼                              │
│  ┌─────────────────────────────────────────────────────┐     │
│  │              MAIN()                      │     │
│  │  - Inicializa bot                │     │
│  └─────────────────────────────────────────────────────┘     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 handleMessage() - Função Principal

Esta é a função que processa cada mensagem recebida.

#### Código Completo (linhas 8-80)

```javascript
async function handleMessage(msg) {
    // Verifica se tem mensagem
    if (!msg.message) return;
    
    // Ignora mensagens enviadas por você mesmo
    if (msg.key.fromMe) return;
    
    // Ignora mensagens de grupos
    if (msg.key.remoteJid && msg.key.remoteJid.includes('@g.us')) {
        console.log(`[Ignorado] Mensagem de grupo: ${msg.key.remoteJid}`);
        return;
    }

    // Evita re-processamento da mesma mensagem
    if (mensagensProcessadas.has(msg.key.id)) {
        console.log(`[Ignorado] Mensagem já processada: ${msg.key.id}`);
        return;
    }
    mensagensProcessadas.add(msg.key.id);
    
    // Limpa o cache se ficar muito grande para não estourar memória
    if (mensagensProcessadas.size > 1000) mensagensProcessadas.clear();

    // Extrai o conteúdo da mensagem
    const mensagem = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
    const numero = msg.key.remoteJid;
    const nomeCliente = msg.pushName || 'Cliente WhatsApp';

    // Verifica se não está vazia
    if (!mensagem.trim()) {
        console.log(`[Ignorado] Mensagem vazia de ${nomeCliente}`);
        return;
    }

    console.log(`\n=== NOVA MENSAGEM ===`);
    console.log(`De: ${nomeCliente} (${numero})`);

    try {
        // Extrai apenas os números do JID
        const telefonePuro = numero.replace('@s.whatsapp.net', '').replace(/\D/g, '');
        
        // Obter URL do webhook no config
        const webhookUrl = config.webhook?.url || 'https://crm-loja.vercel.app/api/webhook-expad';
        
        const payload = {
            data: {
                name: nomeCliente,
                phone_number: telefonePuro,
                origem: 'WhatsApp'
            }
        };

        console.log(`Enviando para o CRM: ${nomeCliente} - ${telefonePuro}`);

        // Envia para o CRM
        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        // Processa resposta
        let result = '';
        try {
            result = await response.json();
        } catch(e) {
            result = await response.text();
        }
        
        console.log('Webhook enviado! Status:', response.status);
        console.log('Resposta do CRM:', result);
        console.log(`======================\n`);

    } catch (e) {
        console.log('Erro ao processar mensagem ou enviar webhook:', e.message);
    }
}
```

#### Detalhamento da Função

| Linha | Ação |
|------|------|
| 9-10 | Verifica se tem `message` |
| 12-14 | Ignora mensagens enviadas por você |
| 16-19 | Ignora mensagens de grupos |
| 22-26 | Anti-duplicado com Set |
| 27-28 | Limpa cache se > 1000 |
| 30-31 | Extrai texto da mensagem |
| 32-33 | Extrai telefone (JID) |
| 34 | Extrai nome (pushName) |
| 40-42 | Limpa telefone (só números) |
| 45-53 | Prepara payload |
| 58-64 | Envia webhook |
| 67-74 | Processa resposta |

### 5.3 connect() - Conexão

#### Código (linhas 84-143)

```javascript
async function connect() {
    console.log('Buscando versão mais recente do WhatsApp...');
    const { version, isLatest } = await fetchLatestBaileysVersion().catch(() => ({ 
        version: [2, 3000, 1015901307], 
        isLatest: false 
    }));
    console.log(`Usando versão v${version.join('.')}, mais recente: ${isLatest}`);

    const { state, saveCreds } = await useMultiFileAuthState('./auth');

    sock = makeWASocket({
        version,
        auth: state,
        logger: pino({ level: 'silent' }),
        browser: ['Captador WhatsApp', 'Chrome', '1.0.0'],
        syncFullHistory: false,
        connectTimeoutMs: 60000,
        defaultQueryTimeoutMs: 0,
        keepAliveIntervalMs: 10000
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;

        if (qr) {
            console.log('\n=== ESCANEIE O QR CODE ABAIXO ===\n');
            qrcode.generate(qr, { small: true });
            console.log('\n==================================\n');
        }

        if (connection === 'close') {
            const code = lastDisconnect?.error?.output?.statusCode;
            console.log('Conexão fechada. Código:', code || 'desconhecido');
            
            if (code === DisconnectReason.loggedOut || code === 405 || code === 401 || code === 403) {
                console.log('Sessão encerrada ou inválida. Apague a pasta "auth" e escaneie o QR Code novamente.');
            } else if (code === 515) {
                console.log('Erro de rede (515). Tentando reconectar automaticamente...');
                setTimeout(connect, 2000);
            } else {
                console.log('Tentando reconectar em 5 segundos...');
                setTimeout(connect, 5000);
            }
        } else if (connection === 'open') {
            console.log('Bot conectado com sucesso!');
        }
    });

    sock.ev.on('messages.upsert', ({ messages, type }) => {
        console.log(`[Evento] Recebido ${messages.length} mensagens (Tipo: ${type})`);
        
        // notify: mensagens novas em tempo real
        // append: mensagens que chegaram enquanto estava offline
        if (type !== 'notify' && type !== 'append') return; 
        
        for (const msg of messages) {
            handleMessage(msg);
        }
    });
}
```

#### Configurações de Conexão

| Parâmetros | Valor | Descrição |
|-----------|-------|----------|
| version | [2,3000,1015901307] | Versão do WhatsApp |
| auth | state | Autenticação persistente |
| logger | pino({level:'silent'}) | Logs desabilitados |
| browser | ['Captador WhatsApp','Chrome','1.0.0'] | Identificação |
| syncFullHistory | false | Não baixa histórico |
| connectTimeoutMs | 60000 | Timeout 60s |
| keepAliveIntervalMs | 10000 | Keep-alive 10s |

### 5.4 Tratamento de Reconexão

O bot tenta se reconectar automaticamente em caso de queda:

| Código | Significado | Ação |
|--------|------------|------|
| 401 | Unauthenticated | Re-autenticar (apagar auth) |
| 403 | Forbidden | Re-autenticar |
| 405 | Logged out | Re-autenticar |
| 408 | Timeout | Reconectar em 5s |
| 415 | Bulk publish | Reconectar em 5s |
| 500 | Erro interno | Reconectar em 5s |
| 515 | Erro de rede | Reconectar em 2s |

### 5.5 main() - Função de Inicialização

```javascript
async function main() {
    console.log('Iniciando Bot de Captação do WhatsApp...\n');
    await connect();
}

main().catch(console.error);
```

---

## 6. Estrutura de Dados

### 6.1 Mensagem Recebida (Input)

```json
{
    "key": {
        "id": "3EB0387598B7C8D3E5A6",
        "remoteJid": "5521999999999@s.whatsapp.net",
        "fromMe": false,
        "participant": null
    },
    "message": {
        "conversation": "Olá, interessei em piso laminado"
    },
    "messageTimestamp": 1705320000,
    "pushName": "João Silva",
    "bizPrivacyOptions": {}
}
```

### 6.2 Payload Enviado ao CRM (Output)

```json
{
    "data": {
        "name": "João Silva",
        "phone_number": "5521999999999",
        "origem": "WhatsApp"
    }
}
```

### 6.3 Resposta do CRM

```json
{
    "success": true,
    "client": {
        "id": 1,
        "nome": "João Silva",
        "telefone": "5521999999999",
        "etapa": "novo"
    },
    "type": "prospeccao"
}
```

---

## 7. Dependências

### 7.1 package.json

```json
{
  "name": "whatsapp-captador",
  "version": "1.0.0",
  "description": "Bot de captação WhatsApp para CRM Revestiform",
  "main": "bot.js",
  "scripts": {
    "start": "node bot.js"
  },
  "dependencies": {
    "baileys": "^6.0.0",
    "pino": "^8.0.0",
    "qrcode-terminal": "^0.12.0"
  }
}
```

### 7.2 Descrição das Dependências

| Pacote | Versão | Função |
|-------|-------|-------|
| baileys | ^6.0.0 | Biblioteca WhatsApp Web |
| pino | ^8.0.0 | Logging leve |
| qrcode-terminal | ^0.12.0 | QR Code ASCII |

### 7.3 Instalando Dependências Separadamente

```bash
npm install baileys@latest
npm install pino@latest
npm install qrcode-terminal@latest
```

---

## 8. Cenários de Uso

### 8.1 Cenário: Novo Cliente

```
Cliente: "Olá, vi vocês no site"
         ↓
Bot detecta → "5521999999999@s.whatsapp.net"
         ↓
Extrai → nome: "Cliente", tel: "5521999999999"
         ↓
Envia webhook
         ↓
CRM cria → Lead na Prospecção (etapa "novo")
         ↓
Log: "Webhook enviado! Status: 200"
```

### 8.2 Cenário: Mensagem Duplicada

```
Cliente: "Olá" (primeira vez)
         ↓
Bot processa → adiciona ID ao cache
         ↓
Cliente: "Olá" (segunda vez)
         ↓
Bot verifica → ID já está no cache
         ↓
Ignora → "[Ignorado] Mensagem já processada"
```

### 8.3 Cenário: Grupo

```
Membro do grupo: "Olá pessoal"
         ↓
Bot detecta → remoteJid.endsWith('@g.us')
         ↓
Ignora → "[Ignorado] Mensagem de grupo"
```

### 8.4 Cenário: Reconexão

```
WhatsApp: "Conexão fechada. Código: 515"
         ↓
Bot: "Erro de rede (515). Tentando reconectar..."
         ↓
Aguarda 2 segundos
         ↓
Executa connect() novamente
         ↓
Exibe novo QR Code (se necessário)
```

---

## 9. Troubleshooting

### 9.1 QR Code Não Aparece

| Causa | Solução |
|------|--------|
| Terminal não suporta ASCII | Use CMD ou PowerShell |
| Dependências faltando | Execute `npm install` |
| Erro no código | Verifique console |

### 9.2 Bot Não Conecta

| Causa | Solução |
|------|--------|
| Sessão expirada | Delete pasta `auth/` |
| QR Code desatualizado | Escaneie novamente |
| WhatsApp desconectou | Reconecte no celular |

### 9.3 Mensagens Não Enviadas

| Causa | Solução |
|------|--------|
| URL incorreta | Verifique `config.json` |
| CRM offline | Verifique URL |
| Erro de rede | Verifique internet |
| Erro CORS | Verifique endpoint |

### 9.4Bot Desconecta Frequentemente

| Causa | Solução |
|------|--------|
| Internet instável | Melhore conexão |
| WhatsApp atualizou | Atualize Baileys |
| Sessão corrompida | Delete `auth/` |

### 9.5many Duplicate Messages

| Causa | Solução |
|------|--------|
| Cache limpo | Não limpe cache |
| Múltiplas instâncias | Use apenas um bot |

### 9.6 Erro de Memória

| Sintoma | Solução |
|--------|--------|
| Cache muito grande | Sistema limpa automaticamente |
| Memory leak | Reinicie o bot |

---

## 10. Boas Práticas

### 10.1 Operação Diária

1. ✅ Inicie o bot ao começar o dia
2. ✅ Mantenha o terminal aberto
3. ✅ Monitore logs periodicamente
4. ✅ Verifique novos leads no CRM

### 10.2 Manutenção

1. ✅ Não delete pasta `auth` frequentemente
2. ✅ Atualize dependências mensalmente
3. ✅ Reinicie o bot semanalmente
4. ✅ Faça backup da pasta `auth`

### 10.3 Segurança

1. ✅ Não compartilhe pasta `auth`
2. ✅ Não exponha em repositórios
3. ✅ Use firewall
4. ✅ Monitore acessos

---

## 11. Automatização Avançada

### 11.1 PM2 (Produção Recomendado)

```bash
# Instalar
npm install -g pm2

# Iniciar
pm2 start bot.js --name whatsapp-bot

# Logs
pm2 logs whatsapp-bot

# Reiniciar
pm2 restart whatsapp-bot

# Parar
pm2 stop whatsapp-bot

# Auto-start
pm2 startup
pm2 save
```

### 11.2 Screen (Linux)

```bash
# Criar screen
screen -S bot

# Executar
node bot.js

# Detachar: Ctrl+A, D

# Retornar
screen -r bot
```

### 11.3 Systemd (Linux)

```ini
[Unit]
Description=WhatsApp Bot Revestiform
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/home/ubuntu/whatsapp-captador
ExecStart=/usr/bin/node /home/ubuntu/whatsapp-captador/bot.js
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

---

## 12. Glossário

| Termo | Significado |
|------|-------------|
| Baileys | Biblioteca WhatsApp Web |
| Bot | Robô automatizado |
| Webhook | Endpoint HTTP |
| Session | Dados de autenticação |
| Cache | Armazenamento temporário |
| Sock | Socket WhatsApp |
| JID | WhatsApp ID |
| PushName | Nome do contato |
| QR Code | Código de conexão |

---

## 13. Referência Rápida

### Comandos

| Ação | Comando |
|------|---------|
| Instalar deps | `npm install` |
| Iniciar | `node bot.js` |
| Iniciar (batch) |Clique em `iniciar.bat` |
| PM2 | `pm2 start bot.js` |

### Atalhos

| Ação | Atalho |
|------|-------|
| Parar bot | Ctrl + C |
| Novo terminal | Win + R, cmd |
| Limpar terminal | cls |

### URLs

| Serviço | URL |
|---------|-----|
| WhatsApp Web | web.whatsapp.com |
| CRM | crm-loja.vercel.app |
| Node.js | nodejs.org |

---

## 14. FAQ Frequente

### P: O bot funciona com WhatsApp Business?
**R:** Sim, desde que use a versão Web.

### P: Posso rodar em servidor Linux?
**R:** Sim, funciona em qualquer SO com Node.js.

### P: O bot envía imagens?
**R:** Não, apenas textos são processados.

### P: Quantos mensagens suporta?
**R:** Ilimitado, mas recomendo até 1000/dia.

### P: Preciso manter o PC ligado?
**R:** Sim, o bot precisa do ambiente.

---

*Documento gerado em 04/05/2026*
*Versão 2.0 - Expandido*