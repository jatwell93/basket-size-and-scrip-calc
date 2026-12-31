# PharmIQ design system: master

<!-- pharmiq-kit:generated
Written by brand-identity/setup.mjs. Re-running setup replaces everything except
the block between app:start and app:end.
-->

**This is an established brand.** Its palette, typefaces and shape rules override any palette, font pairing or style that a design-system search recommends. Use ui-ux-pro-max for UX guidance, patterns, accessibility, charts and stack advice, not to choose a new look. Do not regenerate this file with `--force`.

## Read first

- `DESIGN.md`: registers, colour, type, layout, components, bans.
- `PRODUCT.md`: users, purpose, voice.
- `brand-identity/design-tokens.css`: exact values.

## Fixed choices

| Area | Choice |
|---|---|
| Style | Restrained, surface-led, hairline borders; mint bands for marketing, dark canvas for launches |
| Primary | Teal `#0F766E` |
| Urgency | Amber `#D97706`, scarce |
| Critical | `#DC2626` |
| Ink and surfaces | `#0F172A` on `#FFFFFF`, `#FAFAF9`, `#F5F5F4` (warm greys) |
| Fonts | Atkinson Hyperlegible Next; Fraunces for marketing and worker headlines; Source Code Pro |
| Radius | 6px controls, 12px cards |
| Controls | 36px, 44px on touch, 48px on scanner flows |
| Icons | Lucide |

## Page overrides

Page files in `pages/` may change layout and density. They may not change colour, type or radius.

## This app

<!-- app:start -->
**Basket and Script Forecaster**: a single-page forecasting tool in plain HTML, CSS and JavaScript (no framework or build step).

**Register:** Owner product UI (approved). Light first, optional dark mode, no Fraunces.

**Core jobs**

- Estimate the sales and profit effect of a larger average basket, using weekly transactions, average basket and GP%.
- Estimate the effect of adding over-the-counter items to prescription sales, using script sales, script-plus-other sales, average OTC value and GP%.
- Set a custom target in either calculator, and read the FAQ on the dispensary workflow.

**App-specific components**

- Header with logo, tool name, tagline and light/dark toggle.
- Three tabs: Basket Size Growth, Script Solutions Growth, FAQ.
- Input panels with inline validation on the current-state fields.
- Results tables by period: weekly, monthly (4 weeks), yearly (52 weeks).
- Three fixed script scenarios (+2, +4 and +6 points) showing yearly profit uplift.
- Custom target panels, FAQ accordion and disclaimer footer.
- After a custom target: a cumulative 52-week profit chart (single teal series) and a printable 4-week Target/Actual/Variance tracker.

**Approved deviations:** none.
<!-- app:end -->
