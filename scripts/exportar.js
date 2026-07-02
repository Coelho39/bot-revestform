/**
 * Exporta conversas das últimas 24h para relatório Markdown
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BASE = path.join(__dirname, '..');
const MSG_PATH = path.join(BASE, 'data', 'mensagens.json');
const RELATORIO_PATH = path.join(BASE, 'data', 'relatorio-diario.md');

async function exportar() {
    let mensagens = [];
    try {
        const raw = await fs.readFile(MSG_PATH, 'utf-8');
        mensagens = JSON.parse(raw);
    } catch (e) {
        console.log('[Exportar] Nenhuma mensagem encontrada ou arquivo vazio.');
        await fs.writeFile(RELATORIO_PATH, '# Relatório Diário\n\nNenhuma conversa nas últimas 24h.\n');
        return;
    }

    const agora = Date.now();
    const ultimas24h = agora - (24 * 60 * 60 * 1000);
    const recentes = mensagens.filter(m => m.timestamp >= ultimas24h);

    if (recentes.length === 0) {
        console.log('[Exportar] Nenhuma mensagem nas últimas 24h.');
        await fs.writeFile(RELATORIO_PATH, '# Relatório Diário\n\nNenhuma conversa nas últimas 24h.\n');
        return;
    }

    // Agrupar por telefone
    const porTelefone = {};
    for (const msg of recentes) {
        if (!porTelefone[msg.telefone]) porTelefone[msg.telefone] = [];
        porTelefone[msg.telefone].push(msg);
    }

    const data = new Date().toLocaleDateString('pt-BR');
    let md = `# Relatório Diário — ${data}\n\n`;

    // Resumo
    const totalConversas = Object.keys(porTelefone).length;
    const totalMsgs = recentes.length;
    const recebidas = recentes.filter(m => m.tipo === 'recebida').length;
    const enviadas = recentes.filter(m => m.tipo === 'enviada').length;
    md += `## Resumo\n`;
    md += `- Conversas: ${totalConversas}\n`;
    md += `- Mensagens recebidas: ${recebidas}\n`;
    md += `- Mensagens enviadas: ${enviadas}\n`;
    md += `- Total de mensagens: ${totalMsgs}\n\n`;

    // Detalhes por conversa
    let idx = 1;
    for (const [telefone, msgs] of Object.entries(porTelefone)) {
        const inicio = new Date(msgs[0].timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        const fim = new Date(msgs[msgs.length - 1].timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

        md += `---\n\n`;
        md += `## Conversa ${idx} — ${telefone}\n`;
        md += `**Horário:** ${inicio} - ${fim}\n`;
        md += `**Mensagens:** ${msgs.length}\n\n`;
        md += `| Hora | Quem | Mensagem |\n`;
        md += `|------|------|----------|\n`;

        for (const msg of msgs) {
            const hora = new Date(msg.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            const quem = msg.tipo === 'recebida' ? 'CLI' : 'BOT';
            const conteudo = msg.conteudo.replace(/\|/g, '\\|').replace(/\n/g, ' ');
            md += `| ${hora} | ${quem} | ${conteudo} |\n`;
        }
        md += `\n`;
        idx++;
    }

    await fs.writeFile(RELATORIO_PATH, md);
    console.log(`[Exportar] Relatório gerado: ${totalConversas} conversas, ${totalMsgs} mensagens`);
}

exportar().catch(e => console.error('[Exportar] Erro:', e.message));
