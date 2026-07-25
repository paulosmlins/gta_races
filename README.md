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
- **Dados embutidos no bundle:** nenhuma requisição em runtime — o dataset não
  aparece na aba Network nem no console.

## Rodar

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
npm run preview
```

## Fonte de dados

O snapshot fica em `data/races.json` (fora de `public/`, portanto nunca servido
como arquivo). No build, o plugin `inline-races` (em `vite.config.ts`) faz
minify → gzip → máscara XOR → base64 e injeta o resultado como módulo virtual
`virtual:races-blob`. O runtime desfaz isso em memória (`src/lib/api.ts`).

A máscara é ofuscação, não criptografia: mantém o JSON fora de leitura casual no
bundle, mas quem inspecionar o código consegue reverter.

Atualizar o snapshot (único ponto que toca a API do CDA, e só manualmente):

```bash
npm run fetch    # GET https://interceptor.cidadealta.gg/api/public/races -> data/races.json
```

## Calibração do mapa

A conversão coordenada do jogo → posição no mapa fica em
[`src/lib/gta.ts`](src/lib/gta.ts) (`scale`, `xOffset`, `yOffset`).

Se os pontos saírem levemente deslocados: clique em qualquer ponto do mapa e veja
no console do navegador a coordenada `world` correspondente — use dois pontos
conhecidos para reajustar as constantes.
