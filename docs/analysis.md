# Tumbuh: business analysis pack

Concept project by Raka Ammarputra · sample data. This is the analysis behind the [PRD](../PRD.md): who is involved, how a beginner invests today and in Tumbuh, the order and plan lifecycles, the data model, and the business rules. Every rule here is also an automated test in [`src/rules.test.ts`](../src/rules.test.ts) (`npm test`).

All assets, tickers and prices are fictional. Fees are illustrative, not a statement of any real platform's pricing. Section 8 lists what I would validate first.

## 1. Stakeholders

| Stakeholder | Needs from Tumbuh | Pain today (assumed) |
| --- | --- | --- |
| Beginner investor (primary) | One total, plain fees, a calm way to start small | Three apps for stocks, crypto and gold; fees found after the fact |
| Intermediate investor (secondary) | One view across asset classes | Totals spread across apps |
| Broker, custodian, fund manager (external, if launched) | Orders in their format, settlement rules respected | — |
| Regulators: OJK, Bappebti (external, if launched) | Suitability checks, risk disclosure | Different rules per asset class |
| Customer support (if launched) | Fewer tickets about unexpected fees | Fee questions are the most common |

**Who does what in one order**

| Step | Investor | Tumbuh (automatic) | Partner (if launched) |
| --- | --- | --- | --- |
| Take the risk quiz | R | Sets the profile | — |
| Enter the amount | R | Formats it, checks cash and minimum | — |
| Read the fee bill and risk notes | R/A | Builds the bill and the checks | — |
| Confirm | A | Refuses if a check is not ticked | — |
| Execute and settle | I | Records the transaction | R (broker / fund manager) |

## 2. Process: as-is and to-be

**As-is (assumed).** The beginner switches apps, and the cost appears only after the order.

```mermaid
flowchart LR
  A[Hears about an asset<br/>on social media] --> B{Which app<br/>sells it?}
  B --> C[Stock app]
  B --> D[Crypto app]
  B --> E[Gold app]
  C --> F[Buys at once,<br/>sees fees in history]
  D --> F
  E --> F
  F --> G[No single total;<br/>risk never explained]
```

**To-be in Tumbuh.** One app and one total. Every order passes the same bill and the same checks.

```mermaid
flowchart TB
  subgraph Investor
    I1([Risk quiz]) --> I2[Home: one total,<br/>split by class]
    I2 --> I3[Explore: assets above<br/>my profile are tagged]
    I3 --> I4[Enter amount]
    I6[Tick each risk note] --> I7[Confirm]
  end
  subgraph Tumbuh[Tumbuh, automatic]
    I4 --> T1{Enough cash?<br/>BR-06}
    T1 -- No --> T2[Top-up path]
    T1 -- Yes --> T3[Fee bill<br/>BR-02]
    T3 --> T4{Risk checks<br/>BR-04}
    T4 -- None --> I7
    T4 -- Some --> I6
    I7 --> T5{All ticked?<br/>BR-05}
    T5 -- Yes --> T6{Fund?}
    T6 -- Yes --> T7[Diproses until<br/>next NAV, BR-08]
    T6 -- No --> T8[Berhasil]
  end
  T2 --> I4
```

## 3. Lifecycles

**Transaction**

```mermaid
stateDiagram-v2
  direction LR
  [*] --> Diproses: fund order placed
  [*] --> Berhasil: stock, crypto, gold, top-up
  [*] --> Gagal: refused at payment
  Diproses --> Berhasil: next NAV (BR-08)
  Gagal --> [*]: no money taken
  Berhasil --> [*]
```

**Auto-invest plan**

```mermaid
stateDiagram-v2
  direction LR
  [*] --> Active: plan created with a projection range
  Active --> Paused: paused by the investor
  Paused --> Active: resumed
  Active --> [*]: deleted
  Paused --> [*]: deleted
```

## 4. Data model

The portfolio stores holdings and transactions only. Values, the split by class, fees and risk checks are computed in one file ([`logic.ts`](../src/logic.ts)), so the fee on the order screen is the fee in history.

```mermaid
erDiagram
  INVESTOR ||--o{ HOLDING : owns
  INVESTOR ||--o{ TRANSACTION : makes
  INVESTOR ||--o{ PLAN : sets
  ASSET ||--o{ HOLDING : "held as"
  ASSET ||--o{ TRANSACTION : "traded as"
  ASSET ||--o{ PLAN : "bought by"
  INVESTOR {
    string name
    string profile
    number cash
  }
  ASSET {
    string id
    string cls
    int risk
    number price
    string unit
    number min
    number spread
  }
  HOLDING {
    string assetId
    number qty
    number avg
  }
  TRANSACTION {
    string id
    datetime at
    string kind
    number qty
    number amount
    number fee
    string status
    string note
  }
  PLAN {
    string id
    string assetId
    number amount
    string every
    bool active
    date next
  }
```

## 5. Business rules

| ID | Rule | Enforced in | Test |
| --- | --- | --- | --- |
| BR-01 | Home shows one total across classes, and the split per class adds up to it. | `portfolioValue`, `byClass` | ✅ |
| BR-02 | The fee bill is built once per order; the fee shown is the fee charged and recorded in history. Stock: buy 0.15%, sell 0.25% + 0.1% final tax. Crypto: 0.2% + 0.22% tax. Gold: buy–sell spread. Funds: no fee. | `fees`, reducer `ORDER` | ✅ |
| BR-03 | An asset is above the profile when its risk is higher than the profile allows (Konservatif 2, Moderat 3, Agresif 5). | `fitsProfile` | ✅ |
| BR-04 | Each risk on a buy adds one confirmation: crypto (past drawdown), above profile, and an order over 25% of portfolio plus cash. Selling adds none. | `riskChecks` | ✅ |
| BR-05 | A buy with any unacknowledged risk is refused. | reducer `ORDER` | ✅ |
| BR-06 | A buy without enough cash is refused and nothing is taken; the screen offers the top-up path. | reducer `ORDER` | ✅ |
| BR-07 | A sell cannot be larger than the holding. | reducer `ORDER` | ✅ |
| BR-08 | A fund order stays *Diproses* until the next NAV; the units arrive only then. | reducer `ORDER`, `SETTLE` | ✅ |
| BR-09 | The auto-invest projection is a range. The low end follows volatility and may end below what was paid in; the upside is capped at +8% a year above the middle; even the calmest fund gets a ±1% band. | `projection` | ✅ |
| BR-10 | The risk quiz score sets the profile: up to 3 Konservatif, up to 6 Moderat, above that Agresif. | `profileFrom` | ✅ |

Writing these as tests showed that BR-05, BR-06 and BR-07 were only guarded by a disabled button. They are now enforced where the order is recorded, and the acknowledged checks travel with the order.

## 6. User stories

| ID | Story | PRD |
| --- | --- | --- |
| US-01 | As a beginner, I want one total across stocks, crypto, gold and funds, so that I know what I own. | F02 |
| US-02 | As a beginner, I want to know which assets are above my risk profile before I open them, so that I am not surprised later. | F01, F03 |
| US-03 | As a beginner, I want every fee listed before I confirm, so that I never find a cost in history. | F05 |
| US-04 | As a beginner buying crypto, I want to be told how far it has fallen before, so that I only use money I can leave alone. | F06 |
| US-05 | As a beginner, I want a fund order to say it is still being processed, so that I do not think my money has gone. | F08 |
| US-06 | As a beginner, I want a monthly plan with an honest range, so that I build a habit without being sold a dream. | F09 |

**Acceptance criteria for the riskiest stories**

```gherkin
Feature: Slow down risky buys (US-04)
  Scenario: Moderat investor buys Bitcoin
    Given my risk profile is "Moderat"
    And I enter Rp 100.000 of Bitcoin
    Then I see two notes: "Di atas profil risikomu" and "Kripto bisa turun tajam"
    And the buy button stays locked until both are ticked
    When I tick both and confirm
    Then the order is "Berhasil" and the fee in history matches the bill

  Scenario: Not enough cash
    Given my cash is Rp 50.000
    When I enter Rp 200.000 of a stock
    Then the order cannot be confirmed
    And I am offered "Top up" with the missing amount
    And my cash is unchanged

Feature: Honest pending state (US-05)
  Scenario: Buying a mutual fund
    When I buy a fund before the cut-off
    Then the transaction is "Diproses"
    And the units are not in my portfolio yet
    When the next NAV is published
    Then the transaction is "Berhasil" and the units appear
```

## 7. Traceability

| Goal | Requirement | Screen | Rules | Story |
| --- | --- | --- | --- | --- |
| G1 One total first | F02 | Home balance card, allocation | BR-01 | US-01 |
| G2 Fees and risk before confirming | F01, F04, F05 | Explore tags, Asset, Order bill | BR-02, BR-03 | US-02, US-03 |
| G3 Slow risky decisions | F06 | Order: risk notes | BR-04, BR-05 | US-04 |
| G4 Habit over chasing prices | F09 | Auto-invest | BR-09 | US-06 |
| G5 Honest states | F07, F08 | Order, History, Top-up | BR-06, BR-07, BR-08 | US-05 |
| — Profile | F01 | Risk quiz | BR-10 | US-02 |

## 8. Assumptions to validate

| Assumption | Risk if wrong | How I would test it |
| --- | --- | --- |
| Friction on risky buys builds trust | Beginners leave for faster apps | Compare completion and 30-day retention with one vs two notes |
| Beginners read the fee bill | The bill is decoration; fee complaints stay | Eye-tracking or a first-glance test: "what will you pay?" |
| A range that can end below the deposit reassures | People with Rp 100.000 a month give up | Five interviews showing the range with and without the loss case |
| One app can hold all four classes | Licensing (OJK, Bappebti) splits the product | Desk review with a compliance advisor before any build |
