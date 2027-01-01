# frames

A phone, a tablet, a foldable, a window and a detail, as one web component. The frame draws everything that belongs to the
device – the bezel, the status bar, the Dynamic Island, the home indicator, a window's title bar –
so a screenshot holds the page and nothing else, and one picture fits any frame.

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/tor2dbear/frames@v0.7.0/frames.js"></script>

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

<device-frame device="tablet" orientation="landscape">
  <img src="tablet.png" width="2420" height="1668" alt="…">
</device-frame>

<device-frame device="duo" fold="half">
  <img src="inner.png" width="1902" height="1338" alt="…">
</device-frame>

<device-frame device="detail" crop="0 246 786 206">
  <img src="list-light.png" width="786" height="1704" alt="…">
</device-frame>
```

No build step and no dependencies: one file, for any page. **See it at [frames.tor2dbear.com](https://frames.tor2dbear.com)** (`index.html`), with a page for each device and a playground.

## The component

| Attribute  | |
| --- | --- |
| `device`   | `phone` (default), `tablet` (see [An iPad](#an-ipad)), `duo` (see [An iPhone Duo](#an-iphone-duo)), `window` or `detail` (see [A detail](#a-detail)) |
| `orientation` | the tablet's: `portrait` (default) or `landscape` |
| `fold`     | the Duo's: `open` (default), `half` or `closed` |
| `crop`     | a detail's part of the picture: `x y width height`, in the file's pixels |
| `src`      | a page to show live, instead of the element's children |
| `viewport` | the live page's size in CSS pixels. A phone's is `393x764`, the screen between the status bar and the home indicator; a tablet's `834x1166`, or `1210x790` lying; a window's `1280x800` |
| `time`     | the status bar's clock, `9:41` by default |
| `ink`      | the status bar's colour: `auto` follows `prefers-color-scheme`, or `black`, `white` |
| `title`    | the window's title; for a live page, also the iframe's accessible name |
| `date`     | the tablet's date beside its clock, `Tue 9 Jan` by default |
| `battery`  | the Duo's battery, `0` to `100`, in its ring: full by default, red at 20 or below |
| `finish`   | the phone's or the tablet's metal: `black` (default), `natural`, `white`, `desert`, `purple` or `gold` |
| `glare`    | `off` leaves the glass without its faint reflection |
| `island`   | the Dynamic Island: an iPhone 18 Pro's by default (92 × 35 points), `wide` for the earlier one (125 × 37) |
| `tilt`     | a pose: `left`, `right` or `back` (see [Tilted](#tilted)) |
| `scroll`   | `rise` or `turn`: the pose moves as the page scrolls (see [On scroll](#on-scroll)); on a Duo, also `unfold` |

| Custom property | |
| --- | --- |
| `--frame-width`  | the frame's width: `18rem` for a phone, `min(100%, 30rem)` for a tablet (`42rem` lying), `100%` for a window, `min(100%, 24rem)` for a detail. Everything else scales with it |
| `--frame-radius` | a detail's corners; by default they scale with its width |
| `--frame-shadow` | an extra `box-shadow` behind a flat device, none by default (see [the shadow](#the-shadow)) |
| `--frame-screen` | the screen behind a live page's status bar, or behind a detail |

`::part(device)`, `::part(screen)`, `::part(bar)` and `::part(page)` reach inside for anything else.

The status bar's icons are slots, `signal`, `wifi` and `battery`, each with iOS's own as its
default. A page can put its own icon in any of them, drawn in that icon's place, in the status
bar's colour when it uses `currentColor`; `time` sets the clock:

```html
<device-frame time="8:15">
  <img src="list.png" alt="…">
  <svg slot="wifi" viewBox="0 0 12 12" aria-hidden="true">…an RSS icon…</svg>
</device-frame>
```

### An iPad

`device="tablet"` is an 11-inch iPad Pro: a 834 × 1210 point screen with corners of about 6 mm, in
a bezel of 8.7 mm with the front camera on its long side, after Apple's dimensional drawing. Its
status bar has the clock and the date at the left (`time`, `date`) and Wi-Fi and the battery at the
right; a Wi-Fi iPad shows no signal, and `slot="signal"` gives one. `orientation="landscape"` lays
it on its side, turned a quarter to the left: 1210 × 834, the camera at the top, the top button on
the left and the volume buttons on the top. Tilted, it is a solid like the phone, 5.3 mm deep, with
its buttons on its sides.

```html
<device-frame device="tablet" orientation="landscape" date="Fri 5 Dec">
  <picture>
    <source srcset="tablet-dark.png" media="(prefers-color-scheme: dark)">
    <img src="tablet-light.png" width="2420" height="1668" alt="…">
  </picture>
</device-frame>
```

### An iPhone Duo

`device="duo"` is Apple's foldable, measured from its dimensional drawing. Open, it is 164.6 ×
117.8 mm, and its inner screen, 951 × 669 points, runs across two halves on a hinge down the
middle; its camera is under the glass. Closed, it is 84.1 mm wide, the hinge on the left, and
shows its outer screen, 466 × 678 points, with the camera in a hole near the top right. It has no
Dynamic Island and no home indicator: the status bar is a column down the right – the clock, and
under it Wi-Fi inside a ring that is the battery, under the camera when closed; `battery` sets its
level, 0 to 100, red with its number at 20 or below. The volume buttons are on the top of the right
half, the side button and Camera Control on its right side.

The status icons, the Duo's ring among them, are drawn for frames, not Apple's own: Apple's glyphs
are licensed for its platforms and can't be handed out with the component. A page can put in a
glyph of its own, Apple's included if its use is within Apple's licence, with `slot="wifi"`,
`slot="battery"` (the Duo's ring) or `slot="signal"`.

`fold` is its state: `open`, `half` (folded to 90 degrees, standing open like a book) or `closed`;
`--frame-fold` on the element sets any angle, `180deg` flat. Each half turns about the hinge by
half of the fold: two flat plates on a hinge, as on the Duo, the screen bending round it in a
small arc, and outside it a spine, most of the two plates' depth wide, between their square ends
that stays put as they turn – set in at 90 degrees, out past them near shut. The poses, the
scroll and the shadow apply on top. `--frame-fold` is a registered angle, so
`transition: --frame-fold 0.8s` folds and unfolds it smoothly when `fold` changes, from closed
as well, and `scroll="unfold"` opens it as it comes up the page and lays it flat by the middle –
whatever its `fold` – with `--frame-scroll-angle` (45deg by default) how far each half starts
turned; without scroll timelines, or for anyone who prefers reduced motion, it stays at its own
fold. Put a transition in a `prefers-reduced-motion: no-preference` rule likewise. The inner
picture is the element's own; a closed Duo shows a picture with `slot="cover"`, or else the inner
one.

```html
<device-frame device="duo" fold="half" style="--frame-tilt-x: 12deg">
  <picture>
    <source srcset="duo-dark.png" media="(prefers-color-scheme: dark)">
    <img src="duo-light.png" width="1902" height="1338" alt="…">
  </picture>
  <img slot="cover" src="duo-outer.png" width="932" height="1356" alt="…">
</device-frame>
```

Open, the picture is drawn in each half from the one the page shows – the dark one in dark mode –
while the element's own stays in the page, unseen, for its alt text. It must be an `<img>` or a
`<picture>` directly in the element, and not use `sizes="auto"`: unseen, it would pick the
smallest source. A live page (`src`) is for a
closed Duo only: an open one would need it twice. It is laid out left of the strip down the right,
382 × 678 by default: in an iframe `env(safe-area-inset-right)` is 0, so a page there can't be told
to keep out of the strip as it is on the device.

On the device, a web app is laid out across the whole screen, 951 or 466 points wide, and iOS
reports the status column as `env(safe-area-inset-right)`, 84: the page's background can run on
under the column while its content keeps out of it with that inset. `frames-capture` gives a Duo
shot the same.

### A detail

`device="detail"` shows a part of a picture, enlarged, in a rounded rectangle with no device round
it: for the one thing a whole-device mockup shows too small to read – a button, a line, a number.
`crop` is the part, `x y width height` in the picture file's own pixels, as an image editor or
Figma shows them; without it, the whole picture. The detail takes the part's shape and scales it to
`--frame-width`.

```html
<device-frame device="detail" crop="0 246 786 206">
  <picture>
    <source srcset="list-dark.png" media="(prefers-color-scheme: dark)">
    <img src="list-light.png" width="786" height="1704" alt="Harbour, high at 06:12, 1.8 m; …">
  </picture>
</device-frame>
```

Use the device's own pictures: light and dark captures of one page have the same size, so one crop
fits both. A capture is twice the size, so a detail stays sharp up to about twice the size the part
has on the device. A detail is posed and shadowed like any frame, with a window's lighter shadow and
no depth. It is always a picture: `src` is ignored. Its alt text should describe the part, not the
whole screen.

### Tilted

A device can be turned, tilted in perspective and slanted, for a mockup that is not a flat
phone standing straight up. `tilt` gives a pose; the custom properties set one, or adjust a
`tilt` in the element's own style.

```html
<device-frame tilt="left">…</device-frame>
<device-frame style="--frame-rotate: -8deg">…</device-frame>
<device-frame device="window" style="--frame-tilt-y: 18deg; --frame-tilt-x: 8deg">…</device-frame>
<device-frame tilt="right" style="--frame-rotate: 0deg">…</device-frame>   <!-- the preset, unturned -->
```

| | |
| --- | --- |
| `tilt="left"`, `"right"` | turned 24° to face left or right, tipped back 6°, and turned 3° in the page |
| `tilt="back"` | leaning back 34°, like a phone propped on a desk |
| `--frame-rotate` | turns the device in the page's plane |
| `--frame-tilt-x` | tips it about its horizontal axis: positive leans the top away |
| `--frame-tilt-y` | turns it about its vertical axis: positive faces it to the right |
| `--frame-skew-x`, `--frame-skew-y` | slants it, as `skewX()` and `skewY()` do |
| `--frame-perspective` | how far away the eye is: `400cqw`, four times the frame's width, so a small frame tilts like a large one; `none` for no foreshortening |
| `--frame-fold` | how far a Duo is open: `180deg` flat, `90deg` with `fold="half"` |
| `--frame-depth` | how deep a tilted phone, tablet or Duo is: `11.5cqw`, an iPhone's depth against its width, or an iPad's, `3cqw` (`2.1cqw` lying); `0` for none. A window or a detail has no depth |
| `--frame-lift` | how far the device stands off the surface its shadow lies on: `0` by default. Higher, and the shadow drops and softens |
| `--frame-light` | where the light comes from: `0deg`, straight above; positive from the left, so the shadow reaches out to the right, and longer |
| `--frame-shadow-color` | the shadow's colour and strength: `rgb(0 0 0 / .45)`; `transparent` for none |
| `--frame-edge` | the hairline round a window or a detail: `rgb(0 0 0 / .12)` in light and `rgb(255 255 255 / .12)` in dark; `transparent` for none. A value you set is used in both: set it inside your own `prefers-color-scheme` query for one each |

Only the device moves. The element keeps its place and size in the page, so nothing around it
shifts. A tilt never makes the device larger: it is moved back until its nearest corner lies in
the page's plane, so perspective only shrinks what turns away, and a tilted device stays within
its box. Turning it in the page (`--frame-rotate`) does reach past the box, as any rotated
rectangle does, and so do a slant and a phone's side: leave those some room. A live page inside
is laid out and scaled just as it is when flat.

#### The shadow

The device stands on a surface, and its shadow lies on it, from its base: a soft, darker contact
shadow where it stands, as wide as the device looks there, and a longer shadow reaching out from
the base; it never rises above the base. Tipping the device back keeps that shadow where it is
and as strong, and spreads it wider and softer, as more of the device comes near the surface. Turning it to the side gives it a soft shadow behind it instead, its own outline on
the side away from where it faces, and nothing under it. Rotating it in the page lengthens the shadow. Where the base is follows from the
angles, so the shadow keeps to it through a scroll's turn too, and it never switches from one
kind of shadow to another. A `box-shadow` would turn and foreshorten with the device like a
sticker. The three properties set it per frame, or for every frame in a section:

```html
<device-frame tilt="left" style="--frame-light: -30deg"></device-frame>   <!-- light from the right -->
<device-frame style="--frame-lift: 2rem"></device-frame>                   <!-- floating a little -->
<section style="--frame-shadow-color: rgb(40 20 0 / .35)">…</section>
```

`--frame-shadow`, the shadow before poses, is still drawn when set, behind a flat device only.

**Sharpness.** A flat frame's transform is a 2D identity – `rotateX(0)` is not a 3D transform to
a browser – so it is not drawn in 3D and looks as it did before poses. A
tilted one is drawn in 3D by the browser, which re-rasterises it at its size on screen; the
component sets no `will-change`, which would fix the resolution at the flat size and soften the
side a tilt brings nearer. The device itself never passes through a filter.

**Depth.** A tilted phone is a solid. Its sides are built in 3D in the device's own pose: a strip
as deep as the phone on each straight side and nine round each corner, each standing on the
front's outline at right angles to it, so they grow smoothly as the phone turns, in true
perspective, and a side turned away is not drawn. Each strip is lit by the way it faces, from
above: the top and the upper corners lighter, the bottom darker. The buttons are pills on the
side, in its plane, with a light edge above and a dark rim on their shadow side. A window is a
picture of a window on a screen and has no depth. Only tilts show depth: a phone turned in the
page's plane has no side to show.

[`demo/tilt.html`](demo/tilt.html) has every property on a slider.

### On scroll

```html
<device-frame scroll="rise">…</device-frame>
<device-frame tilt="left" scroll="turn" style="--frame-scroll-angle: 20deg">…</device-frame>
```

`scroll="rise"` tips the device back as it comes up the page, by `--frame-scroll-angle` (30° by
default), and has it upright by the time it reaches the middle. `scroll="turn"` turns it that far
one way as it comes in and the other way as it leaves. Either adds to the device's pose, so a
`tilt` or the custom properties set where it swings around.

A CSS scroll timeline (`animation-timeline: view()`) drives it, so no script runs while the page
scrolls. Where scroll timelines are missing, and for anyone who prefers reduced motion, the device
keeps its still pose. The animated number is registered with `CSS.registerProperty` as
`--device-frame-swing`, so it moves smoothly instead of jumping.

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
    { name: "tablet", url: "/app/", device: "tablet", orientation: "landscape" },
    { name: "duo", url: "/app/", device: "duo" },                       // or screen: "outer"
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
frame. **A tablet shot** is the same on an 11-inch iPad Pro: 834 × 1210, or 1210 × 834 with
`orientation: "landscape"`, with 24 at the top and 20 at the bottom. **A Duo shot** is its inner
screen, 951 × 669, or with `screen: "outer"` its outer one, 466 × 678 – on either, nothing across
the top or bottom and 84 down the right, where the Duo keeps its status column, so a page that uses
`env(safe-area-inset-right)` stays out from under it. A picture taken some other way should leave
that strip empty too.

## Tests

`npm test`, in Chromium via Playwright: the frame's geometry at two widths, a picture filling the
screen, the status bar's ink in both themes, a live page's scale and place, the window, poses
(the box kept, the turn about the centre, the live page's scale under a pose or a page's own
transform, the shadow falling down the page), and the capture's sizes and insets.

## Roadmap

Plans live as pucks in [`roadmap/`](roadmap/) and show up on the board at
[roadmap.tor2dbear.com](https://roadmap.tor2dbear.com).

## Releases

`package.json`'s `version` is the version. Changes go under `## [Unreleased]` in
[`CHANGELOG.md`](CHANGELOG.md); a release is a pull request of its own that moves them under a new
`## [X.Y.Z]` heading, raises the version, and raises it in the showcase's footers and its CDN
example. A merge to `main` that raises it is tagged and released by CI after the deploy, with that
version's notes. The rules are the shared ones of the tor2dbear repos, vendored in
[`.shared/`](.shared/AGENTS.md) – see [`AGENTS.md`](AGENTS.md).

## The showcase

A few static pages, sharing `site.css` and one menu: the front page (`index.html`: the devices,
and what every device can do – poses, scroll, shadow, the common attributes, `frames-capture`), a
page per device (`phone/`, `tablet/`, `duo/`, `window/`, `detail/`: what it draws and its own attributes) and the playground
(`demo/tilt.html`, with a choice of device). A new device gets a page of its own, a card on the
front page and a link in the menu of every page. The footer of every page names the version: bump
it with `package.json`.

The pages are deployed to frames.tor2dbear.com by `.github/workflows/test.yml`
on a push to `main`, once the tests pass (`wrangler.jsonc`; `.assetsignore` keeps the tests and
the tooling out of what is served). The repo needs the secrets `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID`; without them the deploy says so and skips. Locally: any static server at
the repo root, e.g. `npx serve .`.
