# Tumbuh: one honest investing app for beginners

> **Concept project** by Raka Ammarputra, product designer.
> Self-initiated and not built for a client. Every company, ticker, fund and price is sample data. Bitcoin and Ethereum are generic names with sample prices, not market data.

*Tumbuh* is Indonesian for "to grow".

Tumbuh is a working front-end prototype of a mobile investing app for beginners. It holds stocks, crypto, gold and mutual funds in one portfolio, and it is honest about risk and fees before every order.

![Home](docs/screens/04-home.png)

## The problem

Beginner investors in Indonesia often run one app for stocks, another for crypto and a third for gold, so they never see their total. Fees and risk are hidden or explained only after the order. Some apps make trading feel like a game, which is the opposite of what a first-time investor with a small monthly budget needs.

## Design principles

1. **The total comes first.** Home shows one balance across every asset class, a seven-day bar chart, and the allocation by class with an average risk score against the user's profile.
2. **Fees and risk before you confirm.** Every order shows a fee bill (broker fee, crypto tax, gold's buy–sell spread), the total paid and the balance after. Every asset carries a 1–5 risk meter.
3. **Slow risky decisions down.** A three-question risk quiz sets the profile. Assets above it, crypto and large orders each need an explicit confirmation, and the button says how many are still missing.
4. **Auto-invest is the beginner's path.** Plans run weekly or monthly. The five-year projection shows a range whose low case can end below what was paid in, so it never sells a dream.
5. **Honest states.** Fund orders stay *Diproses* until the next NAV, and failed orders say why and that no money was taken. History filters by *Berhasil*, *Diproses* and *Gagal*.

## Key decisions and trade-offs

| Decision | What I chose not to do, and why | Trade-off I accepted |
| --- | --- | --- |
| One confirmation per risk, each written for that risk | A single "I understand the risks" box is faster, but people tick it without reading | Up to three ticks on a risky order; whether that trains box-ticking is an open question |
| Assets above the profile are tagged, not hidden | Hiding them is safer on paper, but it is paternalistic and pushes people to other apps | A beginner can still buy a risk-5 asset, after the confirmations |
| The fee bill is part of the order screen | A fee summary on a separate confirm screen is common, but it arrives after the decision is made | The order screen is longer, so its action sits in a sticky bar |
| Auto-invest projection as a range with a possible loss | A single "expected" line is easier to read and more persuasive, which is the problem | The range can discourage someone starting with Rp 100.000 a month |
| Lime only for the one action and the best tile | Lime for gains would look exciting, but green for gains is the convention and lime would compete with the action | Gains use a plain green, so the screen feels calmer and less like a trading game |
| Dark olive theme by default | A white fintech default reads as generic, and the reference apps I worked from are dark | A light theme had to be kept in parity |

## Analysis and business rules

The [analysis pack](docs/analysis.md) has the stakeholders, the as-is and to-be order process, the transaction and plan lifecycles, the data model, ten business rules, user stories with acceptance criteria, a traceability matrix, and the assumptions to validate, including licensing. Every business rule is an automated test (`npm test`). Writing them as tests showed three rules that were only guarded by a disabled button; they are now enforced where the order is recorded.

## Try it

| Flow | Try this |
|---|---|
| Profile | Answer the risk quiz and note which assets are marked above your profile. |
| Buy | Open BTRA, scrub the chart, buy 2 lots and read the fee bill. |
| Crypto | Buy Rp 500.000 of Bitcoin: two confirmations unlock the button. |
| Balance | Type a large amount on a fund to see the top-up path. |
| Pending | Buy a fund, then open History → *Diproses* and simulate the NAV. |
| Auto-invest | Create a plan and switch the asset to see how the projection range changes. |
| Theme | Toggle light and dark mode from Profile. |

Changes are saved in your browser's `localStorage`, and nothing is sent anywhere. Reset the demo from Profile.

## Screens

| | | |
|---|---|---|
| ![Welcome](docs/screens/01-welcome.png) | ![Risk quiz](docs/screens/02-risk-quiz.png) | ![Asset](docs/screens/05-asset-scrub.png) |
| ![Fee bill](docs/screens/06-order-fees.png) | ![Crypto confirmations](docs/screens/07-crypto-confirm.png) | ![Pending](docs/screens/09-fund-pending.png) |
| ![History](docs/screens/10-history.png) | ![Projection](docs/screens/13-projection.png) | ![Light mode](docs/screens/15-light-home.png) |

## Visual language

- **Tone:** calm and grown-up rather than gamified. Dark olive by default with one lime accent for the main action, in the spirit of modern investing apps.
- **Colour:** red and green only for price movement; lime for the primary action and the week's best holding.
- **Type:** Bricolage Grotesque for balances and headings, Instrument Sans for the interface, with tabular figures.
- **Characters:** Sari and Bima, original cartoon characters drawn in the style of Raka's own portfolio character, appear on onboarding and auto-invest.
- **Motion:** figures roll up, the weekly bars and price line draw once, and every control answers press and hover. Reduced-motion settings are respected.
- **Language:** the interface is in Indonesian, for its market. This README is in English.

## Tech

React 19 · TypeScript · Vite. No UI library.

```
src/
  data.ts     types and sample data ("today" = 30 Nov 2026)
  logic.ts    prices and history, fees, settlement, risk checks, projection, weekly series
  store.tsx   actions, undo, localStorage, hash routes
  screens.tsx onboarding, home, explore, asset, order, result, auto-invest, history, profile
  ui.tsx      icons, charts, risk meter, sheet, toasts
  count.tsx   figures that roll up to their value
```

Fees, risk checks and projections live in `logic.ts`, and every screen reads them from there, so the fee on the order screen is the fee in history.

The business rules are covered by `src/rules.test.ts` (Vitest). Run them with `npm test`.

## Run it

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # type-check and production build
```

## What I would test next

- Do beginners read the fee bill, or only the button? Would a single "you pay" line be enough?
- Does the second confirmation for crypto slow people down, or train them to tick boxes?
- Is a projection range with a possible loss reassuring or discouraging for someone starting with Rp 100.000 a month?

## License

Code: MIT. Design, characters and sample content: © 2026 Rakandamaesa Ammarputra.
