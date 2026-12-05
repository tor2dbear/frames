---
title: "More devices: a tablet, then a browser window"
status: now
tags: [component]
updated: 2026-12-05
---

## Goal
Show a tablet layout or a site as it looks in a browser, not only a phone and a generic window.

## In this change: the tablet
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

## Next: the browser window
- `device="browser"`: the window with an address bar showing the page's address. The address
  belongs to the frame, not the screenshot.

## Open questions
- Which page needs the browser window first?
- iPadOS 18 puts an app's tab bar at the top: should the demo app have an iPad layout of its own?
