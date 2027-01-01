---
title: "An iPhone Duo: open, half-folded, closed"
status: done
tags: [component]
updated: 2026-12-31
---

## Goal
Show an app on Apple's foldable, the iPhone Duo, as people see it: open, half-folded like a book,
or closed – and at an angle, like every other device.

## Delivered
`device="duo"`, measured from Apple's dimensional drawing of the iPhone Duo:
- **Open**, 164.6 × 117.8 mm: the inner screen, 951 × 669 points (drawn at 3x and scaled to its 2670 × 1878 pixels), in a
  3.45 mm bezel with corners of about 8 mm, across two halves on a hinge down the middle; its
  camera under the glass.
- **Half** (`fold="half"`, or `--frame-fold` for any angle): each half turns about the hinge by
  half of the fold: two flat plates with a spine between them outside, set in at 90 degrees and out past them near
  shut, the screen bending
  round the hinge in a small arc (since #26), with its own sides; `--frame-fold` animates, and `scroll="unfold"` opens it on scroll.
- **Closed**, 84.1 mm wide: the outer screen, 466 × 678 points, 4.13 mm from the hinge on the left,
  with the camera in a 6 mm hole near the top right; `slot="cover"` for its picture, the inner one
  if none.
- No Dynamic Island and no home indicator: the status bar is a column at the top right, the clock
  and Wi-Fi in a ring, as Apple's pictures show it.
- Buttons from the drawing on the right half: volume on the top, the side button and Camera
  Control on the right side. Depth 5.2 mm open, 11.3 mm closed.
- `frames-capture`: `device: "duo"`, inner or `screen: "outer"`; on either, a strip of 84 points down
  the right for the status column, and nothing across the top or bottom.
- The showcase: `/duo/`, a card, the menu, the playground with a fold slider.

Left out on purpose: a live page on an open Duo (it would need the page twice, one per half); the
camera bump and the back. The demo app has no layout for the inner screen's width – see
[demo-ipad-layout](../demo-ipad-layout.md).

![Duo page](duo.jpg) ![Duo page, phone, dark](duo-mobile-dark.jpg)
