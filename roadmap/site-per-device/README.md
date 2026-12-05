---
title: "The showcase, a page per device"
status: now
tags: [site]
updated: 2026-12-05
order: 6
---

## Goal
frames will get more devices: a tablet, a browser window with an address bar. One long page can't
hold them all. The showcase gets a front page for what every device shares and a page for each
device, so a new one is a new page, a card and a menu link – not a longer page.

## In this change
- **Front page** (`/`): the hero, a card per device, and what every device can do: the poses,
  `scroll`, the shadow, the attributes for every device, `frames-capture`.
- **`/phone/`**: the finishes, a screenshot at three sizes, a live page, the status bar (clock,
  slots, island), the depth when tilted, the iPhone's own attributes.
- **`/window/`**: a screenshot, the title bar at two sizes, a live page, two poses, the window's own
  attributes.
- **Playground** (`/demo/tilt.html`): a choice of device; the depth slider is off for a window.
- **`site.css`** and one menu on every page, with the current page marked.
- **Tests:** every page draws its frames, loads no broken image and nothing from another host;
  every menu link answers; no page scrolls sideways at 390 or 1280 pixels.

## Screenshots
Front page, iPhone, window, playground; front page and iPhone on a phone in dark mode.

![Front page](home.jpg) ![iPhone](phone.jpg) ![Window](window.jpg) ![Playground](playground.jpg)
![Front page, phone, dark](home-mobile-dark.jpg) ![iPhone, phone, dark](phone-mobile-dark.jpg)

## Next
- A tablet or a browser window gets `/<device>/`, a card and a menu link.
- Possibly a page per feature (the shadow, scroll) if the front page grows long.
