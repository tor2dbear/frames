---
title: "Posed frames as pictures, from frames-capture"
status: inbox
tags: [capture]
updated: 2026-12-04
---

## Goal
Places that cannot run the component – social cards, README images, email – could use a tilted
mockup as a single PNG.

## Research
- `frames-capture` already drives Chromium: it could render a `<device-frame>` with a pose on a
  transparent page and screenshot the element, shadow included, at twice the size.

## Open questions
- Is it needed, and by which page?
