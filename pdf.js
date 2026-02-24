/**
 * Bug Reporter Pro - Export Module
 * Funções de exportação de relatórios
 */

(function() {
  'use strict';

  /**
   * Exporta relatório em formato PDF (usando texto formatado)
   */
  window.exportPDF = function(data) {
    const { apiCalls = [] } = data;
    
    if (apiCalls.length === 0) {
      alert('Nenhuma requisição para exportar.');
      return;
    }

    const report = generateReport(apiCalls);
    downloadFile(report, `bug-report-${formatDate(Date.now())}.txt`, 'text/plain');
  };

  /**
   * Gera o conteúdo do relatório
   */
  function generateReport(apiCalls) {
    const lines = [];
    const divider = '═'.repeat(70);
    const thinDivider = '─'.repeat(70);
    
    // Header
    lines.push(divider);
    lines.push(centerText('BUG REPORTER PRO', 70));
    lines.push(centerText('Relatório de Monitoramento de APIs', 70));
    lines.push(divider);
    lines.push('');
    
    // Resumo
    lines.push('📊 RESUMO');
    lines.push(thinDivider);
    
    const stats = calculateStats(apiCalls);
    lines.push(`  Total de Requisições: ${stats.total}`);
    lines.push(`  Requisições com Sucesso: ${stats.success} (${stats.successRate}%)`);
    lines.push(`  Requisições com Erro: ${stats.errors} (${stats.errorRate}%)`);
    lines.push(`  Tempo Médio de Resposta: ${stats.avgTime}ms`);
    lines.push(`  Tempo Máximo: ${stats.maxTime}ms`);
    lines.push(`  Tempo Mínimo: ${stats.minTime}ms`);
    lines.push(`  Data/Hora do Relatório: ${new Date().toLocaleString('pt-BR')}`);
    lines.push('');
    
    // Distribuição por Método
    lines.push('📈 DISTRIBUIÇÃO POR MÉTODO HTTP');
    lines.push(thinDivider);
    const methodStats = getMethodDistribution(apiCalls);
    Object.entries(methodStats).forEach(([method, count]) => {
      const percentage = ((count / apiCalls.length) * 100).toFixed(1);
      lines.push(`  ${method.padEnd(8)} ${count.toString().padStart(5)} requisições (${percentage}%)`);
    });
    lines.push('');
    
    // Distribuição por Status
    lines.push('📋 DISTRIBUIÇÃO POR STATUS');
    lines.push(thinDivider);
    const statusStats = getStatusDistribution(apiCalls);
    Object.entries(statusStats).forEach(([range, count]) => {
      const percentage = ((count / apiCalls.length) * 100).toFixed(1);
      lines.push(`  ${range.padEnd(20)} ${count.toString().padStart(5)} requisições (${percentage}%)`);
    });
    lines.push('');
    
    // Top 5 Endpoints mais lentos
    lines.push('🐢 TOP 5 ENDPOINTS MAIS LENTOS');
    lines.push(thinDivider);
    const slowest = [...apiCalls].sort((a, b) => (b.time || 0) - (a.time || 0)).slice(0, 5);
    slowest.forEach((api, index) => {
      lines.push(`  #${index + 1} [${Math.round(api.time || 0)}ms]`);
      lines.push(`     ${api.method} ${truncateString(api.url, 60)}`);
    });
    lines.push('');
    
    // Erros detectados
    const errors = apiCalls.filter(a => a.status >= 400 || a.status === 0);
    if (errors.length > 0) {
      lines.push('🚨 ERROS DETECTADOS');
      lines.push(thinDivider);
      errors.forEach((api, index) => {
        lines.push(`  [${api.status}] ${api.method} ${truncateString(api.url, 50)}`);
        if (api.statusText) {
          lines.push(`         Status: ${api.statusText}`);
        }
        if (api.error) {
          lines.push(`         Erro: ${api.error}`);
        }
      });
      lines.push('');
    }
    
    // Detalhes de todas as requisições
    lines.push('📡 DETALHES DAS REQUISIÇÕES');
    lines.push(divider);
    
    apiCalls.forEach((api, index) => {
      const isError = api.status >= 400 || api.status === 0;
      const statusIcon = isError ? '❌' : '✅';
      
      lines.push('');
      lines.push(`${statusIcon} REQUISIÇÃO #${index + 1}`);
      lines.push(thinDivider);
      lines.push(`  URL:       ${api.url}`);
      lines.push(`  Método:    ${api.method || 'GET'}`);
      lines.push(`  Status:    ${api.status} ${api.statusText || ''}`);
      lines.push(`  Tempo:     ${Math.round(api.time || 0)}ms`);
      lines.push(`  Tipo:      ${api.type || 'fetch'}`);
      lines.push(`  Timestamp: ${api.timestamp ? new Date(api.timestamp).toLocaleString('pt-BR') : 'N/A'}`);
      
      if (api.request) {
        lines.push('');
        lines.push('  📤 REQUEST BODY:');
        lines.push(indentJSON(api.request, 4));
      }
      
      if (api.response) {
        lines.push('');
        lines.push('  📥 RESPONSE BODY:');
        lines.push(indentJSON(api.response, 4));
      }
      
      if (api.error) {
        lines.push('');
        lines.push('  ⚠️ ERRO:');
        lines.push(`    ${api.error}`);
      }
    });
    
    // Footer
    lines.push('');
    lines.push(divider);
    lines.push(centerText('Fim do Relatório', 70));
    lines.push(centerText(`Gerado por Bug Reporter Pro v2.0`, 70));
    lines.push(divider);
    
    return lines.join('\n');
  }

  /**
   * Calcula estatísticas das requisições
   */
  function calculateStats(apiCalls) {
    const total = apiCalls.length;
    const success = apiCalls.filter(a => a.status >= 200 && a.status < 400).length;
    const errors = apiCalls.filter(a => a.status >= 400 || a.status === 0).length;
    const times = apiCalls.map(a => a.time || 0);
    
    return {
      total,
      success,
      errors,
      successRate: total > 0 ? ((success / total) * 100).toFixed(1) : 0,
      errorRate: total > 0 ? ((errors / total) * 100).toFixed(1) : 0,
      avgTime: total > 0 ? Math.round(times.reduce((a, b) => a + b, 0) / total) : 0,
      maxTime: Math.max(...times, 0),
      minTime: Math.min(...times.filter(t => t > 0), 0)
    };
  }

  /**
   * Obtém distribuição por método HTTP
   */
  function getMethodDistribution(apiCalls) {
    return apiCalls.reduce((acc, api) => {
      const method = api.method || 'GET';
      acc[method] = (acc[method] || 0) + 1;
      return acc;
    }, {});
  }

  /**
   * Obtém distribuição por código de status
   */
  function getStatusDistribution(apiCalls) {
    const ranges = {
      '2xx (Sucesso)': 0,
      '3xx (Redirecionamento)': 0,
      '4xx (Erro do Cliente)': 0,
      '5xx (Erro do Servidor)': 0,
      'Erro de Rede': 0
    };
    
    apiCalls.forEach(api => {
      const status = api.status;
      if (status === 0) ranges['Erro de Rede']++;
      else if (status >= 200 && status < 300) ranges['2xx (Sucesso)']++;
      else if (status >= 300 && status < 400) ranges['3xx (Redirecionamento)']++;
      else if (status >= 400 && status < 500) ranges['4xx (Erro do Cliente)']++;
      else if (status >= 500) ranges['5xx (Erro do Servidor)']++;
    });
    
    return ranges;
  }

  /**
   * Utilitários
   */
  function centerText(text, width) {
    const padding = Math.max(0, Math.floor((width - text.length) / 2));
    return ' '.repeat(padding) + text;
  }

  function truncateString(str, maxLength) {
    if (!str) return '';
    return str.length > maxLength ? str.substring(0, maxLength) + '...' : str;
  }

  function indentJSON(obj, spaces = 2) {
    try {
      const json = typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2);
      return json.split('\n').map(line => ' '.repeat(spaces) + line).join('\n');
    } catch {
      return ' '.repeat(spaces) + String(obj);
    }
  }

  function formatDate(timestamp) {
    const date = new Date(timestamp);
    return date.toISOString().split('T')[0].replace(/-/g, '');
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

})();