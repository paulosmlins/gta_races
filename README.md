# GTA V — Corridas (Cidade Alta)

Mapa web em dark mode das corridas do servidor Cidade Alta, com lista filtrável e
traçado das corridas no mapa do GTA V (Leaflet).

## Stack

- **Vite + React + TypeScript**
- **Tailwind CSS v4**
- **Leaflet** (mapa GTA V via tiles `gta5-map.github.io`, `CRS.Simple`)

## Funcionalidades

- Lista de corridas na esquerda, mapa na direita.
- Filtro por **nome** (busca) e por **tipo** (Todas / Lap / Sprint).
- Ao selecionar, desenha o traçado + checkpoints (largada verde, chegada vermelha).
- **API própria com fallback:** busca a API ao vivo; se falhar (CORS/offline),
  cai automaticamente para o backup local `public/races.json`.
- **Backup JSON** gerado em build-time por `scripts/fetch-races.mjs`.

## Rodar

```bash
npm install
npm run dev      # gera backup + sobe dev server (proxy resolve CORS)
```

Build de produção:

```bash
npm run build    # gera backup + tsc + vite build
npm run preview
```

## Fonte de dados

API: `https://interceptor.cidadealta.gg/api/public/races`

- Em **dev**, é acessada via proxy do Vite (`/api/races`) para evitar CORS.
- Em **produção**, tenta direto; se bloquear, usa o backup local.

## Calibração do mapa

A conversão coordenada do jogo → posição no mapa fica em
[`src/lib/gta.ts`](src/lib/gta.ts) (`scale`, `xOffset`, `yOffset`).

Se os pontos saírem levemente deslocados: clique em qualquer ponto do mapa e veja
no console do navegador a coordenada `world` correspondente — use dois pontos
conhecidos para reajustar as constantes.
