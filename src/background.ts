chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
      id: "convertPrice",
      title: "Converter Preço",
      contexts: ["selection"]
    });
  });
  
  chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "convertPrice" && info.selectionText && tab?.id) {
      if (!/^\d+(\.\d+)?$/.test(info.selectionText)) {
        alert("Selecione um número válido!");
        return;
      }
  
      // Salvar o preço selecionado no storage
      chrome.storage.local.set({ selectedPrice: info.selectionText });
      chrome.action.openPopup();

    }
  });

// Escutar mensagens dos content scripts
chrome.runtime.onMessage.addListener((message) => {
  console.log('Message received in background:', message);
  
  if (message.action === 'openExtension') {
    // Abrir a extensão como popup
    chrome.action.openPopup().catch(() => {
      // Se não conseguir abrir o popup, tentar abrir uma nova aba
      chrome.tabs.create({
        url: chrome.runtime.getURL('index.html')
      });
    });
  }
});

// Garantir que o script seja persistente
chrome.runtime.onStartup.addListener(() => {
  console.log('Extension startup');
});
  