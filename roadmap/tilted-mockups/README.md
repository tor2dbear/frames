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

## To check on a real iPhone and in Safari
- Text and the screenshot are sharp on a tilted frame (Safari rasterises 3D layers its own way).
- A live page's iframe stays clipped by the screen's rounded corners when tilted
  (`isolation: isolate` handles the flat case).
- The cast shadow's filter costs nothing noticeable when scrolling a page with several frames.
- `backface-visibility: hidden` does not make a frame flicker or vanish at small angles.

## Open questions
- A phone has no thickness: at a strong `--frame-tilt-y` it reads as a card. A side edge in the
  finish's metal, drawn for the turned-away side, would make it an object. Worth it?
- Should `frames-capture` be able to render a posed frame to a single PNG, for places that
  cannot run the component (social cards, README images)?
- Margin's landing page: which pose, and does it want a hover that straightens the phone (that
  would be the first animation, and would need `prefers-reduced-motion`)?
