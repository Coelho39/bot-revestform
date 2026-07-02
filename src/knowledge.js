/**
 * Carregador da Knowledge Base para o Bot Rafaela
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class KnowledgeBase {
    constructor(basePath = path.join(__dirname, '..', 'knowledge-base')) {
        this.basePath = basePath;
        this.cache = new Map();
        this.loaded = false;
    }

    async load() {
        if (this.loaded) return;
        
        try {
            await this.loadCategory('empresa');
            await this.loadCategory('produtos');
            await this.loadCategory('marcas');
            await this.loadCategory('vendas');
            await this.loadCategory('tecnico');
            await this.loadCategory('limpeza');
            await this.loadCategory('glossario');
            this.loaded = true;
            console.log('[Knowledge Base] Carregada com sucesso');
        } catch (error) {
            console.error('[Knowledge Base] Erro ao carregar:', error.message);
        }
    }

    async loadCategory(category) {
        const categoryPath = path.join(this.basePath, category);
        
        try {
            const files = await fs.readdir(categoryPath);
            
            for (const file of files) {
                if (file.endsWith('.md')) {
                    const filePath = path.join(categoryPath, file);
                    const content = await fs.readFile(filePath, 'utf-8');
                    const key = `${category}/${file.replace('.md', '')}`;
                    this.cache.set(key, content);
                }
            }
        } catch (error) {
            console.error(`[Knowledge Base] Erro ao carregar categoria ${category}:`, error.message);
        }
    }

    search(query) {
        const normalizado = query.toLowerCase().trim();
        if (!normalizado) return [];

        const palavras = normalizado.split(/\s+/).filter(p => p.length > 2);
        const resultados = [];

        for (const [key, content] of this.cache.entries()) {
            const contentLower = content.toLowerCase();
            let score = 0;

            // Match exato tem peso maior
            if (contentLower.includes(normalizado)) {
                score += 10;
            }

            // Match por palavra-chave individual
            for (const palavra of palavras) {
                if (contentLower.includes(palavra)) {
                    score += 1;
                }
            }

            if (score > 0) {
                resultados.push({
                    key,
                    score,
                    content: this.extractRelevantSection(content, normalizado)
                });
            }
        }

        resultados.sort((a, b) => b.score - a.score);
        return resultados;
    }

    extractRelevantSection(content, query) {
        const lines = content.split('\n');
        const relevantLines = [];
        let capturing = false;
        
        for (const line of lines) {
            if (line.toLowerCase().includes(query)) {
                capturing = true;
                relevantLines.push(line);
            } else if (capturing && line.startsWith('#')) {
                capturing = false;
            } else if (capturing) {
                relevantLines.push(line);
            }
        }
        
        if (relevantLines.length === 0) {
            return content.substring(0, 1000);
        }
        
        return relevantLines.join('\n').substring(0, 1500);
    }

    getProduto(nome) {
        const key = `produtos/${nome.toLowerCase().replace(/\s+/g, '-')}`;
        return this.cache.get(key) || null;
    }

    getMarca(nome) {
        const key = `marcas/${nome.toLowerCase().replace(/\s+/g, '-')}`;
        return this.cache.get(key) || null;
    }

    getFAQ() {
        return this.cache.get('vendas/faq') || '';
    }

    getObjecoes() {
        return this.cache.get('vendas/objecoes') || '';
    }

    getEmpresa() {
        const sobre = this.cache.get('empresa/sobre') || '';
        const contato = this.cache.get('empresa/contato') || '';
        return `${sobre}\n\n${contato}`;
    }

    getContextForAI(query) {
        const empresa = this.getEmpresa();
        const searchResults = this.search(query);
        
        let context = `## Informacoes da Revestiform\n${empresa}\n\n`;
        
        if (searchResults.length > 0) {
            context += `## Informacoes Relevantes\n`;
            for (const result of searchResults.slice(0, 3)) {
                context += `### ${result.key} (relevancia: ${result.score})\n${result.content}\n\n`;
            }
        }
        
        return context;
    }
}

export default KnowledgeBase;
