/**
 * Funcoes auxiliares para o Bot Rafaela
 */

function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function validarTelefone(telefone) {
    const numeros = telefone.replace(/\D/g, '');
    return numeros.length >= 10 && numeros.length <= 11;
}

function formatarTelefone(telefone) {
    const numeros = telefone.replace(/\D/g, '');
    if (numeros.length === 11) {
        return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 7)}-${numeros.slice(7)}`;
    }
    if (numeros.length === 10) {
        return `(${numeros.slice(0, 2)}) ${numeros.slice(2, 6)}-${numeros.slice(6)}`;
    }
    return telefone;
}

function extrairTelefone(jid) {
    return jid.replace('@s.whatsapp.net', '').replace(/\D/g, '');
}

function normalizarTexto(texto) {
    return texto.toLowerCase().trim();
}

function detectarAmbiente(texto) {
    const normalizado = normalizarTexto(texto);
    
    const residenciais = ['residencial', 'residencia', 'casa', 'apartamento', 'apto', 'kitnet', 'loft', 'condominio'];
    const comerciais = ['comercial', 'escritorio', 'loja', 'empresa', 'hospital', 'clinica', 'escola', 'hotel', 'restaurante', 'academia', 'shopping'];
    
    for (const termo of residenciais) {
        if (normalizado.includes(termo)) return 'residencial';
    }
    
    for (const termo of comerciais) {
        if (normalizado.includes(termo)) return 'comercial';
    }
    
    return null;
}

function detectarObra(texto) {
    const normalizado = normalizarTexto(texto);
    
    if (normalizado.includes('obra nova') || normalizado.includes('construcao nova') || normalizado.includes('novo')) {
        return 'obra nova';
    }
    
    if (normalizado.includes('reforma') || normalizado.includes('reformar')) {
        return 'reforma';
    }
    
    return null;
}

function detectarProduto(texto) {
    const normalizado = normalizarTexto(texto);
    
    const produtos = {
        'piso vinilico': ['vinilico', 'vinil', 'pvc', 'lvt', 'spc'],
        'piso laminado': ['laminado', 'hdf', 'lamine'],
        'carpete': ['carpete', 'carpet', 'tapete'],
        'emborrachado': ['emborrachado', 'borracha', 'rubber'],
        'grama sintetica': ['grama', 'sintetica'],
        'formica': ['formica', 'melamina', 'ldap'],
        'rodape': ['rodape', 'rodapes', 'roda pe'],
        'persiana': ['persiana', 'persianas', 'rolo'],
        'cortina': ['cortina', 'cortinas'],
        'papel de parede': ['papel', 'wallpaper'],
        'forro': ['forro', 'forros'],
        'divisoria': ['divisoria', 'divisorias', 'drywall']
    };
    
    for (const [produto, sinonimos] of Object.entries(produtos)) {
        for (const sinonimo of sinonimos) {
            if (normalizado.includes(sinonimo)) {
                return produto;
            }
        }
    }
    
    return null;
}

function detectarMarca(texto) {
    const normalizado = normalizarTexto(texto);
    
    const marcas = [
        'tarkett', 'durafloor', 'eucafloor', 'quick step', 'formica',
        'belgotex', 'singularfloor', 'singular tetto', 'metripisos',
        'erbus', 'psp', 'aquitech', 'santa luzia', 'papinil', 'e-piso',
        'pertech', 'arquitech', 'pix', 'biancogres'
    ];
    
    for (const marca of marcas) {
        if (normalizado.includes(marca)) {
            return marca;
        }
    }
    
    return null;
}

function gerarIdSessao(telefone) {
    return `sessao_${telefone}_${Date.now()}`;
}

function verificarTimeout(timestamp, timeoutMinutos = 30) {
    const agora = Date.now();
    const diferenca = agora - timestamp;
    const minutos = diferenca / (1000 * 60);
    return minutos > timeoutMinutos;
}

function delayHumanizado(minMs = 2000, maxMs = 8000) {
    const delay = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
    return new Promise(resolve => setTimeout(resolve, delay));
}

export {
    validarEmail,
    validarTelefone,
    formatarTelefone,
    extrairTelefone,
    normalizarTexto,
    detectarAmbiente,
    detectarObra,
    detectarProduto,
    detectarMarca,
    gerarIdSessao,
    verificarTimeout,
    delayHumanizado
};
