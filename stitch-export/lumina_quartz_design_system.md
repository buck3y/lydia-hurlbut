---
name: "Lumina Quartz"
description: "An ethereal yet editorial design system inspired by milky quartz, soft amethyst, and rose gold for Reiki crystal healing and oracle card pulling."
---

## Overview

Lumina Quartz is a serene, editorial design system crafted for a modern Reiki crystal healing and oracle card pulling web application. It balances dreamy atmospheric aura gradients with crisp typographic hierarchy and high-contrast readability, avoiding generic mystical clichés in favor of gallery-grade minimalism.

The visual language draws from natural mineral specimens: luminous milky quartz surfaces (`#FBF9FC`), deep and soft amethyst purples (`#503565`, `#A485BB`), and warm rose gold accents (`#C48B82`). Generous whitespace, tactile card depth, and unhurried motion create a distraction-free sanctuary for setting intentions and drawing daily guidance.

## Colors

The palette pairs milky quartz light surfaces with deep amethyst ink for effortless legibility, accented by warm rose gold and soft aura tints.

- **Primary (Amethyst):** Anchors primary actions, active states, and focal typography.
- **Secondary (Rose Gold):** Highlights crystal affinities, subtle borders, and warm interactive accents.
- **Aura Accents:** Mode-agnostic mineral tints (`rose-gold`, `amethyst-glow`, `quartz-mist`, `blush-aura`) used for soft radial aura gradients and decorative card backs.

```yaml
colors:
  rose-gold: "#C48B82"
  amethyst-glow: "#A485BB"
  quartz-mist: "#FAECFF"
  blush-aura: "#FFEDEA"
  light:
    primary: "#503565"
    on-primary: "#FFFFFF"
    primary-container: "#684C7E"
    on-primary-container: "#E3C1FB"
    secondary: "#82524A"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFC0B6"
    on-secondary-container: "#7B4B44"
    tertiary: "#404303"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#575B1B"
    on-tertiary-container: "#CED385"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FBF9FC"
    on-background: "#1B1B1E"
    surface: "#FBF9FC"
    surface-dim: "#DBD9DC"
    surface-bright: "#FBF9FC"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5F3F6"
    surface-container: "#EFEDF0"
    surface-container-high: "#E9E7EA"
    surface-container-highest: "#E3E2E5"
    on-surface: "#1B1B1E"
    surface-variant: "#E9DFEB"
    on-surface-variant: "#4B454E"
    outline: "#7C757E"
    outline-variant: "#CDC3CE"
    inverse-surface: "#303033"
    inverse-on-surface: "#F2F0F3"
    inverse-primary: "#DCBAF4"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#DCBAF4"
    on-primary: "#3F2554"
    primary-container: "#684C7E"
    on-primary-container: "#E3C1FB"
    secondary: "#F6B7AE"
    on-secondary: "#4C251F"
    secondary-container: "#6A3D36"
    on-secondary-container: "#E7AAA0"
    tertiary: "#C7CC7F"
    on-tertiary: "#303300"
    tertiary-container: "#575B1B"
    on-tertiary-container: "#CED385"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#121316"
    on-background: "#E3E2E5"
    surface: "#121316"
    surface-dim: "#121316"
    surface-bright: "#39393B"
    surface-container-lowest: "#0D0E10"
    surface-container-low: "#1B1B1E"
    surface-container: "#1F1F22"
    surface-container-high: "#292A2C"
    surface-container-highest: "#343537"
    on-surface: "#E3E2E5"
    surface-variant: "#4B454E"
    on-surface-variant: "#CDC3CE"
    outline: "#968E98"
    outline-variant: "#4B454E"
    inverse-surface: "#E3E2E5"
    inverse-on-surface: "#303033"
    inverse-primary: "#6F5385"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

A calm, editorial pairing: **Crimson Pro** brings poetic warmth and refined serif proportions to display headings and oracle card titles, while **Commissioner** provides crisp humanist clarity for body guidance, intentions, and controls. **Source Code Pro** is reserved for crystal frequencies and index numerals.

```yaml
typography:
  display-lg:
    fontFamily: "Crimson Pro"
    fontSize: 56px
    fontWeight: 500
    lineHeight: 62px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Crimson Pro"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: -0.25px
  display-md:
    fontFamily: "Crimson Pro"
    fontSize: 42px
    fontWeight: 500
    lineHeight: 48px
    letterSpacing: -0.25px
  display-md-mobile:
    fontFamily: "Crimson Pro"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 34px
    letterSpacing: -0.15px
  headline-lg:
    fontFamily: "Crimson Pro"
    fontSize: 34px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.15px
  headline-lg-mobile:
    fontFamily: "Crimson Pro"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Crimson Pro"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Commissioner"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Commissioner"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 27px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 23px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.5px
```

## Layout & Spacing

Desktop views use a centered **Fixed-Max-Width Grid** (`max-w-7xl` / `1200px` content container) with generous horizontal breathing room and a strict `8px` base rhythm. Mobile views collapse cleanly to a single-column fluid grid with `24px` page margins.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on soft tonal layering (`surface` → `surface-container-low` → `surface-container-lowest`) paired with delicate `1px` `outline-variant` borders and diffused amethyst-tinted ambient shadows (`0 16px 40px -12px rgba(80, 53, 101, 0.10)`). Oracle cards gain subtle physical depth through layered elevation and smooth `translateY` hover lift without harsh drop shadows.

## Shapes

Corner radii evoke smoothly tumbled quartz and classic linen-finish oracle cards—generous and organic without feeling overly bubbly.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 16px
  lg: 24px
  xl: 32px
  full: 9999px
```

## Motion & Micro-interaction

Motion is unhurried, fluid, and calming. Interactive hover states respond gently, while oracle card reveals unfold with a serene deceleration curve. Only `transform` and `opacity` are animated, respecting `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.25, 0.1, 0.25, 1)
  card-hover:
    duration: 320ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  card-reveal:
    duration: 600ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  surface-enter:
    duration: 300ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Calm, grounded, poetic yet clear. Speak like an experienced Reiki practitioner—warm and intentional, never melodramatic or cliché.
- **Capitalisation:** Sentence case for body copy, guidance, and buttons; Title Case for oracle card names and crystal titles.
- **Terminology:** Use "Draw", "Intention", "Crystal", "Resonance", and "Frequency" consistently. Avoid "fortune", "magic", or "destiny".
- **Button and action labels:** Clear verb phrases naming the experience (`Begin a Card Pull`, `Draw Your Card`, `Set Intention`, `Return to Sanctuary`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
