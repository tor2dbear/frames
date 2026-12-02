---
title: "A window's title without a tooltip"
status: next
tags: [component]
updated: 2026-12-02
order: 10
---

## Goal
The window's title bar takes its text from `title`, which is a global HTML attribute. The browser
therefore shows a tooltip with the title over the whole frame, and assistive technology may read
it as the element's name next to the picture's own alt text. Margin's landing page left its window
untitled for this reason (tor2dbear/margin#47).

## Research
- Read the bar's text from an attribute of the component's own, such as `label`, and keep `title`
  working for a release, with a note in the README.
- A live page's iframe still needs an accessible name. It could take the same attribute.

## Open questions
- `label` or `bar-title`? `label` reads well, but is close to `aria-label`.
