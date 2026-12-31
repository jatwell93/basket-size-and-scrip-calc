# Product

<!-- impeccable:product-schema 1 -->

<!-- Created once by brand-identity/setup.mjs and then yours to edit. Fill every
TODO, or run `/impeccable init` and answer its questions. -->

## Platform

web

## Stack

Static single page: plain HTML, CSS and JavaScript (`index.html`, `style.css`, `app.js`). No framework, component library, package manifest or build step. Tokens, fonts and base components come from `brand-identity/`; `style.css` holds app styles. Fonts load from Google Fonts. To be hosted on the owner's own website, with `brand-identity/` deployed alongside.

## Users

PharmIQ serves Australian community pharmacy: independent owners, pharmacists, dispensary managers, multi-site operators and pharmacy staff. They work in high-interruption environments, across desktop, tablet, phone and handheld PDT devices.

Basket and Script Forecaster is used by pharmacy owners and managers, about 95% of the time on a laptop or desktop, to set growth targets from their store's weekly figures.

## Product Purpose

Forecasts the sales and profit a pharmacy could gain from a larger average basket, or from adding over-the-counter items to prescription sales, and helps set a target. It is a goal-setting tool, not a financial accounting system.

Success: the user leaves with a target to aim for, having seen how a small change per customer adds up over a year.

## Positioning

PharmIQ turns pharmacy data into timely action that protects margin and compliance. It is plain-spoken infrastructure, not a generic analytics platform.

The known alternative is working it out in Excel. Basket and Script Forecaster does it automatically and shows what a change in each measure adds up to over a year.

## Operating Context

- Flows: enter current weekly figures, calculate scenarios, optionally set a custom target, then print the 4-week tracker or return to enter weekly actuals. After the first calculation, editing a current figure recalculates the results.
- Integrations: none. Figures are typed in by hand.
- Connectivity: calculations run in the browser. Only the web fonts come from a third party.
- Roles: no accounts or permissions.

## Capabilities and Constraints

- Data handling: entered figures are not sent anywhere. Calculator inputs, tracker actuals and the light/dark choice are kept in `localStorage`, in that browser only.
- Limits: no export, saved scenarios or month history. The print view covers the 4-week tracker only. No service worker, so no offline support.

- Tier: Free. Online only; offline use is not needed.

## Brand Commitments

- Name: PharmIQ. Introduce a module as part of PharmIQ. Tiers are **Free** and **Pro**.
- Tagline: "Infrastructure for Choice. Clarity for Growth."
- Personality: authoritative, calm, precise, commercially grounded.
- Voice: confident and plain-spoken. Short, specific, action-oriented UI copy. Australian English.
- Visual system: `DESIGN.md` and `brand-identity/`.
- Anti-references: generic SaaS, sterile corporate healthcare software, consumer gamification, vanity-metric dashboards.

## Evidence on Hand

None. Do not invent numbers or quotes.

## Product Principles

1. Clarity before chrome: the next action is easier to find than the decoration.
2. Respect pharmacy pressure: screens survive interruptions, handheld use and patchy connectivity.
3. Urgency is functional: amber and warning language appear only when the user must act.
4. Data is accountable: counts, dates and money are specific, traceable and easy to compare.
5. Clinical dignity: restrained patterns and familiar controls over novelty.

## Accessibility & Inclusion

WCAG AA or better. Large touch targets, keyboard navigation, visible focus, screen-reader-friendly status text, reduced-motion support, and no state conveyed by colour alone.
