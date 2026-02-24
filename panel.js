/**
 * Bug Reporter Pro - Panel Script
 * Interface principal do DevTools
 */

(function() {
  'use strict';

  // ========================================
  // ESTADO DA APLICAÇÃO
  // ========================================
  
  const state = {
    apiCalls: [],
    errors: [],
    filters: {
      search: '',
      method: 'all',
      status: 'all'
    },
    charts: {
      response: null,
      status: null
    },
    isDarkTheme: true
  };

  // Exportar apiCalls para o pdf.js
  window.apiData = state.apiCalls;

  // ========================================
  // ELEMENTOS DO DOM
  // ========================================

  const elements = {};

  function initElements() {
    elements.apiList = document.getElementById('apiList');
    elements.slowList = document.getElementById('slowList');
    elements.errorList = document.getElementById('errorList');
    elements.responseChart = document.getElementById('responseChart');
    elements.statusChart = document.getElementById('statusChart');
    
    // Stats
    elements.totalRequests = document.getElementById('totalRequests');
    elements.successRequests = document.getElementById('successRequests');
    elements.errorRequests = document.getElementById('errorRequests');
    elements.avgTime = document.getElementById('avgTime');
    elements.apiCount = document.getElementById('apiCount');
    elements.errorCount = document.getElementById('errorCount');
    elements.lastUpdate = document.getElementById('lastUpdate');
    
    // Filters
    elements.searchInput = document.getElementById('searchInput');
    elements.methodFilter = document.getElementById('methodFilter');
    elements.statusFilter = document.getElementById('statusFilter');
    elements.chartType = document.getElementById('chartType');
    
    // Buttons
    elements.clearBtn = document.getElementById('clearBtn');
    elements.themeToggle = document.getElementById('themeToggle');
    elements.exportPdf = document.getElementById('exportPdf');
    elements.exportJson = document.getElementById('exportJson');
    elements.exportCsv = document.getElementById('exportCsv');
    
    // Modal
    elements.detailModal = document.getElementById('detailModal');
    elements.modalBody = document.getElementById('modalBody');
    elements.closeModal = document.getElementById('closeModal');
  }

  // ========================================
  // INICIALIZAÇÃO
  // ========================================

  document.addEventListener('DOMContentLoaded', () => {
    initElements();
    setupEventListeners();
    setupMessageListener();
    initCharts();
    loadTheme();
    console.log('[Bug Reporter Pro] Panel inicializado');
  });

  // ========================================
  // EVENT LISTENERS
  // ========================================

  function setupEventListeners() {
    // Filters
    elements.searchInput?.addEventListener('input', debounce(handleSearch, 300));
    elements.methodFilter?.addEventListener('change', handleMethodFilter);
    elements.statusFilter?.addEventListener('change', handleStatusFilter);
    elements.chartType?.addEventListener('change', updateResponseChart);

    // Actions
    elements.clearBtn?.addEventListener('click', clearAllData);
    elements.themeToggle?.addEventListener('click', toggleTheme);
    elements.exportPdf?.addEventListener('click', () => exportReport('pdf'));
    elements.exportJson?.addEventListener('click', () => exportReport('json'));
    elements.exportCsv?.addEventListener('click', () => exportReport('csv'));

    // Modal
    elements.closeModal?.addEventListener('click', closeModal);
    elements.detailModal?.addEventListener('click', (e) => {
      if (e.target === elements.detailModal) closeModal();
    });
  }

  function setupMessageListener() {
    chrome.runtime.onMessage.addListener((message) => {
      if (message.type === 'NETWORK_REQUEST') {
        handleNetworkRequest(message.data);
      }
    });
  }

  // ========================================
  // HANDLERS
  // ========================================

  function handleNetworkRequest(data) {
    // Enriquecer dados
    const enrichedData = {
      ...data,
      id: Date.now() + Math.random(),
      timestamp: Date.now(),
      success: data.status >= 200 && data.status < 400,
      isError: data.status >= 400 || data.status === 0
    };

    state.apiCalls.unshift(enrichedData);
    window.apiData = state.apiCalls;

    // Detectar erros
    if (enrichedData.isError) {
      state.errors.push(enrichedData);
      detectSpecificErrors(enrichedData);
    }

    // Atualizar UI
    updateUI();
    updateLastUpdate();
  }

  function detectSpecificErrors(api) {
    // Detectar erro de login
    if (api.url.includes('login') || api.url.includes('auth')) {
      if (api.status === 401 || api.status === 403) {
        console.warn('[Bug Reporter] ⚠️ Erro de autenticação detectado:', api.url);
      }
    }

    // Detectar timeout
    if (api.time > 10000) {
      console.warn('[Bug Reporter] ⚠️ Request muito lento (possível timeout):', api.url);
    }
  }

  function handleSearch(e) {
    state.filters.search = e.target.value.toLowerCase();
    renderApiList();
  }

  function handleMethodFilter(e) {
    state.filters.method = e.target.value;
    renderApiList();
  }

  function handleStatusFilter(e) {
    state.filters.status = e.target.value;
    renderApiList();
  }

  // ========================================
  // RENDERIZAÇÃO
  // ========================================

  function updateUI() {
    updateStats();
    renderApiList();
    renderSlowList();
    renderErrorList();
    updateCharts();
  }

  function updateStats() {
    const total = state.apiCalls.length;
    const success = state.apiCalls.filter(a => a.success).length;
    const errors = state.apiCalls.filter(a => a.isError).length;
    const avgTime = total > 0 
      ? Math.round(state.apiCalls.reduce((sum, a) => sum + (a.time || 0), 0) / total) 
      : 0;

    if (elements.totalRequests) elements.totalRequests.textContent = total;
    if (elements.successRequests) elements.successRequests.textContent = success;
    if (elements.errorRequests) elements.errorRequests.textContent = errors;
    if (elements.avgTime) elements.avgTime.textContent = `${avgTime}ms`;
    if (elements.apiCount) elements.apiCount.textContent = total;
    if (elements.errorCount) elements.errorCount.textContent = errors;
  }

  function renderApiList() {
    if (!elements.apiList) return;

    const filtered = getFilteredApiCalls();

    if (filtered.length === 0) {
      elements.apiList.innerHTML = `
        <div class="empty-state">
          <span>🔄</span>
          <p>${state.apiCalls.length === 0 ? 'Aguardando requisições...' : 'Nenhum resultado encontrado'}</p>
        </div>
      `;
      return;
    }

    elements.apiList.innerHTML = filtered.slice(0, 100).map(api => `
      <div class="api-item ${api.isError ? 'api-error' : 'api-success'}" 
           onclick="window.showApiDetail('${api.id}')">
        <div class="api-item-header">
          <span class="method-badge method-${api.method?.toLowerCase() || 'get'}">${api.method || 'GET'}</span>
          <span class="status-badge status-${getStatusClass(api.status)}">${api.status || 0}</span>
          <span class="time-badge ${api.time > 1000 ? 'time-slow' : ''}">${Math.round(api.time || 0)}ms</span>
        </div>
        <div class="api-item-url" title="${api.url}">${truncateUrl(api.url)}</div>
        <div class="api-item-time">${formatTimestamp(api.timestamp)}</div>
      </div>
    `).join('');
  }

  function renderSlowList() {
    if (!elements.slowList) return;

    const slowest = [...state.apiCalls]
      .sort((a, b) => (b.time || 0) - (a.time || 0))
      .slice(0, 5);

    if (slowest.length === 0) {
      elements.slowList.innerHTML = `
        <div class="empty-state">
          <span>⏱️</span>
          <p>Nenhum dado ainda</p>
        </div>
      `;
      return;
    }

    elements.slowList.innerHTML = slowest.map((api, index) => `
      <div class="slow-item">
        <span class="slow-rank">#${index + 1}</span>
        <div class="slow-info">
          <span class="slow-url" title="${api.url}">${truncateUrl(api.url, 40)}</span>
          <span class="slow-time">${Math.round(api.time || 0)}ms</span>
        </div>
      </div>
    `).join('');
  }

  function renderErrorList() {
    if (!elements.errorList) return;

    const errors = state.apiCalls.filter(a => a.isError).slice(0, 10);

    if (errors.length === 0) {
      elements.errorList.innerHTML = `
        <div class="empty-state">
          <span>✅</span>
          <p>Nenhum erro detectado</p>
        </div>
      `;
      return;
    }

    elements.errorList.innerHTML = errors.map(api => `
      <div class="error-item" onclick="window.showApiDetail('${api.id}')">
        <div class="error-header">
          <span class="status-badge status-${getStatusClass(api.status)}">${api.status}</span>
          <span class="method-badge method-${api.method?.toLowerCase() || 'get'}">${api.method || 'GET'}</span>
        </div>
        <div class="error-url" title="${api.url}">${truncateUrl(api.url, 35)}</div>
      </div>
    `).join('');
  }

  // ========================================
  // CHARTS
  // ========================================

  function initCharts() {
    if (typeof Chart === 'undefined') {
      console.warn('[Bug Reporter] Chart.js não disponível');
      return;
    }

    // Response Time Chart
    if (elements.responseChart) {
      state.charts.response = new Chart(elements.responseChart, {
        type: 'line',
        data: {
          labels: [],
          datasets: [{
            label: 'Tempo de Resposta (ms)',
            data: [],
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            tension: 0.4,
            fill: true
          }]
        },
        options: getChartOptions('Tempo de Resposta')
      });
    }

    // Status Distribution Chart
    if (elements.statusChart) {
      state.charts.status = new Chart(elements.statusChart, {
        type: 'doughnut',
        data: {
          labels: ['2xx Sucesso', '3xx Redirect', '4xx Cliente', '5xx Servidor'],
          datasets: [{
            data: [0, 0, 0, 0],
            backgroundColor: ['#10b981', '#f59e0b', '#f97316', '#ef4444']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: { color: '#9ca3af', font: { size: 11 } }
            }
          }
        }
      });
    }
  }

  function updateCharts() {
    updateResponseChart();
    updateStatusChart();
  }

  function updateResponseChart() {
    if (!state.charts.response) return;

    const chartType = elements.chartType?.value || 'line';
    const last20 = state.apiCalls.slice(0, 20).reverse();

    state.charts.response.config.type = chartType;
    state.charts.response.data.labels = last20.map((_, i) => i + 1);
    state.charts.response.data.datasets[0].data = last20.map(a => a.time || 0);
    state.charts.response.update();
  }

  function updateStatusChart() {
    if (!state.charts.status) return;

    const statusCounts = [
      state.apiCalls.filter(a => a.status >= 200 && a.status < 300).length,
      state.apiCalls.filter(a => a.status >= 300 && a.status < 400).length,
      state.apiCalls.filter(a => a.status >= 400 && a.status < 500).length,
      state.apiCalls.filter(a => a.status >= 500).length
    ];

    state.charts.status.data.datasets[0].data = statusCounts;
    state.charts.status.update();
  }

  function getChartOptions(title) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        title: { display: false }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.1)' },
          ticks: { color: '#9ca3af' }
        },
        y: {
          grid: { color: 'rgba(255,255,255,0.1)' },
          ticks: { color: '#9ca3af' }
        }
      }
    };
  }

  // ========================================
  // MODAL
  // ========================================

  window.showApiDetail = function(id) {
    const api = state.apiCalls.find(a => a.id == id);
    if (!api || !elements.modalBody || !elements.detailModal) return;

    elements.modalBody.innerHTML = `
      <div class="detail-section">
        <h4>📍 Informações Gerais</h4>
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">URL</span>
            <span class="detail-value">${api.url}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Método</span>
            <span class="method-badge method-${api.method?.toLowerCase()}">${api.method}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Status</span>
            <span class="status-badge status-${getStatusClass(api.status)}">${api.status} ${api.statusText || ''}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Tempo</span>
            <span class="detail-value">${Math.round(api.time)}ms</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Tipo</span>
            <span class="detail-value">${api.type || 'fetch'}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Timestamp</span>
            <span class="detail-value">${new Date(api.timestamp).toLocaleString()}</span>
          </div>
        </div>
      </div>
      
      ${api.request ? `
      <div class="detail-section">
        <h4>📤 Request Body</h4>
        <pre class="code-block">${formatJSON(api.request)}</pre>
      </div>
      ` : ''}
      
      ${api.response ? `
      <div class="detail-section">
        <h4>📥 Response Body</h4>
        <pre class="code-block">${formatJSON(api.response)}</pre>
      </div>
      ` : ''}
      
      ${api.error ? `
      <div class="detail-section error-section">
        <h4>❌ Erro</h4>
        <pre class="code-block error">${api.error}</pre>
      </div>
      ` : ''}
    `;

    elements.detailModal.classList.add('show');
  };

  function closeModal() {
    elements.detailModal?.classList.remove('show');
  }

  // ========================================
  // EXPORT
  // ========================================

  function exportReport(format) {
    const data = state.apiCalls;
    
    switch (format) {
      case 'json':
        downloadFile(
          JSON.stringify(data, null, 2),
          `bug-report-${Date.now()}.json`,
          'application/json'
        );
        break;
      
      case 'csv':
        const csv = convertToCSV(data);
        downloadFile(csv, `bug-report-${Date.now()}.csv`, 'text/csv');
        break;
      
      case 'pdf':
        // Usa a função do pdf.js
        if (typeof window.exportPDF === 'function') {
          window.exportPDF({ apiCalls: data });
        }
        break;
    }
  }

  function convertToCSV(data) {
    const headers = ['URL', 'Method', 'Status', 'Time (ms)', 'Type', 'Success', 'Timestamp'];
    const rows = data.map(api => [
      `"${api.url}"`,
      api.method,
      api.status,
      Math.round(api.time || 0),
      api.type || 'fetch',
      api.success,
      new Date(api.timestamp).toISOString()
    ]);
    
    return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  }

  function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ========================================
  // UTILIDADES
  // ========================================

  function getFilteredApiCalls() {
    return state.apiCalls.filter(api => {
      // Search filter
      if (state.filters.search && !api.url.toLowerCase().includes(state.filters.search)) {
        return false;
      }
      
      // Method filter
      if (state.filters.method !== 'all' && api.method !== state.filters.method) {
        return false;
      }
      
      // Status filter
      if (state.filters.status !== 'all') {
        const status = api.status;
        switch (state.filters.status) {
          case 'success': return status >= 200 && status < 300;
          case 'redirect': return status >= 300 && status < 400;
          case 'client-error': return status >= 400 && status < 500;
          case 'server-error': return status >= 500;
        }
      }
      
      return true;
    });
  }

  function getStatusClass(status) {
    if (status >= 500) return 'error';
    if (status >= 400) return 'warning';
    if (status >= 300) return 'redirect';
    if (status >= 200) return 'success';
    return 'unknown';
  }

  function truncateUrl(url, maxLength = 50) {
    if (!url) return '';
    if (url.length <= maxLength) return url;
    return url.substring(0, maxLength) + '...';
  }

  function formatTimestamp(timestamp) {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  }

  function formatJSON(obj) {
    try {
      return JSON.stringify(obj, null, 2);
    } catch {
      return String(obj);
    }
  }

  function updateLastUpdate() {
    if (elements.lastUpdate) {
      elements.lastUpdate.textContent = `Última atualização: ${new Date().toLocaleTimeString()}`;
    }
  }

  function debounce(func, wait) {
    let timeout;
    return function(...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  // ========================================
  // TEMA
  // ========================================

  function toggleTheme() {
    state.isDarkTheme = !state.isDarkTheme;
    applyTheme();
    localStorage.setItem('bugReporterTheme', state.isDarkTheme ? 'dark' : 'light');
  }

  function loadTheme() {
    const saved = localStorage.getItem('bugReporterTheme');
    state.isDarkTheme = saved !== 'light';
    applyTheme();
  }

  function applyTheme() {
    document.body.classList.toggle('light-theme', !state.isDarkTheme);
    if (elements.themeToggle) {
      elements.themeToggle.textContent = state.isDarkTheme ? '☀️' : '🌙';
    }
  }

  // ========================================
  // LIMPAR DADOS
  // ========================================

  function clearAllData() {
    state.apiCalls = [];
    state.errors = [];
    window.apiData = [];
    updateUI();
    console.log('[Bug Reporter] Dados limpos');
  }

})();