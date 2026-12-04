---
title: "Tilted mockups: rotate, tilt and skew a frame"
status: done
tags: [component]
issue: https://github.com/tor2dbear/frames/pull/4
updated: 2026-12-04
order: 5
---

## Goal
Margin's landing page wants playful, tilted mockups instead of straight, flat phones. The frame
should turn, tilt in perspective and slant, and still look like one object: the device, its
screen and its shadow together.

## Delivered
In tor2dbear/frames#4. Screenshots in this folder.

- **Poses:** `tilt="left|right|back"` and `--frame-rotate`, `--frame-tilt-x/-y`,
  `--frame-skew-x/-y`, `--frame-perspective`. Only the device is transformed, so the element keeps
  its box. A tilt is pushed back until its nearest corner lies in the page, so perspective never
  makes it larger than its box.
- **Depth:** `--frame-depth`. A tilted phone is a solid, its sides built in 3D, lit by the way
  they face, with the buttons as pills on the side. A window has none.
- **Scroll:** `scroll="rise|turn"` and `--frame-scroll-angle`, on a CSS scroll timeline. Still
  under reduced motion and where scroll timelines are missing.
- **Shadow:** `--frame-light`, `--frame-lift`, `--frame-shadow-color`. It lies at the device's base;
  tipping back spreads it wider at full strength; a turn casts it behind the device instead, with
  nothing under it.
- **Live pages:** a live page's scale is measured from the untransformed screen, so a pose, or a
  transform on the element or a parent, no longer throws it off.
- **Status bar:** the Dynamic Island is an iPhone 18 Pro's by default (`island="wide"` for the
  earlier one), and its icons are slots (`signal`, `wifi`, `battery`), so Margin can show an RSS icon.
- **Window title bar:** follows the window's width, so it does not crowd a narrow window.
- A slider playground in `demo/tilt.html`.

Follow-ups: [Safari and iPhone check](../tilted-mockups-safari.md),
[posed frames from frames-capture](../capture-posed.md).
