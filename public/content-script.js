// Content script para Amazon - Custa Tempo Extension
(function() {
    'use strict';

    // Prevenir execução múltipla
    if (window.custaTempoLoaded) {
        console.log('🕐 Custa Tempo já carregado, ignorando...');
        return;
    }
    window.custaTempoLoaded = true;

    let isProcessed = false;
    let currentLanguage = 'pt';
    let hourlyWage = 0;

    console.log('🕐 Custa Tempo: Content script iniciado');

    // Traduções
    const translations = {
        pt: {
            title: 'Você precisa trabalhar',
            subtitle: 'para comprar este produto',
            hours: 'horas',
            minutes: 'minutos',
            days: 'dias',
            clickToCalculate: 'Clique para configurar seu ganho por hora'
        },
        en: {
            title: 'You need to work',
            subtitle: 'to buy this product',
            hours: 'hours',
            minutes: 'minutes', 
            days: 'days',
            clickToCalculate: 'Click to set up your hourly wage'
        }
    };

    // Função para obter configurações salvas
    function getStoredSettings() {
        return new Promise((resolve) => {
            if (typeof chrome !== "undefined" && chrome.storage) {
                chrome.storage.local.get(['language', 'hourlyWage'], (data) => {
                    currentLanguage = data.language || 'pt';
                    hourlyWage = data.hourlyWage || 0;
                    console.log('🕐 Configurações carregadas:', { currentLanguage, hourlyWage });
                    resolve();
                });
            } else {
                console.log('🕐 Chrome storage não disponível');
                resolve();
            }
        });
    }

    // Função para detectar o idioma baseado no domínio
    function detectLanguageFromDomain() {
        const hostname = window.location.hostname;
        if (hostname.includes('.es') || hostname.includes('.fr') || hostname.includes('.de') || 
            hostname.includes('.it') || hostname.includes('.co.uk') || hostname.includes('.ca')) {
            return 'en';
        }
        return 'pt';
    }

    // Função para extrair o preço da página
    function extractPrice() {
        console.log('🕐 Tentando extrair preço...');
        
        const priceSelectors = [
            '.a-price .a-offscreen',
            '.a-price-whole',
            '.a-price .a-price-whole',
            '.a-section .a-price .a-offscreen',
            '#priceblock_dealprice',
            '#priceblock_ourprice',
            '.a-price.a-text-normal .a-offscreen',
            '[data-a-size="xl"] .a-offscreen',
            '.a-price.a-text-price.a-size-medium.a-color-base .a-offscreen',
            '.a-price-current .a-offscreen'
        ];

        for (const selector of priceSelectors) {
            const priceElement = document.querySelector(selector);
            if (priceElement) {
                let priceText = priceElement.textContent || priceElement.innerText;
                console.log('🕐 Preço encontrado:', priceText);
                
                // Remove caracteres não numéricos exceto vírgula e ponto
                priceText = priceText.replace(/[^\d.,]/g, '');
                console.log('🕐 Preço limpo:', priceText);
                
                // Converte para formato numérico
                if (priceText.includes(',') && priceText.includes('.')) {
                    priceText = priceText.replace(/\./g, '').replace(',', '.');
                } else if (priceText.includes(',')) {
                    const parts = priceText.split(',');
                    if (parts[1] && parts[1].length === 2) {
                        priceText = priceText.replace(',', '.');
                    }
                }
                
                const price = parseFloat(priceText);
                if (!isNaN(price) && price > 0) {
                    console.log('🕐 Preço válido:', price);
                    return price;
                }
            }
        }
        
        console.log('🕐 Nenhum preço encontrado');
        return null;
    }

    // Função para formatar o tempo exatamente como na extensão
function formatTime(totalMinutes, language = 'pt') {
  if (totalMinutes <= 0) return { text: '0 min', breakdown: null };
  
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = Math.floor(totalMinutes % 60);
  const seconds = Math.floor((totalMinutes % 1) * 60);
  
  const labels = {
    pt: { days: 'dia', hours: 'hrs', minutes: 'min', seconds: 'seg' },
    en: { days: 'day', hours: 'hrs', minutes: 'min', seconds: 'sec' }
  };
  
  const l = labels[language];
  
  // Formato condensado para o título
  let parts = [];
  if (days > 0) parts.push(`${days}${l.days}`);
  if (hours > 0) parts.push(`${hours}${l.hours}`);
  if (minutes > 0) parts.push(`${minutes}${l.minutes}`);
  if (parts.length === 0) parts.push(`<1${l.minutes}`);
  
  const text = parts.join(' ');
  
  // Breakdown detalhado para exibição
  const breakdown = { days, hours, minutes, seconds };
  
  return { text, breakdown };
}

function createWidget(price, language = 'pt', currency = 'BRL', hourlyWage = 0) {
  const translations = {
    pt: {
      title: '⌛ Você precisa trabalhar',
      subtitle: 'para comprar este produto',
      noWage: 'Clique para configurar ganho/hora',
      days: 'Dias',
      hours: 'Horas', 
      minutes: 'Minutos',
      seconds: 'Segundos'
    },
    en: {
      title: '⌛ You need to work',
      subtitle: 'to buy this product',
      noWage: 'Click to set hourly wage',
      days: 'Days',
      hours: 'Hours',
      minutes: 'Minutes', 
      seconds: 'Seconds'
    }
  };
  
  const t = translations[language];
  const totalMinutes = hourlyWage > 0 && price > 0 ? (price / hourlyWage) * 60 : 0;
  const timeData = formatTime(totalMinutes, language);
  
  const widget = document.createElement('div');
  widget.className = `custa-tempo-widget ${hourlyWage <= 0 ? 'no-wage' : ''}`;
  widget.id = 'custa-tempo-widget-unique';
  widget.setAttribute('data-custa-tempo', 'true');
  
  let timeDisplay = '';
  
  if (hourlyWage > 0 && price > 0 && timeData.breakdown) {
    const { days, hours, minutes, seconds } = timeData.breakdown;
    timeDisplay = `
      <div class="custa-tempo-time">${t.title}</div>
      <div class="custa-tempo-time-breakdown">
        <div class="custa-tempo-time-unit">
          <div class="custa-tempo-time-number">${days}</div>
          <div class="custa-tempo-time-label">${t.days}</div>
        </div>
        <div class="custa-tempo-divider"></div>
        <div class="custa-tempo-time-unit">
          <div class="custa-tempo-time-number">${hours}</div>
          <div class="custa-tempo-time-label">${t.hours}</div>
        </div>
        <div class="custa-tempo-divider"></div>
        <div class="custa-tempo-time-unit">
          <div class="custa-tempo-time-number">${minutes}</div>
          <div class="custa-tempo-time-label">${t.minutes}</div>
        </div>
        <div class="custa-tempo-divider"></div>
        <div class="custa-tempo-time-unit">
          <div class="custa-tempo-time-number">${seconds}</div>
          <div class="custa-tempo-time-label">${t.seconds}</div>
        </div>
      </div>
      <div class="custa-tempo-subtitle">${t.subtitle}</div>
    `;
  } else {
    timeDisplay = `
      <div class="custa-tempo-time">${t.noWage}</div>
      <div class="custa-tempo-click-hint">Clique aqui para abrir a extensão</div>
    `;
  }
  
  widget.innerHTML = timeDisplay;
  
  // Adicionar evento de clique para abrir a extensão
  widget.addEventListener('click', () => {
    // Enviar mensagem para o background script abrir a extensão
    chrome.runtime.sendMessage({ action: 'openExtension' });
  });
  
  return widget;
}

    // Função para encontrar onde inserir o widget
    function findInsertionPoint() {
        console.log('🕐 Procurando ponto de inserção...');
        
        // Remover widgets existentes primeiro
        const existingWidget = document.getElementById('custa-tempo-widget-unique');
        if (existingWidget) {
            existingWidget.remove();
            console.log('🕐 Widget existente removido');
        }
        
        // Pontos de inserção seguros que não quebram o layout
        const selectors = [
            // Após a seção de preço principal
            '.a-section.a-spacing-micro',
            // Após informações de taxas
            '#taxInclusiveMessage',
            // Antes do bloco de entrega
            '#deliveryBlockContainer',
            // Fallback: qualquer seção de preço
            '.a-price'
        ];

        for (const selector of selectors) {
            const elements = document.querySelectorAll(selector);
            for (const element of elements) {
                // Verificar se há preço próximo e se não vai quebrar layout
                const priceNearby = element.querySelector('.a-price') || 
                                  element.closest('.a-section')?.querySelector('.a-price') ||
                                  document.querySelector('.a-price');
                
                if (priceNearby && element.parentNode) {
                    // Verificar se não está dentro de elementos sensíveis
                    const sensitiveParents = element.closest('.a-button, .a-dropdown, .a-popover, .a-modal');
                    if (!sensitiveParents) {
                        console.log('🕐 Ponto de inserção seguro encontrado:', selector);
                        return element;
                    }
                }
            }
        }
        
        // Último fallback: criar um container após o primeiro preço encontrado
        const firstPrice = document.querySelector('.a-price');
        if (firstPrice) {
            const container = firstPrice.closest('.a-section');
            if (container && container.parentNode) {
                console.log('🕐 Usando container de preço como fallback');
                return container;
            }
        }
        
        return null;
    }

    // Função principal para inserir o widget
    async function insertWidget() {
        if (isProcessed) {
            console.log('🕐 Widget já processado');
            return;
        }

        // Verificar se já existe widget na página
        const existingWidget = document.getElementById('custa-tempo-widget-unique');
        if (existingWidget) {
            console.log('🕐 Widget já existe na página');
            return;
        }

        console.log('🕐 Iniciando inserção do widget...');

        await getStoredSettings();
        
        if (!currentLanguage) {
            currentLanguage = detectLanguageFromDomain();
        }

        const price = extractPrice();
        if (!price) {
            console.log('🕐 Preço não encontrado');
            return;
        }

        const insertionPoint = findInsertionPoint();
        if (!insertionPoint) {
            console.log('🕐 Ponto de inserção não encontrado');
            return;
        }

        const widget = createWidget(price, currentLanguage, 'BRL', hourlyWage);
        widget.id = 'custa-tempo-widget-unique';
        
        // Inserir de forma mais segura para não quebrar o layout
        const safeContainer = document.createElement('div');
        safeContainer.style.cssText = 'width: 100%; clear: both; margin: 8px 0; display: block;';
        safeContainer.appendChild(widget);
        
        insertionPoint.parentNode.insertBefore(safeContainer, insertionPoint.nextSibling);
        
        isProcessed = true;
        console.log('🕐 Widget inserido com sucesso!', { price, hourlyWage, totalMinutes: (price / hourlyWage) * 60 });
    }

    // Verificar se é uma página de produto
    function isProductPage() {
        return window.location.href.includes('/dp/') || 
               document.querySelector('[data-asin]') ||
               document.querySelector('.a-price');
    }

    // Inicializar apenas uma vez
    function init() {
        if (!isProductPage()) {
            console.log('🕐 Não é uma página de produto');
            return;
        }

        console.log('🕐 Página de produto detectada');
        
        // Tentar inserir após um delay para carregar a página
        setTimeout(insertWidget, 2000);
        
        // Observer para mudanças na página (apenas se não houver widget)
        const observer = new MutationObserver(() => {
            const existingWidget = document.getElementById('custa-tempo-widget-unique');
            if (!existingWidget && !isProcessed) {
                setTimeout(insertWidget, 1000);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    // Executar apenas quando necessário
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    console.log('🕐 Custa Tempo content script configurado');

})();
