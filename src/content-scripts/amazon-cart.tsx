import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { CartWidget } from '../components/CartWidget';
import i18n from '../i18n';

function insertWidget() {
  console.log('Tentando inserir widget da extensão...');
  
  // Remover widget existente se houver
  const existingWidget = document.getElementById('custa-tempo-cart-widget');
  if (existingWidget) {
    console.log('Widget existente encontrado, removendo...');
    existingWidget.remove();
  }

  // Encontrar a div com data-name="Subtotals"
  const subtotalDiv = document.querySelector('div[data-name="Subtotals"]');
  
  console.log('Elemento Subtotals encontrado:', subtotalDiv);
  
  if (!subtotalDiv) {
    console.log('Elemento Subtotals não encontrado');
    return;
  }

  // Extrair o preço do subtotal
  let cartPrice = 0;
  const priceElement = subtotalDiv.querySelector('.sc-price');
  if (priceElement) {
    const priceText = priceElement.textContent?.trim() || '';
    console.log('Texto do preço:', priceText);
    const cleanPriceText = priceText.replace(/[^0-9,.]/g, '');
    cartPrice = parseFloat(cleanPriceText.replace(',', '.'));
    
    if (!isNaN(cartPrice) && cartPrice > 0) {
      console.log('Preço do carrinho encontrado:', cartPrice);
    }
  }

  // Criar container para a extensão
  const container = document.createElement('div');
  container.id = 'custa-tempo-cart-widget';
  container.style.cssText = `
    margin: 16px 0;
    width: 100%;
  `;

  // Inserir logo depois da div Subtotals
  subtotalDiv.parentElement?.insertBefore(container, subtotalDiv.nextSibling);
  
  // Renderizar o componente React
  const root = createRoot(container);
  root.render(
    <I18nextProvider i18n={i18n}>
      <CartWidget cartPrice={cartPrice} />
    </I18nextProvider>
  );
  
  console.log('Widget React renderizado com sucesso!');
}

function init() {
  console.log('Iniciando content script do carrinho...');
  
  // Observar mudanças no DOM
  const observer = new MutationObserver(() => {
    if (!document.getElementById('custa-tempo-cart-widget')) {
      insertWidget();
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Tentar inserir imediatamente
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', insertWidget);
  } else {
    setTimeout(insertWidget, 1000); // Dar tempo para a página carregar
  }
}

// Iniciar o script
init();