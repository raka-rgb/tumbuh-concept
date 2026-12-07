# PRD — Tumbuh: one honest investing app for beginners

v1.0 · 7 Dec 2026 · Concept project by Raka Ammarputra · sample data

This PRD states **what** Tumbuh does and **why**. Product truth in short form is in [PRODUCT.md](PRODUCT.md), the visual system in [DESIGN.md](DESIGN.md), and the case study in [README.md](README.md). Live: https://tumbuh-concept.vercel.app

## 1. Summary
One mobile app for stocks, crypto, gold and mutual funds that is honest about risk and fees for beginner investors. It slows risky decisions down and makes auto-invest the main path. "Tumbuh" means grow.

## 2. Problem
Beginners open separate apps for stocks, crypto and gold with no view of their total portfolio. Fees and risk are often hidden or unexplained. My design hypothesis is that game-like trading cues push beginners into decisions they do not understand.

## 3. Goals

| ID | Goal | Measure (in the prototype) |
| --- | --- | --- |
| G1 | One total first | Home shows the total across asset classes and the split per class |
| G2 | Fees and risk before confirming | Every order shows a fee bill; assets above the user's risk profile are marked |
| G3 | Slow risky decisions | Crypto and assets above profile need explicit confirmations |
| G4 | Habit over chasing prices | Auto-invest is promoted on Home; its projection shows a range including a possible loss |
| G5 | Honest states | Funds stay *Diproses* until the next NAV; failed orders say why and that no money was taken |
| G6 | Portfolio proof | Fintech UX decisions informed by my four years designing PNM fintech apps; no PNM data or affiliation |

**Non-goals:** real trading, KYC, bank integration, market data feeds, investment advice.

## 4. Users
- **Beginner investors (assumed 22–35, not researched):** small, regular amounts; afraid of hidden fees. This is the primary segment.
- **Intermediate investors (secondary):** served by G1, one total across asset classes; the added friction targets beginners.

Short phone sessions: check the total, add a little, set a monthly plan.

## 5. Scope and requirements

Status: ✅ built and live.

| ID | Requirement | Accepted when | Priority | Status |
| --- | --- | --- | --- | --- |
| F01 | Risk quiz | Short quiz sets a profile; assets above it are marked | Must | ✅ |
| F02 | Home total | Balance card across classes, weekly bars, auto-invest card | Must | ✅ |
| F03 | Explore | Assets per class, watchlist | Must | ✅ |
| F04 | Asset detail | Scrubbable chart, summary, risk label | Must | ✅ |
| F05 | Order with fee bill | Buy/sell (sell as outline); fee bill before confirm; formatted inputs | Must | ✅ |
| F06 | Risk confirmations | Each risk on a buy order needs its own tick before the buy button unlocks: crypto (past drawdown), above the risk profile, and a large order (over 25% of portfolio plus cash). Crypto above a Moderat profile therefore needs two | Must | ✅ |
| F07 | Balance top-up | A large amount shows the top-up path | Should | ✅ |
| F08 | Pending and history | Fund orders *Diproses* until NAV (simulated); history filters *Berhasil / Diproses / Gagal* | Must | ✅ |
| F09 | Auto-invest | Create a plan; 5-year projection range changes with the asset | Must | ✅ |
| F10 | Theme and demo | Light and dark mode; undo toast; reset from Profile; state in `localStorage` | Should | ✅ |

## 6. Quality
- Mobile app in a 390px phone frame on desktop, full screen on phones; UI in Indonesian.
- Red and green only for price movement; tabular numbers; sticky order actions; deltas always show a period.
- Contrast AA; touch targets ≥ 40–44px; reduced motion respected.
- All companies, tickers and prices are fictional; projections labelled illustrations. Labelled "Concept project by Raka Ammarputra · sample data". Real investing apps are category references only.

## 7. If launched: hypotheses and risks
- **Regulatory risk:** stocks, funds, gold and crypto fall under different Indonesian regulators (OJK, Bappebti). Licensing and partners would shape the real product and may split it.
- **Metrics (no baselines yet):** share of users with an active auto-invest plan after 90 days; orders cancelled at the fee bill; support tickets about unexpected fees.
- **Riskiest assumption:** friction on risky orders builds trust rather than driving users to faster apps.

## 7b. Open questions (what I would test next)
- Do beginners read the fee bill, or only the button? Would one "you pay" line be enough?
- Does the second crypto confirmation slow people down, or train them to tick boxes?
- Is a projection range with a possible loss reassuring or discouraging for someone starting with Rp 100.000 a month?

## 8. If built for real (ideas, not commitments)
KYC and account opening, licensed broker and custodian partners, real market data, tax summaries, goal-based plans.

## 9. Links
[README](README.md) · [PRODUCT](PRODUCT.md) · [DESIGN](DESIGN.md)
