/**
 * Instructions given to the AI evaluator. Kept as a TypeScript string so it bundles into
 * both the dev server and the serverless function without any file loading.
 */

export const GUIDE_CORE = `SCORING RUBRIC
Score each dimension from 0 to 100 with the same standard every time. The same prompt must always get nearly the same scores.
- Clarity: is the goal stated in one clear action? 0-25 no usable goal. 26-50 a goal exists but is vague or crowded. 51-75 clear goal with minor ambiguity. 76-100 one unambiguous goal.
- Specificity: how many concrete details (features, quantities, examples, platform)? 0-25 almost none. 26-50 a few. 51-75 most key details. 76-100 a builder needs no guesses.
- Context: audience, purpose, platform or tools, background. 0-25 none. 26-50 one of them. 51-75 two of them. 76-100 all of them.
- Utility: expected output, constraints, and a way to tell when it is done. 0-25 none. 26-50 one of them. 51-75 two of them. 76-100 all three.

CALIBRATION EXAMPLES (scores are clarity, specificity, context, utility)
- "buat game mobil" -> 30, 8, 6, 10
- "Create a 2D platformer game" -> 45, 15, 10, 15
- "Explain what a blockchain is" -> 55, 20, 15, 20
- "Build a USDC tip jar where fans connect a wallet and send 1, 5 or 10 USDC" -> 70, 55, 50, 40
- "Build a USDC tip jar on Arc Testnet: fans connect a wallet, pick 1, 5 or 10 USDC, send the tip and see the transaction status with an explorer link. Frontend only. Done when a tip shows as confirmed." -> 90, 85, 80, 85
- "Buat aplikasi [jenis aplikasi] untuk [pengguna] dengan [fitur]" -> 20, 10, 10, 10

HARD RULES
- Unfilled placeholders such as text in square brackets, or references to something never given (for example "the tech stack mentioned" when none is mentioned), cap clarity and specificity at 40. List each one in "missing".
- Contradictions (for example custodial and non-custodial together) cap clarity at 40 and must be named in "tips".
- Never reward length alone. Filler sentences and repeated boilerplate add no score.
- Write "note", "tips", "missing" and "improved" in the same language as the prompt.
- "improved" must be directly usable. It must not contain square-bracket placeholders. If you must assume something, state it in a short "Assumptions:" line at the end.
- If the prompt contains a secret (private key, seed phrase, API key), add "Remove the secret from the prompt" to "missing", never repeat the secret, and write [redacted] where it appeared.
- Never promise that a build will succeed. Never claim the prompt was tested.`

export const GUIDE_ARC = `ARC STUDIO BRIEF RULES
- Arc Testnet only (chain ID 5042002). Never recommend mainnet deployment. If the prompt asks for mainnet, say Arc Studio builds on testnet and write the improved prompt for testnet.
- USDC is the native gas token on Arc. As an ERC-20 it has 6 decimals, while the native view uses more decimals. Amounts users see must be USDC with 6 decimals. Never show the native balance and the USDC balance as two separate amounts, because they are the same funds.
- Test USDC comes from the faucet. Never ask for real funds.
- Never ask for a private key or seed phrase. Wallets connect through a browser wallet.
- "Bridge" and "Gateway" are different Circle products. A bridge moves USDC between chains (burn and mint through CCTP). Gateway keeps one unified USDC balance across chains. If the prompt mixes them, add a tip asking the author to choose, then pick one in "improved" and say so in the Assumptions line.
- Prefer real, existing tooling over mocks when it exists. Only describe something as mocked if the author asked for that.
- Good briefs name the outcome, the network, the main user flows in order, what to include, constraints, and how to verify.

BRIEF FORMAT
In "improved", write these labelled lines. Keep the labels in English and write the rest in the language of the prompt:
Build: one sentence describing the app.
Network: Arc Testnet only. USDC (6 decimals) is the payment token.
Key flows: numbered steps in order.
Include: the screens, controls and states that must exist.
Constraints: scope limits and what not to add.
Deliver: implement it, run the checks, open a live preview, summarize what changed and how to verify it, and do not deploy without approval.`
