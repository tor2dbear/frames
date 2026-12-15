---
title: "The showcase, a page per device"
status: done
tags: [site]
issue: https://github.com/tor2dbear/frames/pull/7
updated: 2026-12-15
order: 6
---

## Goal
frames will get more devices: a tablet, a browser window with an address bar. One long page can't
hold them all. The showcase gets a front page for what every device shares and a page for each
device, so a new one is a new page, a card and a menu link – not a longer page.

## Delivered
In tor2dbear/frames#7. Screenshots in this folder.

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

Since then, the detail (#8) and the iPad (#11) each got their page, card and menu link the same
way; the front page's cards are a 2 × 2 grid.

Left out on purpose: a page per feature (the shadow, scroll). The front page holds them for now; it
can be split if it grows long.
