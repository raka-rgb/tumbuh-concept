---
name: Tumbuh
description: Multi-asset investing for first-time investors (mobile, Indonesian). Concept project by Raka Ammarputra · sample data.
colors:
  lime: "#cfe84f"
  lime-ink: "#17301f"
  night-page: "#0a0e08"
  night-bg: "#11170f"
  night-surface: "#1a2217"
  night-surface-2: "#222c1e"
  night-hero: "#212c1c"
  night-line: "#2a3625"
  night-ink: "#e4eee7"
  night-muted: "#93a69b"
  night-tabbar: "#f2f5ec"
  leaf: "#12573f"
  leaf-deep: "#0c432f"
  leaf-soft: "#e1eee4"
  day-bg: "#edf0e9"
  day-surface: "#ffffff"
  day-surface-2: "#e4e9df"
  day-hero: "#17301f"
  day-line: "#dfe5da"
  day-ink: "#12362a"
  day-muted: "#5e6f66"
  up: "#4fd08d"
  down: "#ff7d66"
  up-day: "#2f7d4f"
  down-day: "#b2452e"
  warn: "#ecc46a"
  class-rd: "#4cbc89"
  class-emas: "#e0b245"
  class-saham: "#77a0f0"
  class-kripto: "#e08a52"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Instrument Sans, sans-serif"
    fontSize: "40px"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Bricolage Grotesque, Instrument Sans, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Bricolage Grotesque, Instrument Sans, sans-serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Instrument Sans, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Instrument Sans, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  xs: "3px"
  sm: "12px"
  field: "18px"
  tile: "22px"
  feature: "24px"
  hero: "28px"
  pill: "99px"
spacing:
  xs: "8px"
  sm: "10px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.lime-ink}"
    rounded: "{rounded.pill}"
    height: "52px"
    padding: "0 22px"
  button-primary-day:
    backgroundColor: "{colors.leaf}"
    textColor: "{colors.day-surface}"
    rounded: "{rounded.pill}"
    height: "52px"
  button-outline:
    textColor: "{colors.night-ink}"
    rounded: "{rounded.pill}"
    height: "52px"
  hero-pill-lime:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.lime-ink}"
    rounded: "{rounded.pill}"
    height: "46px"
  balance-card:
    backgroundColor: "{colors.night-hero}"
    textColor: "{colors.night-ink}"
    typography: "{typography.display}"
    rounded: "{rounded.hero}"
    padding: "6px 20px 20px"
  holding-tile:
    backgroundColor: "{colors.night-surface}"
    rounded: "{rounded.tile}"
    padding: "14px"
  holding-tile-best:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.lime-ink}"
  segment-chip:
    textColor: "{colors.night-muted}"
    rounded: "{rounded.pill}"
    height: "34px"
  segment-chip-on:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.lime-ink}"
  tabbar:
    backgroundColor: "{colors.night-tabbar}"
    rounded: "{rounded.pill}"
    padding: "8px"
  tabbar-item-on:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.lime-ink}"
    rounded: "{rounded.pill}"
    height: "52px"
  field:
    backgroundColor: "{colors.night-surface}"
    rounded: "{rounded.field}"
---

# Design System: Tumbuh

## Overview

**Creative North Star: "The Calm Garden"**

Tumbuh is a garden, not a trading floor. A first-time investor should feel their money growing slowly and safely, never pushed. The app opens in an olive night theme (dark by default, a light "day" theme is one switch away in Profil), following the Investoor and Personal Finance references Bos chose: a big rounded balance card with weekly stalk bars and two actions, holdings as two-column tiles, lime pill segments, and a floating tab bar.

Lime is the one "you are here / do this" signal: the main action, the selected segment, the current tab, today's bar and the single best-performing tile. Green and coral are kept strictly for price movement. Numbers that matter are set in Bricolage Grotesque; everything else is Instrument Sans. Sari and Bima, in Raka's cartoon style, appear on onboarding, the auto-invest card, order success and pending states.

**Key Characteristics:**
- Olive night by default; leaf-green day theme as the alternative.
- One lime action per screen; secondary actions are outlines.
- Rounded, soft geometry: 22–28px cards, full pills everywhere you tap.
- Display numerals for balances and holdings, always with a period on deltas.
- Phone frame on desktop with a side note; full screen on phones.

## Colors

Deep olive greens with a single lime highlight, and price colours that only describe movement.

### Primary
- **Rice-Stalk Lime** (lime): primary CTA in the night theme, selected segment, active tab, today's weekly bar, best holding tile, selection highlight. Text on lime is always **Lime Ink** (lime-ink).
- **Leaf Green** (leaf / leaf-deep / leaf-soft): the day theme's primary button and brand fills.

### Neutral (night, default)
- **Night Page** (night-page) behind the phone, **Night Ground** (night-bg) as the screen, **Moss Surface** (night-surface) and **Moss Raised** (night-surface-2) for tiles, rows and fields, **Olive Hero** (night-hero) for the balance card.
- **Pale Leaf Ink** (night-ink) and **Sage Muted** (night-muted) for text; **Night Line** (night-line) for dividers. The tab bar inverts to **Pale Tabbar** (night-tabbar).

### Neutral (day)
- **Day Ground** (day-bg), **White** (day-surface), **Day Raised** (day-surface-2), **Forest Hero** (day-hero) for the balance card, **Deep-Leaf Ink** (day-ink) instead of black, **Day Muted** (day-muted), **Day Line** (day-line).

### Price and status
- **Up** (up / up-day) and **Down** (down / down-day): price movement only. On the balance card gains use #74dc9e and losses #ff9a87.
- **Warn** (warn): pending NAV, confirmations, risk notes.

### Asset classes
- **Reksa Dana** (class-rd), **Emas** (class-emas), **Saham** (class-saham), **Kripto** (class-kripto): allocation bar, legend dots and asset marks only.

### Named Rules
**The One Lime Rule.** Each screen has one lime action. Jual is an outline next to a lime Beli; a gain is green, never lime.

**The Movement-Only Rule.** Green and coral describe price movement and nothing else: not buttons, not brand, not decoration.

## Typography

**Display Font:** Bricolage Grotesque (with Instrument Sans)
**Body Font:** Instrument Sans (with system-ui)

**Character:** A friendly, slightly quirky grotesque for the figures a beginner cares about, paired with a neutral sans that stays out of the way.

### Hierarchy
- **Display** (700, 34–40px, 1–1.05, -0.04em): portfolio total on the balance card, order amounts.
- **Headline** (700, 26px, 1.1, -0.03em): screen titles in the top bar.
- **Title** (700, 19px, 1.2, -0.02em): section headings, holding values, card titles (17–22px range).
- **Body** (400, 15px, 1.5): running text and rows. Tabular numerals for amounts.
- **Label** (600–700, 13px): segments, legends, captions, tab names. Weekday labels are 11px; nothing else goes below 12px.

### Named Rules
**The Display-For-Money Rule.** Bricolage Grotesque is for money and headings only. Labels, buttons and body copy stay in Instrument Sans.

## Layout

On desktop the app sits in a phone frame beside a side note with Bima; below 860px the note hides and below 520px the app fills the screen. Inside, every block shares one 16px edge and groups are 24px apart. Holdings are a two-column grid with 10px gaps; the watchlist is a sideways rail of 132px cards; lists are stacked rows with 8px gaps. The scroll leaves 104px at the bottom for the floating tab bar, and sticky order actions always sit on the real bottom edge, even on short screens.

## Elevation & Depth

Tonal layering, not shadows: raised surfaces are a step lighter than the ground in night mode and white on soft green in day mode. Only floating elements cast.

### Shadow Vocabulary
- **Floating tab bar** (`0 18px 36px -18px rgba(10, 30, 18, .7)`): the bottom navigation pill.
- **Character lift** (`drop-shadow(0 14px 18px rgba(0, 0, 0, .18))`): Bima on the desktop side note.

### Named Rules
**The Tone-Not-Shadow Rule.** Cards and tiles separate by tone. If it does not float above the scroll, it has no shadow.

## Shapes

Soft and round. Full pills for every button, segment, search field, icon button, avatar and the tab bar. Fields, cards, bills and callouts use 18px; holding tiles and the allocation card 22px; feature cards (auto-invest, Sari card) 24px; the balance card and onboarding art 28px. Small data marks (allocation segments, legend squares) use 2–3px. The weekly bars are rounded 12px-wide stalks.

## Components

### Buttons
- **Shape:** full pill, 52px tall.
- **Primary:** lime with lime-ink text in the night theme; leaf green with white text in the day theme. Press sinks 1px.
- **Outline:** transparent with a 1.5px line ring; hover strengthens the ring to muted. Used for Jual and other second choices.
- **Balance-card pills:** 46px; one lime, one translucent white with a soft white ring.

### Chips / Segments
- **Style:** a pill track on the surface colour with 34px pill segments, 13px labels.
- **State:** the chosen segment turns lime with lime-ink text. Chart ranges use the same pattern.

### Cards / Containers
- **Balance card (signature):** olive hero, 28px corners, display-size total, gain line with its period, seven weekly stalk bars (white, today lime) that grow on arrival, and two pill actions.
- **Holding tiles:** 22px, asset mark and sparkline on top, value in the title face; the best performer turns lime.
- **Rows:** 18px corners, 12px 14px padding, lift 2px on hover.
- **Fee bill:** reads like a receipt, line by line, before any order is confirmed.

### Inputs / Fields
- **Style:** 18px fields on the surface colour; amount inputs are formatted as you type; search is a pill.
- **Focus:** visible ring; the caret is lime.

### Navigation
A floating pill tab bar 18px from the screen edges: dark forest in day mode, pale in night mode. Items are 52px circles with icons; the current tab expands to a lime pill that shows its name.

### Risk stalks (signature)
The risk quiz shows five stalks that grow taller with risk, echoing the weekly bars and the allocation stalk.

## Do's and Don'ts

### Do:
- **Do** keep exactly one lime action per screen and make the second choice an outline.
- **Do** name the period on every delta ("+2,4% minggu ini").
- **Do** show the fee bill and an honest downside before money moves.
- **Do** separate surfaces by tone, and keep shadows for the floating tab bar.
- **Do** label every screen "Concept project by Raka Ammarputra · sample data".

### Don't:
- **Don't** use green or coral for anything but price movement, or lime for gains.
- **Don't** add violet, glowing gradients, eyebrow labels above headings, one-sided accent bars or scroll fade-ins.
- **Don't** imitate Ajaib, Tokocrypto or any real platform, use real tickers, or use PNM mascots.
