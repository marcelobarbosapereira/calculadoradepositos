# Calculadora de Renda

PWA em React + TypeScript para simular aplicações com depósitos regulares no início de cada mês.

## Desenvolvimento

```bash
npm install
npm run dev
```

## Validação

```bash
npm run lint
npm test
npm run build
```

O projeto gera um service worker e um manifesto instalável com `vite-plugin-pwa`. A aplicação não envia os valores para um servidor e inclui a fonte Sora localmente para funcionar sem conexão.

O ícone instalado utiliza o favicon oficial disponibilizado em `https://www.bcb.gov.br/favicon.ico`.
