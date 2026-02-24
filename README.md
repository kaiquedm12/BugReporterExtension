# 🐛 Bug Reporter Pro

<div align="center">

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![Chrome](https://img.shields.io/badge/Chrome-Extension-green.svg)
![Manifest](https://img.shields.io/badge/Manifest-v3-orange.svg)
![License](https://img.shields.io/badge/license-MIT-purple.svg)

**Uma extensão profissional do Chrome DevTools para monitoramento de APIs, detecção de erros e análise de performance em tempo real.**

</div>

---

## 📋 Índice

- [Visão Geral](#-visão-geral)
- [Funcionalidades](#-funcionalidades)
- [Instalação](#-instalação)
- [Como Usar](#-como-usar)
- [Interface](#-interface)
- [Exportação de Relatórios](#-exportação-de-relatórios)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Arquitetura](#-arquitetura)
- [Configuração](#-configuração)
- [Contribuindo](#-contribuindo)
- [Changelog](#-changelog)
- [FAQ](#-faq)
- [Licença](#-licença)

---

## 🎯 Visão Geral

O **Bug Reporter Pro** é uma extensão para desenvolvedores que precisam monitorar e debugar chamadas de API em aplicações web. Integrada diretamente ao Chrome DevTools, a ferramenta captura todas as requisições HTTP/HTTPS em tempo real, oferecendo insights valiosos sobre performance, erros e comportamento das APIs.

### Por que usar o Bug Reporter Pro?

- ⚡ **Monitoramento em Tempo Real**: Visualize cada requisição assim que ela acontece
- 🔍 **Detecção Automática de Erros**: Identifica automaticamente problemas de autenticação, timeout e falhas de servidor
- 📊 **Análise de Performance**: Gráficos e estatísticas para identificar gargalos
- 📄 **Relatórios Exportáveis**: Gere relatórios em PDF, JSON e CSV
- 🎨 **Interface Moderna**: Design limpo com suporte a tema claro/escuro

---

## ✨ Funcionalidades

### 🔄 Captura de Requisições

| Tipo | Suportado |
|------|-----------|
| Fetch API | ✅ |
| XMLHttpRequest | ✅ |
| Axios | ✅ |
| jQuery AJAX | ✅ |

### 📈 Métricas Coletadas

- **URL** da requisição
- **Método HTTP** (GET, POST, PUT, DELETE, PATCH)
- **Status Code** da resposta
- **Tempo de resposta** em milissegundos
- **Headers** de request e response
- **Body** de request e response (quando JSON)
- **Timestamp** de cada requisição

### 🚨 Detecção de Erros

- Erros de autenticação (401, 403)
- Erros do cliente (4xx)
- Erros do servidor (5xx)
- Erros de rede (timeout, conexão recusada)
- Promises não tratadas
- Erros JavaScript

### 📊 Visualizações

- **Gráfico de Linha/Barras**: Tempo de resposta das últimas requisições
- **Gráfico de Pizza**: Distribuição de status codes
- **Lista de Endpoints Lentos**: Top 5 requisições mais demoradas
- **Painel de Erros**: Todas as requisições com falha

### 🎨 Interface

- Tema escuro (padrão) e claro
- Filtros por URL, método e status
- Modal com detalhes completos de cada requisição
- Estatísticas em tempo real
- Design responsivo

---

## 🚀 Instalação

### Pré-requisitos

- Google Chrome versão 88 ou superior
- Modo de desenvolvedor ativado nas extensões

### Passo a Passo

1. **Clone ou baixe o repositório**
   ```bash
   git clone https://github.com/seu-usuario/bug-reporter-extension.git
   ```

2. **Abra o Chrome e acesse as extensões**
   ```
   chrome://extensions/
   ```

3. **Ative o Modo de desenvolvedor**
   - No canto superior direito, ative a opção "Modo do desenvolvedor"

4. **Carregue a extensão**
   - Clique em "Carregar sem compactação"
   - Selecione a pasta `bug-reporter-extension`

5. **Verifique a instalação**
   - A extensão deve aparecer na lista de extensões instaladas
   - Abra o DevTools (F12) e procure pela aba "Bug Reporter"

### Atualizando

Para atualizar a extensão após modificações:
1. Acesse `chrome://extensions/`
2. Clique no botão de recarregar (🔄) na extensão Bug Reporter Pro

---

## 📖 Como Usar

### Iniciando o Monitoramento

1. Abra o site que deseja monitorar
2. Pressione `F12` ou clique com botão direito > "Inspecionar"
3. No DevTools, clique na aba **"Bug Reporter"**
4. Navegue pelo site - todas as requisições serão capturadas automaticamente

### Filtrando Requisições

Use os filtros no topo do painel:

| Filtro | Descrição |
|--------|-----------|
| 🔍 Busca | Filtra por URL (suporta texto parcial) |
| Método | GET, POST, PUT, DELETE, PATCH |
| Status | Sucesso (2xx), Redirect (3xx), Erros (4xx/5xx) |

### Visualizando Detalhes

Clique em qualquer requisição para ver:
- Informações completas da URL
- Headers enviados e recebidos
- Body da requisição (se houver)
- Body da resposta (se JSON)
- Mensagens de erro

### Alterando o Tema

Clique no ícone 🌙/☀️ no canto superior direito para alternar entre tema claro e escuro.

### Limpando Dados

Clique no ícone 🗑️ para limpar todas as requisições capturadas.

---

## 🖥️ Interface

### Barra de Estatísticas

```
┌─────────────────────────────────────────────────────────────┐
│  Total: 150    Sucesso: 142    Erros: 8    Tempo Médio: 85ms │
└─────────────────────────────────────────────────────────────┘
```

### Cards Principais

| Card | Descrição |
|------|-----------|
| **APIs em Tempo Real** | Lista de todas as requisições com status e tempo |
| **Endpoints Mais Lentos** | Top 5 requisições mais demoradas |
| **Gráfico de Tempo** | Visualização do tempo de resposta |
| **Distribuição de Status** | Gráfico pizza com status codes |
| **Erros Detectados** | Lista de todas as requisições com erro |

---

## 📤 Exportação de Relatórios

### Formatos Disponíveis

#### 📄 PDF/TXT
Relatório completo com:
- Resumo estatístico
- Distribuição por método
- Distribuição por status
- Top 5 endpoints lentos
- Lista de erros
- Detalhes de cada requisição

#### 📋 JSON
Dados brutos em formato JSON, ideal para:
- Processamento programático
- Integração com outras ferramentas
- Análise com scripts personalizados

#### 📊 CSV
Formato tabular com colunas:
```csv
URL, Method, Status, Time (ms), Type, Success, Timestamp
```
Ideal para:
- Importação no Excel/Google Sheets
- Análise em ferramentas de BI
- Geração de gráficos personalizados

### Como Exportar

1. Clique em um dos botões de exportação no rodapé
2. O arquivo será baixado automaticamente
3. Nome do arquivo: `bug-report-YYYYMMDD.{ext}`

---

## 📁 Estrutura do Projeto

```
bug-reporter-extension/
│
├── 📄 manifest.json       # Configuração da extensão (Manifest V3)
│
├── 📄 devtools.html       # Página de entrada do DevTools
├── 📄 devtools.js         # Script que cria o painel e monitora rede
│
├── 📄 panel.html          # Interface HTML do painel
├── 📄 panel.js            # Lógica principal da interface
├── 📄 style.css           # Estilos CSS (tema dark/light)
│
├── 📄 content.js          # Script injetado nas páginas
├── 📄 pdf.js              # Módulo de exportação de relatórios
├── 📄 charts.js           # Biblioteca Chart.js para gráficos
│
├── 📁 icons/              # Ícones da extensão
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
│
└── 📄 README.md           # Documentação
```

---

## 🏗️ Arquitetura

```
┌─────────────────────────────────────────────────────────────────┐
│                         Chrome Browser                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐       │
│  │   Web Page   │    │   DevTools   │    │   Panel UI   │       │
│  │              │    │   Network    │    │              │       │
│  │ content.js ◄─┼────┼► devtools.js ├────► panel.js    │       │
│  │              │    │              │    │              │       │
│  └──────────────┘    └──────────────┘    └──────────────┘       │
│         │                   │                   │                │
│         └───────────────────┴───────────────────┘                │
│                chrome.runtime.sendMessage()                      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Fluxo de Dados

1. **content.js**: Intercepta `fetch`, `XMLHttpRequest` e erros JS na página
2. **devtools.js**: Captura eventos de rede via `chrome.devtools.network`
3. **chrome.runtime**: Comunica dados entre scripts via mensagens
4. **panel.js**: Recebe e renderiza os dados na interface

---

## ⚙️ Configuração

### Personalizando Filtros de Requisições

No arquivo `devtools.js`, você pode modificar quais requisições são rastreadas:

```javascript
// Extensões ignoradas
const staticExtensions = [
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.ico',
  '.woff', '.woff2', '.ttf', '.eot',
  '.css', '.map'
];

// Tipos de conteúdo ignorados
const ignoredContentTypes = [
  'image/', 'font/', 'audio/', 'video/'
];
```

### Ajustando o Tema

No arquivo `style.css`, as variáveis CSS podem ser modificadas:

```css
:root {
  --bg-primary: #0f172a;       /* Cor de fundo principal */
  --accent-primary: #3b82f6;   /* Cor de destaque */
  --accent-success: #10b981;   /* Cor de sucesso */
  --accent-error: #ef4444;     /* Cor de erro */
}
```

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Siga os passos:

1. Fork o repositório
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

### Guidelines

- Mantenha o código limpo e comentado
- Siga o estilo de código existente
- Teste suas alterações antes de submeter
- Atualize a documentação se necessário

---

## 📝 Changelog

### v2.0.0 (2026-02-24)
- ✨ Interface completamente redesenhada
- ✨ Suporte a tema claro/escuro
- ✨ Gráficos interativos com Chart.js
- ✨ Modal de detalhes da requisição
- ✨ Exportação em múltiplos formatos (PDF, JSON, CSV)
- ✨ Filtros avançados por URL, método e status
- ✨ Interceptação de XMLHttpRequest
- ✨ Captura de erros de Promise não tratadas
- 🐛 Correção de memory leaks
- 🔧 Migração para Manifest V3

### v1.0.0
- 🎉 Release inicial
- 📡 Monitoramento básico de APIs
- 📊 Gráficos simples de tempo de resposta

---

## ❓ FAQ

### A extensão não captura algumas requisições

Requisições de recursos estáticos (imagens, fontes, CSS) são filtradas por padrão para reduzir ruído. Você pode modificar os filtros em `devtools.js`.

### O gráfico não aparece

Certifique-se de que o arquivo `charts.js` (Chart.js) está presente na pasta da extensão.

### Como debugar a extensão?

1. Abra `chrome://extensions/`
2. Encontre o Bug Reporter Pro
3. Clique em "Inspecionar visualizações: panel.html"
4. Use o console para ver logs

### Posso usar em outros navegadores baseados em Chromium?

Sim! A extensão é compatível com Edge, Brave, Opera e outros navegadores Chromium.

---

## 📜 Licença

Este projeto está licenciado sob a MIT License - veja o arquivo [LICENSE](LICENSE) para detalhes.

---

<div align="center">

**Feito com ❤️ para desenvolvedores**

[⬆ Voltar ao topo](#-bug-reporter-pro)

</div>
