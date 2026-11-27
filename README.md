# Swirl — Black, But Bold

An **original rebuild** of a coffee landing + store ("SWIRL") based on a video
description of a Facebook reel by "Umair Web app developer". No source code,
assets, or design files from the original were used — all code, copy, and
visuals here were written from scratch.

## The signature interaction

**"Stir again"** cycles through five flavors — Espresso → Caramel → Mocha →
Vanilla → Hazelnut → back to Espresso. Each stir changes the whole page theme
(accent, cup liquid color, hero tint, badge), the flavor badge, and which
drinks in the menu are highlighted as matching the current flavor. Flavor
dots under the button jump straight to any flavor. The current flavor is
saved in `localStorage` (`swirl-flavor`).

## Features

- Bilingual EN/AR with a language toggle (saved as `swirl-lang`), full RTL support
- Drinks menu (8 drinks) with prices and flavor matching, beans section (4 bags)
- Cart drawer with quantity +/-, remove, subtotal, and a clearly-labeled
  **demo checkout** that shows a confirmation — no payment is taken
- Story, contact form (email validation), footer with hours and a validated
  newsletter signup
- Responsive with a mobile hamburger nav; espresso cup is pure CSS/SVG with
  animated swirling steam (transform/opacity only)

## Demo data

All menu items, prices, contact details, and hours are **demo data for
demonstration only** — nothing here is a real store or real order.

## Tech

React + TypeScript + Vite + Tailwind CSS v4, `@phosphor-icons/react`.

```bash
npm run build   # tsc + vite build
npm run dev     # local dev server
```
