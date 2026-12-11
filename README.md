# Arc PromptLab

A free tool that scores your prompt, shows what is missing, and gives you a stronger version. In "Build on Arc Studio" mode it produces a structured brief you can paste into Arc Studio to build an onchain app. Visitors see an intro page and connect a browser wallet on Arc Testnet to open the workspace. Evaluation is free and your history is saved in your own browser. Each evaluation can also record a small receipt on Arc Testnet (gas only, no payment). Only a hash of the prompt and the score are published.

Built with [Arc Studio](https://studio.arc.io)

## Tech stack

- React, Vite, TypeScript, Tailwind CSS
- Node API served by the Vite dev server (`server/`)
- wagmi, viem, ConnectKit and a small Solidity receipts contract (Foundry) on Arc Testnet

## Development

Prerequisites: [Bun](https://bun.sh), and a browser wallet such as MetaMask with test USDC (for gas) if you want onchain receipts.

```bash
bun install
bun run dev
```

Other commands:

```bash
bun run check   # lint and typecheck
bun run smoke   # API smoke test (dev server must be running)
```

### Environment variables

Set these in `.env`. Restart the dev server after changing them. All are optional.

| Name | Purpose |
| --- | --- |
| `VITE_PROMPTLAB_RECEIPTS_ADDRESS` | Address of the deployed receipts contract on Arc Testnet. Public. Without it the receipt option is hidden. |
| `AI_BASE_URL` | OpenAI-compatible base URL of an AI provider. |
| `AI_API_KEY` | API key for that provider. Server only, never exposed to the browser. |
| `AI_MODEL` | Model name to use. |

If the three `AI_*` variables are not all set, or the provider fails, the app uses its built-in rule-based scorer and labels each result with the engine that produced it.

## Notes

- There is no per-visitor limit. One daily cap across all visitors (3000 evaluations, set as `GLOBAL_DAILY_CAP` in `server/api.ts`) protects your AI credits from runaway use. The counter is stored in `server/data/store.json` (not committed).
- Hosting on Vercel with AI scoring: import the repository in Vercel, set `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL` and `VITE_PROMPTLAB_RECEIPTS_ADDRESS` in the project environment, then deploy. `api/evaluate.mjs` is the serverless function, bundled from `server/vercel-handler.ts`. Run `bun run build:api` after changing anything in `server/` and commit the result. The function limits requests per connection per instance only, so set a spending limit or alert at your AI provider.
- When the app is hosted as static files there is no API server, so the browser falls back to the built-in rule-based scorer and labels results "Scored by built-in rules". AI scoring needs the API server (the Vite dev server or your own Node host).
- The API runs inside the Vite dev server. To host it elsewhere, run it behind a Node server that mounts the same handlers.


