# Kernhood

**Your agent holds its own key, and signs every move.** An AI agent with a self-custody wallet on Robinhood Chain (chain id 4663).
Site: [kernhood.xyz](https://kernhood.xyz). This repository is the full source of the site and its engine, so every claim on the
site can be checked here.

## What it is

You make an agent in your browser. Its private key is drawn there and never leaves it. The agent spends only inside the rules you
set, signs a receipt for every move, reads any Pons launch from the chain (Specimen), lists every new launch (Index), refuses
risky buys (Rug Shield), can run entry/exit rules on paper (Autoset), watches wallets (Baseline), swaps (Ligature) and answers
questions out loud (Gloss). The token `$KERNHOOD` is a holder pass: it raises the agent's daily limits and nothing else.

## Layout

| Path | What it is |
|---|---|
| `site/` | The website and app served at kernhood.xyz (Cloudflare Pages). Plain HTML/CSS/JS, partials, no framework. |
| `site/assets/js/lib/agent-key.js` | The agent key: generation, passphrase sealing, EIP-191 signing, EIP-1559 transactions, rules. |
| `site/assets/js/app-agent.js` | Make your agent: create, unlock, fund, rules, send, withdraw all, export, delete, receipts, public profile. |
| `site/assets/js/app-verifypage.js` | `/verify`: recovers the signer of a receipt in your browser. |
| `site/assets/js/lib/xray.js`, `app-xray.js` | Specimen (X-ray): replays a launch's first hour from chain logs. |
| `site/assets/js/app-shield.js` | Rug Shield: six rules checked before every swap and Autopilot buy. |
| `site/assets/js/radar-page.js` | Index (`/radar`): every new Pons launch, live. |
| `site/assets/js/home-case.js`, `home-race.js`, `home-desk.js` | Home: the type case, the race to graduate, the scan desk. |
| `site/assets/js/app-auto.js`, `app-watch.js`, `app-ask.js`, `app-swap.js`, `app-account.js` | Autoset (paper mode), Baseline, Gloss, Ligature (LI.FI), holder pass. |
| `site/assets/js/agents-page.js` | Masthead (`/agents`): published profiles, every receipt re-verified in your browser. |
| `site/_worker.js` | Site worker: RPC relay, LI.FI pass-through, Pons stats, optional Telegram bot. |
| `engine/` | The engine (Cloudflare Pages + D1 + Workers AI): sign-in, tiers, Ask, public agents, stats, read-only MCP. |
| `tests/` | Node tests for the key library (checked against viem), for Specimen (checked against real launches) and an app e2e run. |

## How the key is stored

- The private key comes from `crypto.getRandomValues` in your browser and is checked against the secp256k1 curve order.
- It is sealed with your passphrase: WebCrypto PBKDF2-SHA256 (600,000 rounds) derives an AES-256-GCM key; random salt and IV; the
  agent's address is bound to the ciphertext (AAD `kernhood-key:v1:`). Only the sealed blob is stored, in your browser's local storage.
- Neither the key nor the passphrase is sent anywhere. Transactions are signed in the page; only the signed transaction goes to a
  public Robinhood Chain node.
- The agent locks itself after 15 minutes without activity. Lose the passphrase and the sealed backup and nobody can recover it.
- The Content-Security-Policy allows scripts from the site itself only, and network calls only to the site's own `/api`, the
  listed Robinhood Chain nodes, LI.FI and the explorer.

## Rules

A daily cap, a cap per action and an allow-list of addresses are checked **before** every signature. A send that breaks one is
refused and the log names the rule. "Withdraw all" only ever pays the owner.

## Receipts, and how to verify one

A receipt is the canonical JSON of `{v, agent, kind, data, at}` (keys sorted, no spaces) signed as an EIP-191 message with the
agent's key:

```js
import { recoverMessageAddress } from 'viem';
const signer = await recoverMessageAddress({ message: canonicalJson, signature: receipt.sig });
signer.toLowerCase() === receipt.agent.toLowerCase(); // true = signed by that agent
```

Or paste it into [kernhood.xyz/verify](https://kernhood.xyz/verify): the page recomputes the signer in your browser, no wallet
needed. Change one character and it reads INVALID.

## Specimen

Paste a Pons contract. Specimen reads token metadata from the contract, finds the creation block, scans Transfer logs from
creation (about the first hour by default) and reports the curve, the holders, the dev wallet and the first-block buyers. Every
address links to the explorer. It reports numbers and does not give verdicts.

## Rug Shield

Six rules the owner can set: creator holding, early-buyer cluster, creator tax, holders, top-10 share and token age. They are
checked on every swap into a launch and every Autopilot buy. A refusal is itself a signed receipt that names the rule, the limit
and the measured value.

## Run it locally

```
python3 -m http.server 8080 --directory site       # static preview (Ask and the holder pass need the engine)
npm i viem && node tests/agent-key.test.mjs         # viem is only the independent reference
node tests/xray.test.mjs
```

The engine (`engine/`) needs a Cloudflare account (Pages, D1, Workers AI); see `engine/README.md`.

## API and MCP

The engine exposes a REST API under `/api/*` (health, plans, stats, tier by address, public agents) and a read-only MCP server at
`/mcp` (JSON-RPC 2.0) with five tools: `balance`, `tx`, `token`, `plans`, `stats`. Routes are listed in `engine/README.md` and in the
manual at kernhood.xyz/docs.

## Honest limits

- Kernhood never holds your funds: no deposit, no pooled wallet.
- Watch, Autoset and the Telegram alerts only work while your browser tab is open.
- Autoset is shown in paper mode; results are before fees and slippage. Market caps come from Pons.
- Ask answers from data your browser gathered and can be wrong; check the receipts and the explorer.
- The AI model (Llama 3.3 70B on Cloudflare Workers AI) and the voice have daily budgets.
- Nothing here is audited. Use amounts you can afford to lose.

## Credits

Inter Tight and JetBrains Mono (SIL OFL), GSAP and ScrollTrigger, Lenis (MIT), matter.js (MIT), @noble/curves and @noble/hashes
(MIT), qrcode (MIT). Chain reads: public Robinhood Chain RPC nodes and Blockscout.

## License

MIT, see `LICENSE`.
