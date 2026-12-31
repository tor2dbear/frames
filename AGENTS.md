# AGENTS.md — frames

> **Shared rules:** this repo follows the tor2dbear shared rules, vendored in
> [`.shared/`](.shared/AGENTS.md). Read `.shared/AGENTS.md` first; this file adds what is
> particular to frames, and `## Local deviations` at the end says where it differs.

A phone, a tablet, a foldable, a window and a detail as one web component, `<device-frame>` (`frames.js`), and
`frames-capture` (`capture.mjs`) for the pictures. Read [`README.md`](README.md) first — it is
the full description of the component, the capture and the showcase. The plan lives as pucks in
[`roadmap/`](roadmap/).

## Principles

- **No build step and no dependencies** for the component: one file, for any page, loaded from a
  CDN by tag (`…/frames@vX.Y.Z/frames.js`). Playwright is an optional peer, only for the capture.
- **The frame draws the device, the picture is only the page.** A screenshot holds the page and
  nothing else, so one picture fits any frame.

## Tests

`npm test`: Node's test runner, with Chromium via Playwright (CI installs `playwright@1.63.0`).
The geometry, the themes, live pages, poses and the capture are tested in a real browser; add or
extend a test for every visible change.

## Releases

The shared rule (`.shared/rules/versioning.md`) applies, with the shared `release` workflow
called from `.github/workflows/test.yml` after the deploy. A release PR also bumps the version
where the showcase names it: the footer of every page (`index.html`, `phone/`, `tablet/`,
`duo/`, `window/`, `detail/`, `demo/tilt.html`) and the CDN example in `README.md` and the front page.

## The showcase

Static pages at the repo root, deployed to frames.tor2dbear.com. A new device gets a page of its
own, a card on the front page and a link in the menu of every page. Because the Worker serves
the repo root (`assets.directory: "."`), every new top-level file or folder that is not meant to
be public goes into `.assetsignore` — the shared fleet check enforces it for `.shared/`,
`AGENTS.md` and `CLAUDE.md`.

## Local deviations

- **Deploy and previews** (`.shared/rules/cloudflare.md`): frames deploys from CI on a push to
  `main` (`.github/workflows/test.yml`); pull requests get no preview URL yet, so a visual change
  is checked locally (`npx serve .`) and shown with screenshots in the PR.
- **No dry-run deploy in the gate** (`.shared/rules/git-and-pr.md`): there is nothing to build — the
  Worker serves the repo root as it is — and `.assetsignore` is checked by the fleet check.
- **Puck frontmatter** (`.shared/rules/roadmap.md`): not validated in the gate yet; the roadmap repo's
  harvest is what catches a malformed puck.
- **wrangler is not in `package.json`**: the package is published as a component with no
  dependencies, so CI pins the major instead (`npx --yes wrangler@4`).
