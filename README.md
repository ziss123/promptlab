# Arc PromptLab

A free tool that scores a prompt, shows what is missing and gives you a stronger version. In "Build on Arc Studio" mode it produces a structured brief you can paste into Arc Studio to build an onchain app on Arc Testnet.

Built with [Arc Studio](https://studio.arc.io)

## Features

- Score from 0 to 100 with a short label such as "Too vague" or "Almost there"
- Four-part analysis: clarity, specificity, context and utility, each with a note
- A list of what is missing and a few quick fixes
- An improved prompt that keeps your idea
- Two modes: **Any prompt** for any AI tool and **Build on Arc Studio** for a structured onchain brief
- Ready ideas to start from, including a USDC wallet, checkout, prediction market, bridge, tip jar, escrow, swap, payment link, raffle, tickets and a bill splitter
- Copy the brief and open Arc Studio in one click
- A receipt on Arc Testnet for each evaluation (gas only, no payment). Only a hash of the prompt and the score are published
- History of past evaluations saved in your own browser

Visitors see an intro page first, then connect a browser wallet on Arc Testnet to open the workspace.

## Tech stack

- React, Vite, TypeScript, Tailwind CSS
- Node API (`server/`) served by the Vite dev server, and as one serverless function (`api/evaluate.mjs`) in production
- wagmi, viem and ConnectKit for the wallet
- A small Solidity receipts contract (Foundry) on Arc Testnet

## Development

Prerequisites: Bun, and a browser wallet such as MetaMask with test USDC on Arc Testnet (for gas) if you want onchain receipts.

```bash
bun install
bun run dev
```

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start the app and API on the Vite dev server |
| `bun run check` | Lint and typecheck |
| `bun run test` | Engine tests against a mock AI provider (no real key is used) |
| `bun run smoke` | API smoke test (dev server must be running, uses your AI settings if set) |
| `bun run build` | Bundle the serverless function and build the site |
| `bun run build:api` | Rebuild `api/evaluate.mjs` only |

### Environment variables

Copy `.env.example` to `.env`, set these and restart the dev server after changing them. All are optional.

| Name | Purpose |
| --- | --- |
| `VITE_PROMPTLAB_RECEIPTS_ADDRESS` | Address of the deployed receipts contract on Arc Testnet. Public. Without it, receipts are off |
| `VITE_PROMPTLAB_LINKS_ADDRESS` | Address of the deployed build links contract on Arc Testnet. Public. Without it, the "Link my app" button is hidden |
| `AI_BASE_URL` | Base URL of an OpenAI-compatible AI provider |
| `AI_API_KEY` | API key for that provider. Server only, never sent to the browser |
| `AI_MODEL` | Model name to use |

If the three `AI_*` variables are not all set, or the provider fails, the app uses its built-in rule-based scorer. Every result is labelled with the method that produced it.

## Scoring

The AI evaluator follows the instructions in `server/prompts/arcGuide.ts`: a scoring rubric, calibration examples and the rules for Arc briefs. The same method is published for coding agents in `docs/promptlab-skill/SKILL.md`. After changing either file, run `bun run test` and review a few real prompts.

The built-in scorer is a fallback. It checks completeness with keyword rules and does not understand meaning, so treat its scores as rough.

## Deploying

1. Push the repository to GitHub and import it in Vercel.
2. Set `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`, `VITE_PROMPTLAB_RECEIPTS_ADDRESS` and `VITE_PROMPTLAB_LINKS_ADDRESS` in the project environment. Keep `AI_API_KEY` secret and never prefix it with `VITE_`.
3. `vercel.json` sets the install, build and output settings. Run `bun run build:api` after changing anything in `server/` and commit the updated `api/evaluate.mjs`.

Notes:

- The serverless function limits requests per connection per instance only. Set a spending limit or alert at your AI provider.
- On a static host with no API, the browser falls back to the built-in scorer and labels results accordingly.
- Hiding the result until the receipt confirms is a display choice. The result has already reached the browser by then.

## Contract

`contracts/PromptLabReceipts.sol` records a receipt event with a prompt hash, a score and a mode. It has no owner, holds no funds and accepts no payments. The score is reported by the caller and is not verified onchain, so treat a receipt as a record, not proof.
