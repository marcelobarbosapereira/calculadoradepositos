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

O projeto gera um service worker e um manifesto instalável com `vite-plugin-pwa`. A aplicação não envia os valores para um servidor nem carrega fontes externas: as últimas entradas e a preferência de tema são salvas apenas no `localStorage` do navegador.
