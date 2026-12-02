---
title: "More devices: a tablet and a browser window"
status: later
tags: [component]
updated: 2026-12-02
---

## Goal
Show a tablet layout or a site as it looks in a browser, not only a phone and a generic window.

## Research
- `device="tablet"`: an iPad-like frame with its own screen size and radius, scaled by the same
  `--frame-width` rule. `frames-capture` would need the matching viewport and insets.
- `device="browser"`: the window with an address bar showing the page's address. The address
  belongs to the frame, not the screenshot.

## Open questions
- Which one is needed first, and by which page?
