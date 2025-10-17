# Dynamic Identity (Fake ID) — FiveM (TypeScript)

A lightweight **identity/alias system** for FiveM that enhances RP by letting players adopt **temporary aliases** with an **expiration timer**, expose their identity via commands, and interact with nearby players using **/showid**.

> Built to showcase TypeScript skills for NoPixel-style gameplay systems: clear server–client separation, events, validation, timers, and player-to-player interaction.

---

## Features

- `/alias set <First Last>` — activate a fake identity (validated format)
- `/alias info` — show legal name, alias (if any), and time remaining
- `/alias status` — quick view of your *current* public identity
- `/alias clear` — remove alias and return to legal identity
- `Alias Expiration` — auto-clears after a configurable duration
- `/showid` — show your current identity to the **nearest player** (3m)

**Tech highlights**
- TypeScript client/server resources with strict typing
- Event-driven design (client ↔ server)
- In-memory state store (DB-ready structure)
- Periodic sweeper for expirations
- Clean validation with actionable chat feedback

---

## Install

> Assumes you already have a local FiveM server via **txAdmin** and GTA V installed.

1) Copy the resource folder into your server:
```
resources/[local]/dynamic-identity/
```
2) Ensure the resource in your `server.cfg`:
```
ensure dynamic-identity
```
3) Start or hot-reload from the txAdmin console:
```
refresh
start dynamic-identity
# later, after code changes:
restart dynamic-identity
```

---

## Configuration

Open `server/server.ts` and adjust:

```ts
// How long a fake ID lasts (default: 15 minutes).
// For quick testing, set to 60 * 1000 (1 minute).
const ALIAS_DURATION_MS = 15 * 60 * 1000;
```

Optional rules you can turn on later (left scaffolded in code):
- **Cooldowns** for changing alias
- **Name blacklist** or richer validation
- **Persistence** (JSON/SQLite/MySQL) — structure is ready to extend

---

## Commands

Player commands (type in chat):

- `/alias set <First Last>` — set an alias. Example: `/alias set Tony Soprano`
- `/alias info` — shows legal, alias, and minutes remaining
- `/alias status` — shows what others currently see for your name
- `/alias clear` — clears the alias
- `/showid` — shows your current identity to the nearest player within ~3 meters

Expected solo test feedback:
- `/showid` → “No one nearby to show your ID to.”

---

## Demo

### Checkin Alias Info
![Alias Demo](demo/IDDemo1.gif)

### Setting an Alias
![Alias Demo](demo/IDDemo2.gif)

### Checking Alias After Setting One With Remaining Time
![Alias Demo](demo/IDDemo3.gif)

---

## Testing Notes

- Keep the server running and the FiveM client connected.
- Run TypeScript in **watch** mode for quick iteration:
  ```bash
  npm run watch
  ```
- After each change, hot-reload the resource:
  ```
  restart dynamic-identity
  ```
- For expiration testing, temporarily set:
  ```ts
  const ALIAS_DURATION_MS = 60 * 1000; // 1 minute
  ```

---

## Design Notes

- **Server-authoritative state:** server owns identity data; clients request/receive.
- **Strict TS typings:** reference `@citizenfx/client` and `@citizenfx/server` at file tops.
- **Scalable:** the `IdentityState` model can easily add items like `quality`, `history`, or `lastVerifiedAt`.
- **Separation of concerns:** client handles proximity & UX; server determines truth and messaging.

---

## 🗺️ Roadmap / Future Work

- **NUI ID Card** — HTML/CSS overlay showing alias, expiration, legal name (contextual)
- **Police Interactions** — e.g., officers see both legal & alias; `/id challenge` mechanics
- **Persistence Layer** — save/load identities to DB (oxmysql) or JSON; survive restarts
- **Cooldowns & Costs** — economy hooks, forgery items/quality, failure chances
- **Evidence Hooks** — upon reveal/expiration, generate evidence records
- **Config File** — move constants to `config.ts`; add convars for live tuning

---

## Dev Setup (quick reference)

Inside `resources/[local]/dynamic-identity`:
```bash
npm init -y
npm i -D typescript @types/node @citizenfx/client @citizenfx/server
npx tsc --init
```

Recommended `tsconfig.json` options:
```json
{
  "compilerOptions": {
    "target": "ES2019",
    "module": "commonjs",
    "rootDir": ".",
    "outDir": ".",
    "strict": true,
    "skipLibCheck": true,
    "declaration": false
  }
}
```

Manifest (`fxmanifest.lua`):
```lua
fx_version 'cerulean'
game 'gta5'

name 'dynamic-identity'
author 'YourName'
version '0.1.0'

client_scripts { 'client/client.js' }
server_scripts { 'server/server.js' }
```

Top-of-file references (important):
```ts
/// <reference types="@citizenfx/client" />
/// <reference types="@citizenfx/server" />
```

---

## 📄 License

MIT

---

### Credits
Created by Bryant Borland as a focused portfolio project to demonstrate gameplay systems thinking and FiveM scripting with TypeScript.
