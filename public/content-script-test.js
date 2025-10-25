// Content script simples para teste - Custa Tempo Extension
console.log('🕐 CUSTA TEMPO: Content script carregado!');
console.log('🕐 URL atual:', window.location.href);
console.log('🕐 Hostname:', window.location.hostname);

// Teste básico - inserir uma div simples
function inserirTesteSimplesAmazon() {
    console.log('🕐 Tentando inserir teste simples...');
    
    // Criar uma div de teste bem visível
    const testeDiv = document.createElement('div');
    testeDiv.innerHTML = `
        <div style="
            background: #FF5B10; 
            color: white; 
            padding: 20px; 
            margin: 20px 0;
            border-radius: 10px;
            font-size: 16px;
            font-weight: bold;
            text-align: center;
            position: relative;
            z-index: 9999;
            box-shadow: 0 4px 8px rgba(0,0,0,0.2);
        ">
            🕐 CUSTA TEMPO FUNCIONANDO! 
            <br>Content script está ativo nesta página
            <br>URL: ${window.location.href}
        </div>
    `;
    
    // Tentar inserir no topo da página
    const body = document.body;
    if (body) {
        body.insertBefore(testeDiv, body.firstChild);
        console.log('🕐 Div de teste inserida no topo da página!');
    } else {
        console.log('🕐 ERRO: Body não encontrado');
    }
    
    // Tentar inserir em locais específicos da Amazon
    const selectors = [
        '#main-content',
        '#dp-container', 
        '#centerCol',
        '.s-main-slot',
        '[data-feature-name="apex_desktop"]'
    ];
    
    selectors.forEach(selector => {
        const element = document.querySelector(selector);
        if (element) {
            console.log(`🕐 Encontrado elemento: ${selector}`);
            const cloneDiv = testeDiv.cloneNode(true);
            element.insertBefore(cloneDiv, element.firstChild);
        } else {
            console.log(`🕐 Elemento não encontrado: ${selector}`);
        }
    });
}

// Verificar se é uma página de produto
function verificarPaginaProduto() {
    const url = window.location.href;
    const isProdutoPage = url.includes('/dp/') || 
                         url.includes('/product/') ||
                         document.querySelector('[data-asin]') ||
                         document.querySelector('.a-price');
    
    console.log('🕐 É página de produto?', isProdutoPage);
    console.log('🕐 URL inclui /dp/?', url.includes('/dp/'));
    console.log('🕐 Tem data-asin?', !!document.querySelector('[data-asin]'));
    console.log('🕐 Tem .a-price?', !!document.querySelector('.a-price'));
    
    return isProdutoPage;
}

// Executar testes
function executarTestes() {
    console.log('🕐 ===== INICIANDO TESTES CUSTA TEMPO =====');
    
    // Teste 1: Verificar se Chrome APIs estão disponíveis
    console.log('🕐 Chrome disponível?', typeof chrome !== 'undefined');
    console.log('🕐 Chrome storage disponível?', typeof chrome !== 'undefined' && !!chrome.storage);
    console.log('🕐 Chrome runtime disponível?', typeof chrome !== 'undefined' && !!chrome.runtime);
    
    // Teste 2: Verificar página
    verificarPaginaProduto();
    
    // Teste 3: Inserir div de teste
    inserirTesteSimplesAmazon();
    
    // Teste 4: Verificar elementos Amazon
    console.log('🕐 Elementos encontrados na página:');
    const elementos = [
        '.a-price',
        '.a-price .a-offscreen',
        '.a-spacing-top-mini',
        '#dp-container',
        '[data-asin]'
    ];
    
    elementos.forEach(sel => {
        const els = document.querySelectorAll(sel);
        console.log(`🕐 ${sel}: ${els.length} elementos`);
        if (els.length > 0) {
            console.log(`🕐 Primeiro ${sel}:`, els[0]);
        }
    });
    
    console.log('🕐 ===== FIM DOS TESTES =====');
}

// Executar quando a página carregar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', executarTestes);
} else {
    executarTestes();
}

// Executar novamente após 3 segundos (para SPAs)
setTimeout(executarTestes, 3000);

// Observer para mudanças
const observer = new MutationObserver((mutations) => {
    console.log('🕐 Mudanças detectadas na página:', mutations.length);
});

observer.observe(document.body, {
    childList: true,
    subtree: true
});

console.log('🕐 Content script de teste configurado!');
