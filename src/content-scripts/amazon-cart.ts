import { createRoot } from 'react-dom/client';
import { CartWidget } from '../components/CartWidget';
import '../index.css';

function insertWidget() {
  console.log('Tentando inserir widget da extensão...');
  
  // Remover widget existente se houver
  const existingWidget = document.getElementById('custa-tempo-cart-widget');
  if (existingWidget) {
    console.log('Widget existente encontrado, removendo...');
    existingWidget.remove();
  }

  // Encontrar a div sc-buy-box-inner-box
  const buyBoxInnerDiv = document.querySelector('.sc-buy-box-inner-box');
  
  console.log('Elemento buy-box-inner encontrado:', buyBoxInnerDiv);
  
  if (!buyBoxInnerDiv) {
    console.log('Elemento buy-box-inner não encontrado');
    return;
  }

  // Extrair o preço do subtotal
  let cartPrice = 0;
  const priceElement = document.querySelector('.sc-price');
  if (priceElement) {
    const priceText = priceElement.textContent?.trim() || '';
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

  // Inserir depois da div buy-box-inner
  buyBoxInnerDiv.parentElement?.insertBefore(container, buyBoxInnerDiv.nextSibling);
  
  // Renderizar o componente React
  const root = createRoot(container);
  root.render(<CartWidget cartPrice={cartPrice} />);
  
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