# Changelog

All notable changes to frames. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html); `package.json`'s `version` is the
single source of truth. A merge to `main` that raises it is tagged and released by CI, with the
notes from this file.

## [Unreleased]

### Added
- The iPhone Duo's fold can be animated: `--frame-fold` is a registered angle, so a transition folds
  and unfolds it, and `scroll="unfold"` opens it as it comes up the page.

### Changed
- A folded iPhone Duo is two flat plates on a hinge, as the real phone is: a spine between their
  square ends outside – set in at 90 degrees, out past them near shut – and the screen bending round the hinge in a small arc rather than
  creasing at a line.

### Fixed
- Safari no longer shows light seams along an open iPhone Duo's outer edges.

## [0.7.0] — 2027-01-01

The iPhone Duo measured from a real screenshot, and a battery level in its ring (#24).

### Added
- `battery` on an iPhone Duo: the level in its ring, 0 to 100, red with its number at 20 or below.

### Fixed
- The iPhone Duo's inner screen is 951 × 669 points, as a screenshot from one shows – iOS draws it
  at 3x and scales it to the panel – not 890 × 626; the strip down the right for its status is 84
  points, and the status column 48 in from the edge. `frames-capture` and live pages follow.

## [0.6.0] — 2027-01-01

An iPhone Duo: Apple's foldable, open, half-folded or closed, at any angle, after its dimensional
drawing (#22).

### Added
- `device="duo"`: an iPhone Duo, Apple's foldable, after its dimensional drawing. `fold="open"`,
  `"half"` or `"closed"`, and `--frame-fold` for any angle; the inner screen across both halves,
  the outer screen with `slot="cover"`, and depth, buttons and the poses at every fold.
- `frames-capture` takes Duo shots: `device: "duo"`, its inner screen or, with `screen: "outer"`, its
  outer one, with the strip down the right that the Duo keeps for its status.
- The showcase has a Duo page, `/duo/`, and the playground a Duo with a fold slider.

## [0.5.0] — 2026-12-09

The edge round a window or a detail can be set (#16).

### Added
- **`--frame-edge`** sets the hairline round a window or a detail – lighter, darker or none – where it was fixed at 12 %. Unset, nothing changes.

## [0.4.0] — 2026-12-05

An iPad: an 11-inch iPad Pro, standing or lying, measured from Apple's dimensional drawing (#11).

### Added
- `device="tablet"`: an 11-inch iPad Pro, `orientation="portrait"` or `"landscape"`, with its camera in
  the bezel, the date in its status bar (`date`), and depth and buttons when tilted.
- `frames-capture` takes tablet shots: `device: "tablet"`, with `orientation`, and an iPad's insets.
- The showcase has an iPad page, `/tablet/`, and the playground an iPad.

## [0.3.0] — 2026-12-05

A detail: a part of a screenshot, enlarged, with no device round it (#8); and a showcase page per
device (#7).

### Added
- `device="detail"`: a part of a picture, enlarged, in a rounded rectangle with no device round it.
  `crop="x y width height"` in the file's pixels; `--frame-radius`. Posed and shadowed like any frame.
- The showcase has a page per device, `/detail/` among them, and the playground a choice of device.

### Fixed
- A frame measured while hidden (`display: none`) keeps a valid pose until it is shown.

## [0.2.0] — 2026-12-05

Tilted mockups: a frame can turn, tilt and slant, and still look like one object (#4).

### Added
- **Poses**: `tilt="left|right|back"`, and `--frame-rotate`, `--frame-tilt-x`/`-y`, `--frame-skew-x`/`-y` and `--frame-perspective`. Only the device moves: the element keeps its box, and a tilt never grows larger than it.
- **Depth**: a tilted phone is a solid, its sides and buttons built in 3D and lit by the way they face (`--frame-depth`). A window has none.
- **Scroll**: `scroll="rise"` and `scroll="turn"` move the pose as the page scrolls (`--frame-scroll-angle`), on a CSS scroll timeline. Still under reduced motion.
- **A shadow at the base**: wider as the device tips back, behind it as it turns. `--frame-light`, `--frame-lift` and `--frame-shadow-color` set it.
- **Status bar icons a page can replace**: `<svg slot="wifi">`, `signal` and `battery`.
- `island="wide"` for the earlier, wider Dynamic Island.
- A slider playground, `demo/tilt.html`.

### Changed
- The Dynamic Island is an iPhone 18 Pro's by default, 92 × 35 points.
- The default shadow is drawn at the device's base. `--frame-shadow` still adds a box-shadow behind a flat device, and is `none` by default.
- A window's title bar follows the window's width, so it does not crowd a narrow window.

### Fixed
- A live page is scaled to the screen correctly when the frame, or a parent of it, is transformed.

## [0.1.0] — 2026-12-02

The first version: a phone and a window as one web component, `<device-frame>`, and
`frames-capture` for the pictures, with a showcase at frames.tor2dbear.com.

[Unreleased]: https://github.com/tor2dbear/frames/compare/v0.7.0...HEAD
[0.7.0]: https://github.com/tor2dbear/frames/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/tor2dbear/frames/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/tor2dbear/frames/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/tor2dbear/frames/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/tor2dbear/frames/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/tor2dbear/frames/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/tor2dbear/frames/releases/tag/v0.1.0
