/**
 * Bug Reporter Pro - Content Script
 * Captura erros JS, console, chamadas de API e métricas de performance
 */

(function() {
  'use strict';

  // Previne múltiplas inicializações
  if (window.__bugReporterInitialized) return;
  window.__bugReporterInitialized = true;

  // Estado global do Bug Reporter
  window.__bugReporter = {
    jsErrors: [],
    consoleErrors: [],
    consoleLogs: [],
    consoleWarnings: [],
    apiCalls: [],
    performance: {},
    timestamp: Date.now(),
    url: window.location.href
  };

  // ========================================
  // CAPTURA DE ERROS JAVASCRIPT
  // ========================================
  
  window.addEventListener("error", (e) => {
    const error = {
      type: 'error',
      message: e.message || 'Erro desconhecido',
      file: e.filename || 'unknown',
      line: e.lineno || 0,
      column: e.colno || 0,
      stack: e.error?.stack || '',
      timestamp: Date.now()
    };
    window.__bugReporter.jsErrors.push(error);
    console.debug('[Bug Reporter] Erro JS capturado:', error.message);
  });

  // Captura de erros não tratados em Promises
  window.addEventListener("unhandledrejection", (e) => {
    const error = {
      type: 'unhandledrejection',
      message: e.reason?.message || String(e.reason) || 'Promise rejeitada',
      stack: e.reason?.stack || '',
      timestamp: Date.now()
    };
    window.__bugReporter.jsErrors.push(error);
    console.debug('[Bug Reporter] Promise não tratada capturada:', error.message);
  });

  // ========================================
  // INTERCEPTAÇÃO DO CONSOLE
  // ========================================

  const originalConsole = {
    error: console.error,
    warn: console.warn,
    log: console.log
  };

  console.error = function(...args) {
    window.__bugReporter.consoleErrors.push({
      args: args.map(arg => {
        try {
          return typeof arg === 'object' ? JSON.stringify(arg) : String(arg);
        } catch {
          return String(arg);
        }
      }),
      timestamp: Date.now()
    });
    originalConsole.error.apply(console, args);
  };

  console.warn = function(...args) {
    window.__bugReporter.consoleWarnings.push({
      args: args.map(arg => {
        try {
          return typeof arg === 'object' ? JSON.stringify(arg) : String(arg);
        } catch {
          return String(arg);
        }
      }),
      timestamp: Date.now()
    });
    originalConsole.warn.apply(console, args);
  };

  // ========================================
  // INTERCEPTAÇÃO DO FETCH
  // ========================================

  const originalFetch = window.fetch;
  window.fetch = async function(...args) {
    const startTime = performance.now();
    const url = typeof args[0] === 'string' ? args[0] : args[0]?.url || '';
    const method = args[1]?.method || 'GET';
    const requestBody = args[1]?.body || null;

    try {
      const response = await originalFetch.apply(this, args);
      const endTime = performance.now();
      
      // Clone para poder ler o body
      const clonedResponse = response.clone();
      let responseBody = null;
      
      try {
        const contentType = response.headers.get('content-type');
        if (contentType?.includes('application/json')) {
          responseBody = await clonedResponse.json();
        }
      } catch {
        // Ignora erros ao ler o body
      }

      const apiCall = {
        url,
        method: method.toUpperCase(),
        status: response.status,
        statusText: response.statusText,
        time: Math.round(endTime - startTime),
        timestamp: Date.now(),
        request: requestBody ? tryParseJSON(requestBody) : null,
        response: responseBody,
        type: 'fetch',
        success: response.ok
      };

      window.__bugReporter.apiCalls.push(apiCall);
      return response;
    } catch (error) {
      const endTime = performance.now();
      
      window.__bugReporter.apiCalls.push({
        url,
        method: method.toUpperCase(),
        status: 0,
        statusText: 'Network Error',
        time: Math.round(endTime - startTime),
        timestamp: Date.now(),
        error: error.message,
        type: 'fetch',
        success: false
      });

      throw error;
    }
  };

  // ========================================
  // INTERCEPTAÇÃO DO XMLHTTPREQUEST
  // ========================================

  const originalXHR = window.XMLHttpRequest;
  window.XMLHttpRequest = function() {
    const xhr = new originalXHR();
    const xhrData = { method: 'GET', url: '' };

    const originalOpen = xhr.open;
    xhr.open = function(method, url, ...rest) {
      xhrData.method = method;
      xhrData.url = url;
      xhrData.startTime = performance.now();
      return originalOpen.apply(this, [method, url, ...rest]);
    };

    const originalSend = xhr.send;
    xhr.send = function(body) {
      xhrData.requestBody = body;

      xhr.addEventListener('loadend', function() {
        const endTime = performance.now();
        let responseBody = null;

        try {
          if (xhr.responseType === '' || xhr.responseType === 'text') {
            responseBody = tryParseJSON(xhr.responseText);
          } else if (xhr.responseType === 'json') {
            responseBody = xhr.response;
          }
        } catch {
          // Ignora erros ao ler resposta
        }

        const apiCall = {
          url: xhrData.url,
          method: xhrData.method.toUpperCase(),
          status: xhr.status,
          statusText: xhr.statusText,
          time: Math.round(endTime - xhrData.startTime),
          timestamp: Date.now(),
          request: xhrData.requestBody ? tryParseJSON(xhrData.requestBody) : null,
          response: responseBody,
          type: 'xhr',
          success: xhr.status >= 200 && xhr.status < 400
        };

        window.__bugReporter.apiCalls.push(apiCall);
      });

      return originalSend.apply(this, [body]);
    };

    return xhr;
  };

  // ========================================
  // INTERCEPTAÇÃO DO AXIOS (SE DISPONÍVEL)
  // ========================================

  function setupAxiosInterceptor() {
    if (window.axios) {
      window.axios.interceptors.request.use(
        (config) => {
          config._startTime = performance.now();
          return config;
        },
        (error) => Promise.reject(error)
      );

      window.axios.interceptors.response.use(
        (response) => {
          const endTime = performance.now();
          window.__bugReporter.apiCalls.push({
            url: response.config.url,
            method: (response.config.method || 'GET').toUpperCase(),
            status: response.status,
            statusText: response.statusText,
            time: Math.round(endTime - (response.config._startTime || endTime)),
            timestamp: Date.now(),
            request: response.config.data ? tryParseJSON(response.config.data) : null,
            response: response.data,
            type: 'axios',
            success: true
          });
          return response;
        },
        (error) => {
          const endTime = performance.now();
          window.__bugReporter.apiCalls.push({
            url: error.config?.url || 'unknown',
            method: (error.config?.method || 'GET').toUpperCase(),
            status: error.response?.status || 0,
            statusText: error.response?.statusText || 'Error',
            time: Math.round(endTime - (error.config?._startTime || endTime)),
            timestamp: Date.now(),
            request: error.config?.data ? tryParseJSON(error.config.data) : null,
            response: error.response?.data,
            error: error.message,
            type: 'axios',
            success: false
          });
          return Promise.reject(error);
        }
      );
    }
  }

  // Tenta configurar Axios imediatamente e após carregamento
  setupAxiosInterceptor();
  window.addEventListener('load', setupAxiosInterceptor);

  // ========================================
  // MÉTRICAS DE PERFORMANCE
  // ========================================

  window.addEventListener("load", () => {
    setTimeout(() => {
      const navigation = performance.getEntriesByType('navigation')[0];
      const paint = performance.getEntriesByType('paint');
      
      window.__bugReporter.performance = {
        // Tempos de navegação
        loadTime: Math.round(navigation?.loadEventEnd || 0),
        domReady: Math.round(navigation?.domContentLoadedEventEnd || 0),
        domInteractive: Math.round(navigation?.domInteractive || 0),
        
        // First Paint e First Contentful Paint
        firstPaint: Math.round(paint.find(p => p.name === 'first-paint')?.startTime || 0),
        firstContentfulPaint: Math.round(paint.find(p => p.name === 'first-contentful-paint')?.startTime || 0),
        
        // Métricas de transferência
        transferSize: navigation?.transferSize || 0,
        encodedBodySize: navigation?.encodedBodySize || 0,
        decodedBodySize: navigation?.decodedBodySize || 0,
        
        // Contadores de recursos
        resourceCount: performance.getEntriesByType('resource').length,
        
        // Timestamp
        timestamp: Date.now()
      };

      console.debug('[Bug Reporter] Métricas de performance coletadas');
    }, 100);
  });

  // ========================================
  // FUNÇÕES UTILITÁRIAS
  // ========================================

  function tryParseJSON(str) {
    if (!str) return null;
    if (typeof str === 'object') return str;
    try {
      return JSON.parse(str);
    } catch {
      return str;
    }
  }

  console.debug('[Bug Reporter Pro] Inicializado com sucesso');
})();