/**
 * Bug Reporter Pro - DevTools Script
 * Configura o painel no DevTools e monitora requisições de rede
 */

(function() {
  'use strict';

  // Cria o painel no DevTools
  chrome.devtools.panels.create(
    "Bug Reporter",  // Título do painel
    "",              // Ícone (opcional)
    "panel.html",    // Página HTML do painel
    function(panel) {
      console.log('[Bug Reporter Pro] Painel criado com sucesso');

      // Evento quando o painel é mostrado
      panel.onShown.addListener(function(panelWindow) {
        console.log('[Bug Reporter Pro] Painel exibido');
      });

      // Evento quando o painel é escondido  
      panel.onHidden.addListener(function() {
        console.log('[Bug Reporter Pro] Painel escondido');
      });
    }
  );

  // Monitora todas as requisições de rede
  chrome.devtools.network.onRequestFinished.addListener(function(request) {
    try {
      // Extrai informações da requisição
      const requestData = {
        // Informações básicas
        url: request.request.url || '',
        method: request.request.method || 'GET',
        status: request.response.status || 0,
        statusText: request.response.statusText || '',
        
        // Timing
        time: request.time ? Math.round(request.time * 1000) : 0,
        startedDateTime: request.startedDateTime,
        
        // Headers
        requestHeaders: request.request.headers || [],
        responseHeaders: request.response.headers || [],
        
        // Tamanhos
        requestSize: request.request.bodySize || 0,
        responseSize: request.response.bodySize || 0,
        transferSize: request.response._transferSize || 0,
        
        // Tipo de conteúdo
        contentType: getContentType(request.response.headers),
        mimeType: request.response.content?.mimeType || '',
        
        // Metadados
        serverIPAddress: request.serverIPAddress || '',
        connection: request.connection || '',
        
        // Timestamp
        timestamp: Date.now()
      };

      // Filtra requisições de recursos estáticos (opcional)
      if (shouldTrackRequest(requestData)) {
        // Envia para o painel
        chrome.runtime.sendMessage({
          type: 'NETWORK_REQUEST',
          data: requestData
        });
      }

    } catch (error) {
      console.error('[Bug Reporter Pro] Erro ao processar requisição:', error);
    }
  });

  /**
   * Extrai o Content-Type dos headers
   */
  function getContentType(headers) {
    if (!headers) return '';
    const contentTypeHeader = headers.find(h => 
      h.name.toLowerCase() === 'content-type'
    );
    return contentTypeHeader?.value || '';
  }

  /**
   * Determina se a requisição deve ser rastreada
   * Filtra recursos estáticos como imagens, fontes, etc.
   */
  function shouldTrackRequest(request) {
    const url = request.url.toLowerCase();
    const contentType = request.contentType.toLowerCase();
    
    // Ignora extensões de arquivos estáticos
    const staticExtensions = [
      '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.ico',
      '.woff', '.woff2', '.ttf', '.eot',
      '.css', '.map'
    ];
    
    if (staticExtensions.some(ext => url.endsWith(ext))) {
      return false;
    }
    
    // Ignora tipos de conteúdo de mídia
    const ignoredContentTypes = [
      'image/', 'font/', 'audio/', 'video/'
    ];
    
    if (ignoredContentTypes.some(type => contentType.startsWith(type))) {
      return false;
    }
    
    // Ignora requisições internas do Chrome
    if (url.startsWith('chrome://') || url.startsWith('chrome-extension://')) {
      return false;
    }
    
    return true;
  }

  console.log('[Bug Reporter Pro] DevTools inicializado');

})();