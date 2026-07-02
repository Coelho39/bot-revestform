/**
 * Remove mensagens com mais de 7 dias do mensagens.json
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BASE = path.join(__dirname, '..');
const MSG_PATH = path.join(BASE, 'data', 'mensagens.json');

async function limpar() {
    let mensagens = [];
    try {
        const raw = await fs.readFile(MSG_PATH, 'utf-8');
        mensagens = JSON.parse(raw);
    } catch (e) {
        console.log('[Limpar] Arquivo nao encontrado ou vazio.');
        return;
    }

    const antes = mensagens.length;
    const limite = Date.now() - (7 * 24 * 60 * 60 * 1000);
    mensagens = mensagens.filter(m => m.timestamp >= limite);

    if (mensagens.length === antes) {
        console.log(`[Limpar] Nenhuma mensagem antiga removida (${antes} mantidas).`);
        return;
    }

    await fs.writeFile(MSG_PATH, JSON.stringify(mensagens, null, 2));
    console.log(`[Limpar] Removidas ${antes - mensagens.length} mensagens antigas. Restam ${mensagens.length}.`);
}

limpar().catch(e => console.error('[Limpar] Erro:', e.message));
