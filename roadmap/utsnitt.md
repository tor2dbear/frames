---
title: "A zoom: a detail of the screen, enlarged beside the device"
status: next
tags: [component]
updated: 2026-12-05
order: 1
---

## Goal
A landing page often wants to point at one thing on the screen – a button, a line of text, a
number – that is too small to read in a whole-device mockup. A zoom shows that detail enlarged, in
a round or rounded lens beside or in front of the device, so the picture tells both the whole and
the part.

## Research
- **The content:** the same picture the frame shows, cut and scaled (`object-view-box`, or
  `object-position` with a larger `object-fit` size). Screenshots are taken at twice the size, so a
  2× zoom is still sharp; more than that needs a larger capture.
- **Where it points:** in the screenshot's own coordinates – points on a phone (393 × 852), CSS
  pixels in a window's viewport – so the zoom stays on its detail at any `--frame-width`.
- **Markup, one option:**
  ```html
  <device-frame>
    <img src="list.png" …>
    <frame-zoom at="40 210" size="120" scale="2.5" place="right"></frame-zoom>
  </device-frame>
  ```
  A child element, so a frame can have several, and so it follows the frame's pose.
- **In 3D:** on a tilted device the lens could float in front of the screen, lifted towards the
  viewer, with a shadow of its own on the screen – the same depth model as the frame's sides.
  Upright, it can sit beside the device with a thin line or a soft cone to its spot.
- **A live page (`src`):** the iframe can't be copied. A second, scaled iframe would load the page
  twice; leave live pages out of the first version.
- **Accessibility:** the zoom is decorative next to the picture's alt text, unless it has a label
  of its own.

## Open questions
- Round lens, rounded rectangle, or both (`shape=`)?
- Beside the device with a line, or floating over the screen, or both?
- Where is it needed first: Margin's landing page? Which detail?
