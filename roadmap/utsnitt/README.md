---
title: "A detail: part of a screenshot, enlarged, without the device"
status: now
tags: [component]
updated: 2026-12-05
order: 1
---

## Goal
A landing page often wants to show one thing on the screen – a button, a line of text, a number –
that is too small to read in a whole-device mockup. A detail shows that part of the screenshot
enlarged, on its own: a rounded rectangle, no device around it. It can sit next to a full mockup or
stand alone.

## Research
- **A device of its own:** `device="detail"` – no bezel, no status bar, a rounded rectangle with the
  frame's shadow. It then gets the poses, `scroll` and the shadow model for free, and a showcase
  page like the other devices.
- **Which part:** `crop="x y w h"` in the picture file's own pixels, as an image editor or Figma
  shows them, so it is read off the file, not worked out. The frame takes that shape and scales it
  to `--frame-width`.
  ```html
  <device-frame device="detail" crop="40 420 700 260">
    <picture>…the same list-light.png / list-dark.png…</picture>
  </device-frame>
  ```
- **Sharpness:** screenshots are taken at twice the size, so a detail stays sharp up to its pixels'
  own size; a larger detail needs a larger capture. The README should say so.
- **Dark mode:** the same `<picture>` with a dark source; both captures have the same layout, so
  one crop fits both.
- **Live pages (`src`):** left out; a crop of a live page would load it a second time.
- **Accessibility:** the picture's alt text should describe the detail, not the whole screen.

## In this change
`device="detail"` with `crop`, `--frame-radius`, a page on the showcase (`/detail/`), a card on the
front page, the playground, README, tests. Corners scale with the width; a thin border like the
window's, and the window's lighter shadow.

![Detail page](detail.jpg) ![Detail page, phone, dark](detail-mobile-dark.jpg)

## Open questions
- Where is it needed first? Not known yet.
