# Basket and Script Forecaster

A PharmIQ tool for Australian community pharmacy. It estimates the extra sales and profit from:

- **Basket Size Growth:** a larger average transaction.
- **Script Solutions Growth:** adding over-the-counter products to prescription sales.

Setting a custom target also gives a 52-week profit chart and a printable 4-week tracker. It is a goal-setting tool, not an accounting system.

## Run it

Plain HTML, CSS and JavaScript, with no build step and no dependencies. Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8000
```

To deploy, copy `index.html`, `style.css`, `app.js`, `tracker.js` and `brand-identity/` to any static host.

## Data

Figures stay in the browser (`localStorage`) and are not sent anywhere. Only the web fonts load from a third party (Google Fonts).

## Files

| Path | Contents |
|---|---|
| `index.html` | Page, tabs and FAQ |
| `app.js` | Calculators, tabs, FAQ and theme toggle |
| `tracker.js` | Chart, tracker, saving and printing |
| `style.css` | App styles |
| `brand-identity/` | Shared PharmIQ brand kit. Change it in the brand repo, not here |
| `PRODUCT.md`, `DESIGN.md`, `design-system/` | Product and design notes |
