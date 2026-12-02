# frames

A phone and a window, as one web component. The frame draws everything that belongs to the
device – the bezel, the status bar, the Dynamic Island, the home indicator, a window's title bar –
so a screenshot holds the page and nothing else, and one picture fits any frame.

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/tor2dbear/frames@v0.1.0/frames.js"></script>

<device-frame>
  <picture>
    <source srcset="list-dark.png" media="(prefers-color-scheme: dark)">
    <img src="list-light.png" width="786" height="1704" alt="…">
  </picture>
</device-frame>

<device-frame src="/app/" title="The app, live"></device-frame>

<device-frame device="window" title="Margin">
  <img src="desktop.png" width="2560" height="1600" alt="…">
</device-frame>
```

No build step and no dependencies: one file, for any page. **See it at [frames.tor2dbear.com](https://frames.tor2dbear.com)** (`index.html`), which shows every finish, a few sizes, a live page and a window.

## The component

| Attribute  | |
| --- | --- |
| `device`   | `phone` (default) or `window` |
| `src`      | a page to show live, instead of the element's children |
| `viewport` | the live page's size in CSS pixels. A phone's is `393x764`, the screen between the status bar and the home indicator; a window's `1280x800` |
| `time`     | the status bar's clock, `9:41` by default |
| `ink`      | the status bar's colour: `auto` follows `prefers-color-scheme`, or `black`, `white` |
| `title`    | the window's title; for a live page, also the iframe's accessible name |
| `finish`   | the phone's metal: `black` (default), `natural`, `white`, `desert`, `purple` or `gold` |
| `glare`    | `off` leaves the glass without its faint reflection |

| Custom property | |
| --- | --- |
| `--frame-width`  | the frame's width: `18rem` for a phone, `100%` for a window. Everything else scales with it |
| `--frame-shadow` | the shadow under the device |
| `--frame-screen` | the screen behind a live page's status bar |

`::part(device)`, `::part(screen)`, `::part(bar)` and `::part(page)` reach inside for anything else.

A phone's screen is 393 × 852 points with a Dynamic Island. A picture fills it, cut from the top
if its shape differs. A live page is drawn at its own viewport and scaled to the frame, so it
lays itself out as it does on a phone, and it scrolls.

## Pictures: `frames-capture`

The pictures come from the real page, so they are redrawn rather than kept up by hand.

```bash
npm install --save-dev github:tor2dbear/frames playwright
npx frames-capture frames.config.mjs
```

```js
// frames.config.mjs
export default {
  out: "public/screens",
  serve: "public",                 // or base: "http://localhost:8787"
  shots: [
    { name: "list", url: "/app/#/all", device: "phone" },
    { name: "desktop", url: "/app/", device: "window", viewport: "1280x800" },
  ],
};
```

Each shot is taken in light and dark (`themes` to choose), as `list-light.png` and so on, at
twice the size (`scale`). A `prepare(page, { theme })` function sets the page up first: import
data, open an article, answer the page's own API calls with made-up ones.

**A phone shot is the page as it is on an iPhone.** A desktop browser reports the safe-area
insets as 0, so `env(safe-area-inset-*)` is replaced with the device's own (59 at the top, 34 at
the bottom) in every stylesheet and inline style while the picture is taken. The content then sits
below the status bar and above the home indicator, and the status bar itself is left to the
frame.

## Tests

`npm test`, in Chromium via Playwright: the frame's geometry at two widths, a picture filling the
screen, the status bar's ink in both themes, a live page's scale and place, the window, and the
capture's sizes and insets.

## Roadmap

Plans live as pucks in [`roadmap/`](roadmap/) and show up on the board at
[roadmap.tor2dbear.com](https://roadmap.tor2dbear.com).

## The showcase

`index.html` at the repo root, deployed to frames.tor2dbear.com by `.github/workflows/test.yml`
on a push to `main`, once the tests pass (`wrangler.jsonc`; `.assetsignore` keeps the tests and
the tooling out of what is served). The repo needs the secrets `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID`; without them the deploy says so and skips. Locally: any static server at
the repo root, e.g. `npx serve .`.
