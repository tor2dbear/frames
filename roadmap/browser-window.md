---
title: "A browser window with an address bar"
status: cancelled
tags: [component]
updated: 2026-12-15
---

## Cancelled
Decided against on 2026-12-15. `device="window"` – a neutral window with three dots and a title –
already shows a site, and is what Margin's pages and the showcase use. Nobody asked for an address
bar: it was an agent's idea, written into the first pucks on 2026-12-02 and carried forward since.
Kept as history; reopen it if a page comes to need one.

## Goal
Show a site as it looks in a browser, not only in a generic window: the window with an address bar
showing the page's address.

## Research
- `device="browser"`: the window's title bar, with an address bar under it or in it. The address
  belongs to the frame, not the screenshot – an attribute (`url`?) – so one picture fits any
  address, and the window's `viewport` and `frames-capture`'s window shot apply as they are.
- Neutral, as the window is: not any one browser's chrome. Perhaps back, forward and reload as
  plain glyphs, and the address in a rounded field.
- The title bar's size already follows the window's width (`clamp()` with `cqw`); the address bar
  should too.
- A showcase page of its own, a card and a menu link, like every device.

## Open questions
- Which page needs it first?
- `url` or `address`? And the title: a tab with the page's title, or none?
