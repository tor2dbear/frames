---
title: "Tilted mockups: rotate, tilt and skew a frame"
status: now
tags: [component]
updated: 2026-12-04
order: 5
---

## Goal
Margin's landing page wants playful, tilted mockups instead of straight, flat phones. The frame
should turn, tilt in perspective and slant, and still look like one object: the device, its
screen and its shadow together.

## In review
`tilt="left|right|back"` and `--frame-rotate`, `--frame-tilt-x/-y`, `--frame-skew-x/-y`,
`--frame-perspective`, `--frame-cast` (tor2dbear/frames#4, branch `claude/tilted-mockups`). Only the device is
transformed, so the element keeps its box; a posed device casts its shadow down the page instead
of carrying a box-shadow; a live page's scale is measured from the untransformed screen. Tested in
Chromium; screenshots in this folder.

Added in the same PR: depth (`--frame-depth`, a tilted phone shows its sides and buttons, swept
with drop-shadows from one silhouette; a window has none) and scroll (`scroll="rise|turn"`, `--frame-scroll-angle`, a CSS
scroll timeline, still under reduced motion). A tilt is pushed back until its nearest corner lies in the page, so
perspective never makes it larger than its box.

## To check on a real iPhone and in Safari
- Text and the screenshot are sharp on a tilted frame (Safari rasterises 3D layers its own way).
- A live page's iframe stays clipped by the screen's rounded corners when tilted
  (`isolation: isolate` handles the flat case).
- The cast shadow's filter costs nothing noticeable when scrolling a page with several frames.
- `backface-visibility: hidden` does not make a frame flicker or vanish at small angles.
- The depth's drop-shadow sweep has smooth edges in Safari too (Chromium needed the silhouette
  drawn inside a slightly larger layer), and stays smooth while scrolling on an iPhone.
- `scroll="rise|turn"` in Safari: check which version first runs scroll timelines (26, as far as
  I know); older ones should keep the
  still pose.

## Open questions
- Should `frames-capture` be able to render a posed frame to a single PNG, for places that
  cannot run the component (social cards, README images)?
- Margin's landing page: which pose, and `rise` or `turn` on scroll?
- A full turn, with a back to the phone and light that moves, is beyond CSS: that would be a
  WebGL component of its own, not this one.
