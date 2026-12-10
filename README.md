# Gioco dei Bulbi — Sintonia e Terra

Gioco di carte botanico-fiabesco con modalità **Gioco Singolo**, **Multiplayer Online in tempo reale** (`/ws`), **Profilo con Bio**, **Shop Cosmetico** e **Monete guadagnate a ogni mossa**.

## Sviluppo locale (Node.js)

```bash
npm install
npm run dev
```

Il server avvia sia l'app React/Vite sia il server WebSocket multiplayer su `http://localhost:3000`.

## Pubblicazione su Cloudflare (da GitHub)

Il repository è già configurato per **Cloudflare Workers + Static Assets + Durable Objects** (`wrangler.jsonc` e `cloudflare/worker.ts`) con WebSocket Hibernation e persistenza SQLite della lobby e delle partite online (compatibile anche con il piano Free di Cloudflare).

1. Carica questo repository su **GitHub**.
2. Nella dashboard di **Cloudflare**: vai su **Workers & Pages → Create → Import a repository** e seleziona il tuo repository GitHub.
3. Imposta i comandi di build/deploy:
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy`
4. Avvia il deploy: Cloudflare pubblicherà automaticamente il frontend (`./dist`) e il backend WebSocket multiplayer globale (`/ws`) sullo stesso dominio `*.workers.dev` (o sul tuo dominio personalizzato).

> Nota: usa **Cloudflare Workers** (non Cloudflare Pages statico), perché `wrangler.jsonc` attiva il Durable Object necessario per far vedere e sfidare in tempo reale gli altri giocatori online.
