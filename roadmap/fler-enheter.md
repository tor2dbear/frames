---
title: "More devices: a tablet"
status: done
tags: [component]
issue: https://github.com/tor2dbear/frames/pull/11
updated: 2026-12-15
---

## Goal
Show a tablet layout or a site as it looks in a browser, not only a phone and a generic window.

## Delivered: the tablet
In tor2dbear/frames#11, released in 0.4.0.

`device="tablet"`, an 11-inch iPad Pro, standing or lying (`orientation="landscape"`):
- 834 × 1210 points, after Apple's dimensional drawing: screen corners of about 6 mm (31 points),
  concentric with the body's, a bezel of 8.7 mm with the front camera on the long side.
- A status bar with the clock and the date (`time`, `date`), Wi-Fi and the battery; no signal on a
  Wi-Fi iPad, unless `slot="signal"` gives one. No Dynamic Island.
- Tilted, a solid 5.3 mm deep (`--frame-depth` 3cqw, 2.1cqw lying), with the top button and the
  volume buttons on its sides – turned a quarter to the left when it lies.
- `frames-capture`: `device: "tablet"` with `orientation`, and an iPad's insets (24 top, 20 bottom).
- The showcase: `/tablet/`, a card on the front page, the menu, the playground.

The phone now takes its geometry from the same custom properties (`--sw`, `--sh`, `--bz`, `--sr`,
`--top`), so a new handheld is a set of numbers, its sides and its buttons.

![iPad page](fler-enheter/tablet.jpg) ![iPad page, phone, dark](fler-enheter/tablet-mobile-dark.jpg)

Left out: an iPad layout for the demo app, a puck of its own
([demo-ipad-layout](demo-ipad-layout.md)). The browser window with an address bar went to a puck
of its own ([browser-window](browser-window.md)) and was then cancelled: the window already shows a
site.
