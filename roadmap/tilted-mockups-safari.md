---
title: "Tilted mockups on a real iPhone and in Safari"
status: next
tags: [component]
updated: 2026-12-04
order: 6
---

## Goal
The tilted frames (tor2dbear/frames#4) were built and tested in Chromium only. Check them where
Margin's visitors are, and fix what differs.

## To check
- Text and the screenshot are sharp on a tilted frame (Safari rasterises 3D layers its own way).
- A live page's iframe stays clipped by the screen's rounded corners when tilted
  (`isolation: isolate` handles the flat case).
- `backface-visibility: hidden` does not make a frame flicker or vanish at small angles.
- The sides (some 40 thin 3D strips per phone, `preserve-3d`) meet without seams, and the buttons
  on the side stay hidden when that side is turned away.
- Scrolling with several tilted phones stays smooth on an iPhone, the shadows' blur included.
- `scroll="rise|turn"`: which Safari first runs scroll timelines (26, as far as known); older ones
  should keep the still pose.
- `cos()` and `sin()` in `calc()` (Safari 15.4 and later): without them, a frame should stay flat.
