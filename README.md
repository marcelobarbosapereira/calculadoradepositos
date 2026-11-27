# Calculadora de Renda

PWA em React + TypeScript para simular aplicações com depósitos regulares no início de cada mês.

## Desenvolvimento

```bash
pnpm install
pnpm run dev
```

## Validação

```bash
pnpm run lint
pnpm test
pnpm run build
```

O projeto gera um service worker e um manifesto instalável com `vite-plugin-pwa`. A aplicação não envia os valores para um servidor e inclui a fonte Sora localmente para funcionar sem conexão.

O ícone instalado utiliza o favicon oficial disponibilizado em `https://www.bcb.gov.br/favicon.ico`.

## Dependências com pnpm

Use Node.js 22.23.5, fixado em `.nvmrc`, e pnpm 11.25.0, fixado em `packageManager`. Para instalar o gerenciador uma vez: `npm install --global pnpm@11.25.0`.

Na raiz do projeto, execute `pnpm install --frozen-lockfile`. Versione `pnpm-lock.yaml` e `pnpm-workspace.yaml`; não gere `package-lock.json`. Para adicionar bibliotecas, use `pnpm add <pacote>` (ou `pnpm add -D <pacote>` para desenvolvimento).

O pnpm reutiliza o store local entre projetos no mesmo disco. Cada projeto continua com seu `node_modules`, usando links para os arquivos compartilhados. Consulte o caminho com `pnpm store path`; não configure um store separado por projeto. Caches de build, como `.next` e `dist`, continuam independentes.
