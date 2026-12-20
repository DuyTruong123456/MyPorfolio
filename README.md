# Portfolio

A personal portfolio site built with **React** and **Vite**.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Customize

Edit `src/data/facts.js` to update your name, bio, skills, projects, and social links.

## Scripts

| Command           | Description              |
| ----------------- | ------------------------ |
| `npm run dev`     | Start development server |
| `npm run build`   | Production build         |
| `npm run preview` | Preview production build |
| `npm run lint`    | Run ESLint               |

## Deploy

Build the site, then deploy the `dist` folder to Vercel, Netlify, GitHub Pages, or any static host:

```bash
npm run build
```

## Project structure

```
src/
├── components/   # UI sections (Hero, About, Projects, etc.)
├── data/         # Portfolio content (edit this first)
├── App.jsx       # Page layout
├── main.jsx      # Entry point
└── index.css     # Global styles
```

## 3D portfolio guide

The hero portrait and the floating launcher open the guide. The About section also offers a standalone model. The browser loads a Meshopt GLB and WebP from `public/portrait` on demand. The textures are 512, 1024 and 2048 pixels square. The shaders use landmarks on this specific portrait. A different model will need new landmarks or a facial rig.

English and Vietnamese quick answers, portfolio actions and project follow-ups work with static hosting. Conversation history stays in memory for the current page. Voice playback is opt-in. Microphone support depends on the browser and may use its online speech service. Use HTTPS or localhost for voice input.

### Optional OpenAI answers

Run the Vite server with `PORTFOLIO_AI_KEY` set in its environment. For production, deploy `api/chat.js` as a Node 20+ function at `/api/chat` alongside the Vite build, with the same server-only variable. Set `PORTFOLIO_AI_MODEL` to override the default `gpt-4.1-mini`. Keep credentials out of client code and VITE-prefixed variables.

The handler sends portfolio facts and up to seven recent messages to OpenAI for complex questions. Missing credentials, timeouts and unavailable services fall back to local responses. The in-memory rate limit applies per server process and socket address. Configure deployment-level quotas and rate limiting before enabling public paid traffic.

Run `node --test` for the assistant and API tests.
