// frames – device frames for screenshots and live pages, as one web component.
//
//   <script type="module" src="frames.js"></script>
//
//   <device-frame device="phone">
//     <img src="list.png" alt="…">          ← a screenshot, 393 × 852 points
//   </device-frame>
//
//   <device-frame device="phone" src="/app/"></device-frame>     ← a live page
//   <device-frame device="window" title="Margin"><img …></device-frame>
//   <device-frame device="tablet" orientation="landscape"><img …></device-frame>
//   <device-frame device="duo" fold="half"><img …></device-frame>   ← an iPhone Duo, folding
//   <device-frame device="detail" crop="0 246 786 206"><img …></device-frame>  ← a part of a picture
//
// The frame draws everything that belongs to the device rather than to the page – the bezel,
// the status bar, the Dynamic Island, the home indicator, the window's title bar – so a
// screenshot holds the page and nothing else, and one picture fits any frame. Sizes follow the
// frame's own width: give the element a width and the rest scales with it.
//
// Attributes
//   device   "phone" (default), "tablet", "duo", "window" or "detail": a part of a picture,
//            enlarged, in a rounded rectangle with no device round it
//   fold     the Duo's: "open" (default, flat, the inner screen), "half" (folded to 90 degrees, a
//            book standing open) or "closed" (the outer screen). --frame-fold sets any angle
//   orientation  the tablet's: "portrait" (default, 834 × 1210 points) or "landscape" (1210 × 834)
//   crop     the detail's part of the picture: "x y width height", in the picture file's own
//            pixels, as an image editor shows them. The whole picture by default
//   src      a page to show live in the frame, instead of the element's children
//   viewport the live page's size in CSS pixels; phone 393x764 by default (the screen between
//            the status bar and the home indicator), tablet 834x1166 or 1210x790, window 1280x800
//   time     the status bar's clock (phone, tablet), "9:41" by default
//   date     the tablet's date beside its clock, "Tue 9 Jan" by default
//   battery  the Duo's battery, 0 to 100, shown by its ring: full by default, red at 20 or below
//   ink      the status bar's colour: "auto" (default: follows prefers-color-scheme), "black"
//            or "white"
//   title    the window's title; for a live page, also the iframe's accessible name
//   finish   the phone's or the tablet's metal: "black" (default), "natural", "white", "desert", "purple" or "gold"
//   glare    "off" leaves the glass without its faint reflection
//   island   the Dynamic Island: an iPhone 18 Pro's by default, "wide" for the earlier, wider one
//   tilt     a pose: "left", "right" or "back". It sets the --frame-tilt-*, --frame-rotate and
//            --frame-skew-* below, and the element's own style overrides any one of them
//   scroll   "rise" (tipped back coming up the page, upright by its middle) or "turn" (turned
//            one way coming in, the other going out), on top of the pose; on a Duo, "unfold"
//            (folded coming in, flat by the middle of the page). Still for anyone who prefers
//            reduced motion
//
// Slots
//   signal, wifi, battery   the status bar's icons, each replaced by a page's own:
//                           <svg slot="wifi" viewBox="…">…</svg>, drawn in currentColor
//
// Custom properties
//   --frame-width        the element's width (phone 18rem, tablet up to 30rem or 42rem landscape,
//                        window 100%, detail up to 24rem)
//   --frame-radius       a detail's corners: they scale with its width by default
//   --frame-shadow       an extra box-shadow behind a flat device, none by default; it fades as the
//                        device is posed. The shadow itself is the cast one below
//   --frame-screen       the screen behind a live page's status bar (phone, tablet), behind a detail
//   --frame-rotate       turns the device in the page's plane, e.g. -6deg
//   --frame-tilt-x       tips it about its horizontal axis: positive leans the top away
//   --frame-tilt-y       turns it about its vertical axis: positive faces it to the right
//   --frame-skew-x/-y    slants it, as skewX() and skewY() do
//   --frame-perspective  how far away the eye is from a tilted device: 400cqw, four times the
//                        frame's width, by default; none for no foreshortening at all
//   --frame-depth        how deep a tilted phone or tablet is, its sides and buttons shown as it
//                        turns: an iPhone's or an iPad's by default; 0 for none. A window or a
//                        detail has none
//   --frame-fold         how far the Duo is open: 180deg flat, 90deg with fold="half"
//   --frame-scroll-angle how far scroll="rise" or "turn" swings the device: 30deg by default; how
//                        far each half of a Duo turns with scroll="unfold": 45deg, folded to 90
//   --frame-lift         how far the device stands off the surface its shadow lies on: 0 by
//                        default, standing on it. Higher, and the shadow drops and softens
//   --frame-light        where the light comes from: 0deg, straight above, by default; positive
//                        from the left, so the shadow reaches out to the right, longer
//   --frame-shadow-color the shadow's colour and strength: rgb(0 0 0 / .45); transparent for none
//   --frame-edge         the hairline round a window or a detail: rgb(0 0 0 / .12) in light and
//                        rgb(255 255 255 / .12) in dark by default; transparent for none. A value
//                        set is used in both: set it in a prefers-color-scheme query for one each
//
// A pose moves only the picture of the device: the element keeps its place and size in the page,
// and a live page inside is laid out and scaled exactly as it is when flat.

const PHONE = { w: 393, h: 852, bezel: 12, radius: 55, top: 54, bottom: 34 };
// An iPad Pro 11-inch (M4), from Apple's dimensional drawing: a 160.13 × 232.32 mm screen, 834 ×
// 1210 points (0.192 mm a point), in a body of 177.51 × 249.70 mm – a bezel of 8.69 mm, 45 points.
// The screen's corners are about 6 mm, 31 points, and the body's concentric with them, 14.6 mm.
const TABLET = { w: 834, h: 1210, bezel: 45, radius: 31, top: 24, bottom: 20 };
// An iPhone Duo, from Apple's dimensional drawing. Open, 164.60 × 117.80 mm, its inner screen
// 157.7 × 110.9 mm, 951 × 669 points (0.1658 mm a point; iOS draws it at 3x, 2853 × 2007, and scales
// that to the panel's 2670 × 1878 pixels, as a screenshot from one shows), in a bezel of 3.45 mm,
// 20.8 points, with corners of about 8 mm. Closed, 84.10 × 117.80 mm, its outer screen 77.17 ×
// 112.3 mm, 1398 × 2034 pixels: 466 × 678 points (0.1656 mm), 4.13 mm in from the hinge on the
// left and 2.75 mm from the other edges; its camera, in a hole 6.07 mm across, 73.39 mm from the hinge
// near the top right. The inner screen's camera is under the glass, unseen. The right
// half stays put; the left one folds over it.
// The hinge: the screen bends round it over 6 points on each side, in three slices, rather than
// creasing at a line.
const BEND = { width: 6, slices: 3 };
// The hinge's side, in its own plane: the spine between the two plates. Its front is the screen's
// bend; its sides the plates' square ends, from the bend's ends straight back; its back flat, across
// from one plate's end to the other's, at the depth the spine stays at (SPINE). x across from the hinge, z out of the
// screen; each slice of the bend turns --leaf / (slices / 2), the first and last half that.
const bendFront = (k) => {
  const n = BEND.slices, s = `${BEND.width / n} * var(--u)`, L = "var(--leaf)";
  const sum = (f) => Array.from({ length: k }, (_, j) => `${f}(${L} * ${2 * j + 1} / ${2 * n})`).join(" + ") || "0";
  return [`${s} * (${sum("cos")})`, `${s} * (${sum("sin")})`];
};
// The spine stays put as the plates turn about the hinge: its back lies this far behind the screen's
// plane, of the plates' depth, whatever the fold. Flat, that is inside the body, and hidden; folded
// to 90 degrees, set in from the plates' back corners; near shut, out past them – as on the Duo.
const SPINE = 0.45;
// And it is narrower than the plates are deep: this wide, of the depth, centred on the hinge.
const SPINE_W = 0.7;
// How far along the right plate's end, from the screen, the spine meets it – its side or its back,
// whichever comes first – or the whole end, the depth, where the spine is out past the corner.
const spineMeets = () => {
  const [ex, ez] = bendFront(BEND.slices);
  return `max(0px, min(var(--depth), (${SPINE_W / 2} * var(--depth) - ${ex}) / max(sin(var(--leaf)), 0.01), (${ez} + ${SPINE} * var(--depth)) / max(cos(var(--leaf)), 0.01)))`;
};
const capOutline = () => {
  const n = BEND.slices, front = bendFront, [ex, ez] = bendFront(n), t = spineMeets();
  const pt = (x, z) => `calc(var(--zb) + ${x}) calc(var(--zb) + var(--sz) * (${z}))`;
  // Where the spine meets the plate's end; then, past a corner, in to the spine's side; and straight
  // back from there to the spine's back.
  const px = `(${ex} + ${t} * sin(var(--leaf)))`, pz = `(${ez} - ${t} * cos(var(--leaf)))`, sz = `(-${SPINE} * var(--depth))`;
  const qx = `min(${px}, ${SPINE_W / 2} * var(--depth))`;
  const pts = [];
  for (let k = n; k > 0; k--) { const [x, z] = front(k); pts.push(pt(`-1 * ${x}`, z)); }
  for (let k = 0; k <= n; k++) { const [x, z] = front(k); pts.push(pt(x, z)); }
  pts.push(pt(px, pz), pt(qx, pz), pt(qx, sz), pt(`-1 * ${qx}`, sz), pt(`-1 * ${qx}`, pz), pt(`-1 * ${px}`, pz));
  return `polygon(${pts.join(", ")})`;
};
const DUO = {
  // No status bar across the top and no home indicator: the system keeps a strip down the right,
  // 84 points wide, for its status column, and tells a page so: a page is laid out across the whole
  // screen, 951 or 466 wide, with env(safe-area-inset-right) at 84 – its background can run on under
  // the column while its content keeps out of it, as a screenshot from a Duo shows.
  inner: { w: 951, h: 669, bezel: 20.8, radius: 48, top: 0, bottom: 0, right: 84 },
  outer: { w: 466, h: 678, bezel: 16.6, hinge: 8.4, radius: 48, top: 0, bottom: 0, right: 84 },
};

const css = `
:host {
  /* The handheld's geometry, in points: the screen (--sw × --sh, corners --sr), the bezel round it
     (--bz, the metal rim included), the status bar (--top) and the home indicator's strip (--bottom).
     An iPhone's here, an iPad's below. --u is one point at the frame's width. */
  --sw: ${PHONE.w}; --sh: ${PHONE.h}; --bz: ${PHONE.bezel}; --sr: ${PHONE.radius}; --top: ${PHONE.top}; --home-w: 134;
  /* The Duo's own, set here so that none comes in from the page: the closed Duo's wider bezel at the
     hinge, how far each half is turned, and where the island is. */
  --bz-x: 0; --leaf: 0deg; --island-left: 50%;
  --u: calc(100cqw / (var(--sw) + 2 * var(--bz) + var(--bz-x)));
  --ink: #000;
  --frame-screen: #fff;
  --radius: calc((var(--sr) + var(--bz)) * var(--u));
  /* An iPhone is 8.25 mm deep and 71.5 mm wide with its bezel: 11.5 % of the frame's width. A
     default rather than a value of --frame-depth itself, so that one set on a parent still applies. */
  --depth-default: 11.5cqw;
  display: inline-block;
  container-type: inline-size;
  width: var(--frame-width, 18rem);
  vertical-align: top;
  line-height: 0;
}
:host([device="tablet"]) {
  --sw: ${TABLET.w}; --sh: ${TABLET.h}; --bz: ${TABLET.bezel}; --sr: ${TABLET.radius}; --top: ${TABLET.top}; --home-w: 300;
  /* 5.3 mm deep, 177.5 mm wide: 3 % of the width; 2.1 % of the long side. */
  --depth-default: 3cqw;
  width: var(--frame-width, min(100%, 30rem));
}
:host([device="duo"]) {
  --sw: ${DUO.inner.w}; --sh: ${DUO.inner.h}; --bz: ${DUO.inner.bezel}; --sr: ${DUO.inner.radius}; --top: ${DUO.inner.top}; --home-w: 200;
  /* 5.2 mm deep open, 164.6 mm wide. */
  --depth-default: 3.2cqw;
  /* Each half turns about the hinge by half of what the Duo is folded. */
  --leaf: calc((180deg - var(--frame-fold, 180deg)) / 2);
  width: var(--frame-width, min(100%, 36rem));
}
:host([device="duo"][fold="half"]) { --frame-fold: 90deg; }
/* Closed is a fold of 0, so that a transition from closed opens it rather than starting flat. */
:host([device="duo"][fold="closed"]) { --frame-fold: 0deg; }
:host([device="duo"][fold="closed"]) {
  --sw: ${DUO.outer.w}; --sh: ${DUO.outer.h}; --bz: ${DUO.outer.bezel}; --bz-x: ${DUO.outer.hinge}; --sr: ${DUO.outer.radius}; --top: ${DUO.outer.top}; --home-w: 134;
  /* 11.3 mm closed, 84.1 mm wide. */
  --depth-default: 13.4cqw;
  --leaf: 0deg;
  width: var(--frame-width, min(100%, 21rem));
}
:host([device="tablet"][orientation="landscape"]) { --sw: ${TABLET.h}; --sh: ${TABLET.w}; --depth-default: 2.1cqw; width: var(--frame-width, min(100%, 42rem)); }
:host([device="window"]) { width: var(--frame-width, 100%); --radius: clamp(0.35rem, 0.9cqw, 0.6rem); }
:host([device="detail"]) { width: var(--frame-width, min(100%, 24rem)); --radius: var(--frame-radius, clamp(0.4rem, 3.5cqw, 1.1rem)); }
:host([ink="white"]) { --ink: #fff; }
@media (prefers-color-scheme: dark) {
  :host { --frame-screen: #000; }
  :host(:not([ink])), :host([ink="auto"]) { --ink: #fff; }
}
[hidden] { display: none !important; }

/* ——— Pose ———
   The device can be turned, tilted and slanted. Only the device is transformed, never the host,
   so the element keeps its box and nothing around it moves, a page's own transform on the element
   still applies, and the live page's scale is measured from the untransformed screen.
   A flat frame's transform is a 2D identity – rotateX(0) is not a 3D transform to a browser – so
   it is not drawn in 3D and looks as it did before poses. */
:host([tilt="left"])  { --frame-tilt-y: -24deg; --frame-tilt-x: 6deg; --frame-rotate: 3deg; }
:host([tilt="right"]) { --frame-tilt-y: 24deg; --frame-tilt-x: 6deg; --frame-rotate: -3deg; }
:host([tilt="back"])  { --frame-tilt-x: 34deg; }
.stage {
  /* Until the device is measured: a handheld's height, from its geometry. */
  --device-h-default: calc(100cqw * (var(--sh) + 2 * var(--bz)) / (var(--sw) + 2 * var(--bz) + var(--bz-x)));
  position: relative;
  perspective: var(--frame-perspective, 400cqw);
  /* The tilts: the page's, plus what scrolling adds (see Scroll). */
  --tx: calc(var(--frame-tilt-x, 0deg) + var(--swing-x, 0deg));
  --ty: calc(var(--frame-tilt-y, 0deg) + var(--swing-y, 0deg));
  /* How far the nearest corner of a tilted device comes towards the eye: the corners (±w/2, ±h/2)
     turned in the page by r, then by rotateY and rotateX, come forward by
     x (sin r sin x - cos r sin y cos x) + y (cos r sin x + sin r sin y cos x). The pose moves the
     device back that far, so that corner lies in the page's plane: perspective then only ever
     shrinks, and a tilted device is never larger than a flat one, nor wider than its box for it. */
  --r: var(--frame-rotate, 0deg);
  --near-a: calc(sin(var(--r)) * sin(var(--tx)) - cos(var(--r)) * sin(var(--ty)) * cos(var(--tx)));
  --near-b: calc(cos(var(--r)) * sin(var(--tx)) + sin(var(--r)) * sin(var(--ty)) * cos(var(--tx)));
  --near: calc(50cqw * max(var(--near-a), -1 * var(--near-a)) + var(--device-h, var(--device-h-default)) / 2 * max(var(--near-b), -1 * var(--near-b)) + 50cqw * max(sin(var(--leaf)), -1 * sin(var(--leaf))));
  --pose:
    translateZ(calc(var(--near) * -1))
    rotateX(var(--tx)) rotateY(var(--ty))
    rotate(var(--frame-rotate, 0deg))
    skew(var(--frame-skew-x, 0deg), var(--frame-skew-y, 0deg));
  /* 0 for a flat device, 1 once it is turned a few degrees any way. cos() rather than the angles
     themselves: it takes an angle and gives a number, and an angle cannot yet be divided by one
     everywhere. */
  --posed: clamp(0, (1 - cos(var(--tx)) * cos(var(--ty)) * cos(var(--frame-rotate, 0deg)) * cos(var(--frame-skew-x, 0deg)) * cos(var(--frame-skew-y, 0deg)) * cos(var(--leaf))) * 1000, 1);
  /* How deep the phone is drawn: its depth once it is posed, none while it is flat. */
  --depth: calc(var(--frame-depth, var(--depth-default)) * var(--posed));
}
.stage > [part="device"] {
  transform: var(--pose);
  /* No will-change: it would freeze the layer's resolution at its flat size and blur the side that
     a tilt brings nearer. The device has no back to show, so past 90 degrees it is gone rather than
     drawn mirrored. */
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
/* The shadow. The device stands on a surface, and its shadow lies on it, from its base: a soft,
   darker contact shadow where it stands, as wide as the device looks there, and a longer shadow
   reaching out from the base; it never rises above the base. Tipping the device back keeps that
   shadow where it is, as strong, and spreads it wider and softer. Turning it to the side adds a shadow behind it: its
   own outline, in its pose, on the side away from where it faces, soft, and the shadow at its base
   fades out: it stands, it does not lie. Rotating it in the page
   lengthens the shadow. It falls straight down by default, to the side with --frame-light, and
   --frame-lift raises the device off the surface, the shadow dropping and softening with it.
   Where the base is follows from the angles, in CSS, so the shadow keeps to the base through a
   scroll's turn too. Nothing of the device goes through the blur. */
.stage {
  --W: 100cqw;
  --H: var(--device-h, var(--device-h-default));
  --lift: var(--frame-lift, 0rem);
  /* The base: the lowest point of the device, turned in the page by r and tipped by x, below the
     centre. (Perspective moves it by a few per cent, which the blur hides.) */
  --cos-r: max(cos(var(--r)), -1 * cos(var(--r)));
  --sin-r: max(sin(var(--r)), -1 * sin(var(--r)));
  --base-y: calc((var(--H) / 2 * var(--cos-r) + var(--W) / 2 * var(--sin-r)) * cos(var(--tx)));
  --base-w: calc(var(--W) * (0.35 + 0.65 * var(--cos-r)));
  /* How deep the shadow is drawn: from the device's height, but no deeper than a phone's of 18rem –
     a window is far larger than a phone, and its shadow would be a heavy band. */
  --S: min(var(--H), 38rem);
  /* How far the device is rotated in the page, which lengthens the shadow; how far it is tipped
     back or turned, which soften it. */
  --lean: calc(0.6 * var(--sin-r));
  --turn: calc(max(sin(var(--ty)), -1 * sin(var(--ty))) + max(sin(var(--tx)), -1 * sin(var(--tx))));
  /* Tipped back, more of the device lies near the surface: the shadow at its base spreads, 40 per
     cent wider at 35 degrees, and keeps its strength. */
  --tip: max(sin(var(--tx)), -1 * sin(var(--tx)));
  --side: max(sin(var(--ty)), -1 * sin(var(--ty)));
  --spread: calc(1 + 0.7 * var(--tip));
  /* Turned to the side, the device has its shadow behind it, not under it: the shadow at the
     base fades out by about 20 degrees of turn. */
  --at-base: max(0, 1 - 3 * max(sin(var(--ty)), -1 * sin(var(--ty))));
  /* Light from the side comes in low, and casts a longer shadow. */
  --reach: calc((var(--S) * (0.14 + 0.3 * var(--lean)) + var(--lift)) * (1 + 1.5 * max(sin(var(--frame-light, 0deg)), -1 * sin(var(--frame-light, 0deg)))));
}
.flat, .cast { position: absolute; inset: 0; pointer-events: none; }
.flat { border-radius: var(--radius); box-shadow: var(--frame-shadow, none); opacity: calc(1 - var(--posed)); }
.cast { --c: var(--frame-shadow-color, rgb(0 0 0 / .45)); }
/* A window is a picture of a screen, not an object on a desk: a lighter shadow. So is a detail. */
:host([device="window"]) .cast, :host([device="detail"]) .cast { opacity: .6; }
.cast i { position: absolute; left: 50%; top: calc(50% + var(--base-y) + var(--lift)); }
.cast .reach {
  width: calc(var(--base-w) * (1.1 + 0.2 * var(--lean)) * var(--spread));
  height: var(--reach);
  margin-left: calc(var(--base-w) * (1.1 + 0.2 * var(--lean)) * var(--spread) / -2);
  margin-top: calc(var(--reach) * -0.12);
  transform-origin: 50% 0;
  transform: skewX(var(--frame-light, 0deg));
  background: radial-gradient(50% 100% at 50% 0, var(--c), color-mix(in srgb, var(--c) 55%, transparent) 45%, transparent);
  filter: blur(calc(0.3rem + var(--reach) * 0.1 + var(--S) * 0.04 * var(--turn)));
  opacity: calc((1 - 0.35 * var(--side)) * var(--at-base));
}
/* A turned device's shadow behind it: its outline in its pose, moved away from where it faces – by
   a quarter of its height for a quarter turn – very soft, and only as strong as the turn. */
.cast .behind {
  position: absolute;
  inset: 0;
  border-radius: var(--radius);
  background: var(--c);
  transform: translate(calc(sin(var(--ty)) * var(--S) * -0.25), var(--lift)) var(--pose) scale(.92);
  filter: blur(calc(var(--S) * 0.07 + var(--lift) * 0.4));
  opacity: min(0.55, 1.4 * max(sin(var(--ty)), -1 * sin(var(--ty))));
}
.cast { perspective: var(--frame-perspective, 400cqw); }
.cast .contact {
  width: calc(var(--base-w) * 1.02 * var(--spread));
  height: calc(var(--S) * 0.035 + var(--lift) * 0.3);
  margin-left: calc(var(--base-w) * -0.51 * var(--spread));
  margin-top: calc((var(--S) * 0.035 + var(--lift) * 0.3) / -2);
  border-radius: 50%;
  background: var(--c);
  filter: blur(calc(0.15rem + var(--S) * (0.012 + 0.025 * var(--turn)) + var(--lift) * 0.35));
  opacity: calc((0.85 - 0.3 * var(--lean) - 0.35 * var(--side)) * var(--at-base));
}

/* ——— Depth ———
   A tilted phone is a solid: its sides are built in 3D, in a layer that shares the device's pose
   (preserve-3d). Each is a strip as deep as the phone, standing on the front's outline at right
   angles to it: four for the straight sides, nine for each rounded corner. Real transforms, so the
   sides grow smoothly as the phone turns, in true perspective, and a side turned away shows its
   back and is not drawn. Each strip is lit by the way it faces – from above: the top and the upper
   corners lighter, the bottom darker – a little lighter along the front edge, darker towards the
   back. A flat phone has no depth: the strips are 0 deep. A window has none at all: none are drawn.
   Strips are a little longer than their facet, so that neighbours overlap and leave no seam. */
.body { position: absolute; inset: 0; pointer-events: none; transform: var(--pose); transform-style: preserve-3d; }
.body i {
  position: absolute;
  left: calc(var(--x) * var(--u) - var(--len) * var(--u) / 2);
  top: calc(var(--y) * var(--u) - var(--depth) / 2);
  width: calc(var(--len) * var(--u));
  height: var(--depth);
  /* Its facing, from straight up (1) to straight down (0). */
  --lit: calc(0.5 - 0.5 * sin(var(--a)));
  --c: color-mix(in srgb, var(--metal-hi) calc(var(--lit) * 55%), color-mix(in srgb, var(--metal) 60%, var(--metal-lo)));
  background: linear-gradient(var(--c), var(--c) 70%, color-mix(in srgb, var(--c) 70%, #000));
  box-shadow: inset 0 calc(0.4 * var(--u)) 0 color-mix(in srgb, var(--metal-hi) 60%, transparent);
  /* Stand it on its point of the outline, at right angles to the front, facing outwards (--a). */
  transform: translateZ(calc(var(--depth) * -.5)) rotate(calc(var(--a) - 90deg)) rotateX(-90deg);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}

/* A flat phone shows its buttons from the front, standing out past its edge. */
/* Each button on a side (l, r or t, the top), at --at points along it, --len long. */
.btn {
  position: absolute;
  width: calc(3 * var(--u));
  border-radius: calc(1.5 * var(--u));
}
.btn.l, .btn.r { top: calc(var(--at) * var(--u)); height: calc(var(--len) * var(--u)); }
.btn.l { left: calc(-2.2 * var(--u)); background: linear-gradient(90deg, var(--metal-lo), var(--metal-hi) 45%, var(--metal) 75%); }
.btn.r { right: calc(-2.2 * var(--u)); background: linear-gradient(270deg, var(--metal-lo), var(--metal-hi) 45%, var(--metal) 75%); }
.btn.t { top: calc(-2.2 * var(--u)); left: calc(var(--at) * var(--u)); width: calc(var(--len) * var(--u)); height: calc(3 * var(--u)); background: linear-gradient(180deg, var(--metal-lo), var(--metal-hi) 45%, var(--metal) 75%); }
.keys.front { position: absolute; inset: 0; pointer-events: none; transform: var(--pose); opacity: calc(1 - var(--posed)); }
.keys.front .btn { box-shadow: 0 0 calc(0.6 * var(--u)) rgb(0 0 0 / .3); }
/* A tilted phone has them on its sides: each a rounded key in the side's own plane, most of its depth wide – turned a quarter
   about its long axis, out at the edge, halfway back – so perspective shapes it as it shapes the
   side, both ways. Its layer shares the device's pose in 3D (preserve-3d), and a button on a side
   turned away shows its back and is not drawn. Lit from above: a light top edge, and a dark rim
   below and round it, where it stands out from the side. */
.keys.side3d { position: absolute; inset: 0; pointer-events: none; transform: var(--pose); transform-style: preserve-3d; }
.keys.side3d .k {
  position: absolute;
  --kw: calc(var(--depth) * .62);
  width: var(--kw);
  border-radius: calc(var(--kw) * .38);
  background: linear-gradient(90deg, var(--metal-lo), var(--metal) 30%, color-mix(in srgb, var(--metal) 75%, var(--metal-hi)) 55%, var(--metal) 80%, var(--metal-lo));
  box-shadow:
    inset 0 calc(0.6 * var(--u)) 0 color-mix(in srgb, var(--metal-hi) 70%, transparent),
    inset 0 calc(-0.8 * var(--u)) 0 rgb(0 0 0 / .35),
    0 0 0 calc(0.5 * var(--u)) rgb(0 0 0 / .45);
  opacity: var(--posed);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.keys.side3d .k.l, .keys.side3d .k.r { top: calc(var(--at) * var(--u)); height: calc(var(--len) * var(--u)); }
.keys.side3d .k.l { left: calc(-0.8 * var(--u) - var(--kw) / 2); transform: translateZ(calc(var(--depth) * -.5)) rotateY(-90deg); }
.keys.side3d .k.r { right: calc(-0.8 * var(--u) - var(--kw) / 2); transform: translateZ(calc(var(--depth) * -.5)) rotateY(90deg); }
/* On the top side, the same key turned a quarter the other way, about its long axis, lying along it. */
.keys.side3d .k.t {
  top: calc(-0.8 * var(--u) - var(--kw) / 2);
  left: calc(var(--at) * var(--u));
  width: calc(var(--len) * var(--u));
  height: var(--kw);
  background: linear-gradient(180deg, var(--metal-lo), var(--metal) 30%, color-mix(in srgb, var(--metal) 75%, var(--metal-hi)) 55%, var(--metal) 80%, var(--metal-lo));
  transform: translateZ(calc(var(--depth) * -.5)) rotateX(90deg);
}

/* ——— Scroll ———
   scroll="rise": tipped back as it comes up the page, upright once it reaches the middle.
   scroll="turn": turned one way as it comes in, the other as it leaves.
   The pose stays the page's; scrolling adds to it, by up to --frame-scroll-angle. A CSS scroll
   timeline drives it, so no script runs while scrolling. Without scroll timelines, and for anyone
   who asks for reduced motion, the device keeps its still pose. */
:host([scroll="rise"]) .stage { --swing-x: calc(var(--device-frame-swing, 0) * var(--frame-scroll-angle, 30deg)); }
:host([scroll="turn"]) .stage { --swing-y: calc(var(--device-frame-swing, 0) * var(--frame-scroll-angle, 30deg)); }
@keyframes device-frame-rise { from { --device-frame-swing: 1; } to { --device-frame-swing: 0; } }
@keyframes device-frame-turn { from { --device-frame-swing: 1; } to { --device-frame-swing: -1; } }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    :host([scroll="rise"]) .stage { animation: device-frame-rise linear both; animation-timeline: view(); animation-range: entry 0% cover 50%; }
    :host([scroll="turn"]) .stage { animation: device-frame-turn linear both; animation-timeline: view(); animation-range: cover 0% cover 100%; }
    :host([device="duo"][scroll="unfold"]:not([fold="closed"])) .stage { animation: device-frame-rise linear both; animation-timeline: view(); animation-range: entry 0% cover 50%;
      /* Only here: without the timeline, or with reduced motion, the Duo keeps its own fold. */
      --leaf: calc(var(--frame-scroll-angle, 45deg) * var(--device-frame-swing, 0)); }
  }
}

/* ——— Phone ——— */
/* Titanium, in four finishes: a highlight, the metal, and its shade. */
:host { --metal-hi: #6e6e73; --metal: #3a3a3d; --metal-lo: #1c1c1e; }
:host([finish="natural"]) { --metal-hi: #dad6cf; --metal: #a9a49c; --metal-lo: #75716a; }
:host([finish="white"])   { --metal-hi: #f6f4f0; --metal: #dcd9d3; --metal-lo: #b0aca5; }
:host([finish="desert"])  { --metal-hi: #e6cfb5; --metal: #c4a787; --metal-lo: #8c7257; }
:host([finish="purple"])  { --metal-hi: #b9a6d6; --metal: #5b4a73; --metal-lo: #2a2236; }
:host([finish="gold"])    { --metal-hi: #f6e3c2; --metal: #d8bd91; --metal-lo: #9a8160; }
.phone {
  position: relative;
  padding: calc(2.2 * var(--u));
  border-radius: var(--radius);
  /* The rim: light where it turns towards you, darker where it turns away. */
  background: linear-gradient(155deg, var(--metal-hi) 0%, var(--metal) 16%, var(--metal-lo) 48%, var(--metal) 84%, var(--metal-hi) 100%);
  box-shadow:
    /* A fine line of the finish's own highlight round the outside, where the edge catches light. */
    0 0 0 calc(0.5 * var(--u)) color-mix(in srgb, var(--metal-hi) 70%, transparent),
    inset 0 0 0 calc(0.4 * var(--u)) rgb(255 255 255 / .35),
    inset 0 0 0 calc(1 * var(--u)) rgb(0 0 0 / .2);
}
/* The black border round the glass, with the glass's own faint edge on its inside. */
.bezel {
  position: relative;
  padding: calc((var(--bz) - 2.2) * var(--u));
  padding-left: calc((var(--bz) + var(--bz-x) - 2.2) * var(--u));
  border-radius: calc((var(--sr) + var(--bz) - 2.2) * var(--u));
  background: #050506;
  box-shadow: inset 0 0 0 calc(0.6 * var(--u)) #1d1d20;
}
/* The tablet's front camera, in the bezel on its long side: at the top when it lies landscape. */
.cam {
  position: absolute;
  top: calc(50% - 2.5 * var(--u));
  right: calc(((var(--bz) - 2.2) / 2 - 2.5) * var(--u));
  width: calc(5 * var(--u));
  height: calc(5 * var(--u));
  border-radius: 50%;
  background: radial-gradient(circle at 40% 35%, #2f3a6e, #10121f 45%, #000 70%);
  box-shadow: 0 0 0 calc(0.8 * var(--u)) #111114;
}
:host([orientation="landscape"]) .cam { top: calc(((var(--bz) - 2.2) / 2 - 2.5) * var(--u)); right: auto; left: calc(50% - 2.5 * var(--u)); }
.screen {
  position: relative;
  aspect-ratio: var(--sw) / var(--sh);
  border-radius: calc(var(--sr) * var(--u));
  overflow: hidden;
  background: var(--frame-screen);
  /* Clips a child that does not know it is rounded – a video, an iframe – in Safari too. */
  isolation: isolate;
}
/* The screen's picture – on a closed Duo, its cover or, failing that, the inner picture. */
.screen > slot:not([name])::slotted(*), .screen > slot[name="cover"]::slotted(*), .screen > slot > slot::slotted(*) {
  display: block !important;
  width: 100% !important;
  height: 100% !important;
  object-fit: cover;
  object-position: top;
}
.status {
  position: absolute;
  inset: 0 0 auto;
  height: calc(var(--top) * var(--u));
  color: var(--ink);
  pointer-events: none;
  z-index: 2;
}
/* The Dynamic Island: an iPhone 18 Pro's by default, 92 × 35 points 14 below the top of the screen;
   island="wide" for the earlier one, 125 × 37 at 11. The clock and the icons are centred on it. */
:host { --island-w: 92; --island-h: 35; --island-top: 14; }
:host([island="wide"]) { --island-w: 125; --island-h: 37; --island-top: 11; }
.status { --island-mid: calc(var(--island-top) + var(--island-h) / 2); }
.time {
  position: absolute;
  left: 0;
  width: 34%;
  top: calc((var(--island-mid) - 10.5) * var(--u));
  text-align: center;
  font: 600 calc(17 * var(--u)) / 1 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif;
  letter-spacing: -0.02em;
}
.island {
  position: absolute;
  left: var(--island-left);
  top: calc(var(--island-top) * var(--u));
  width: calc(var(--island-w) * var(--u));
  height: calc(var(--island-h) * var(--u));
  margin-left: calc(var(--island-w) / -2 * var(--u));
  border-radius: calc(var(--island-h) / 2 * var(--u));
  /* The front camera behind the glass, at the island's right end: a dark ring, a tinted lens and
     the glint of light on it – small, and only just there, as on the device. */
  background:
    radial-gradient(circle at calc(100% - 19.5 * var(--u)) calc(50% - 1.3 * var(--u)), rgb(150 160 255 / .55) 0, transparent calc(1 * var(--u))),
    radial-gradient(circle at calc(100% - 18.5 * var(--u)) 50%, #2f3a6e 0, #161a33 calc(2.3 * var(--u)), #08080d calc(3.6 * var(--u)), #1a1a20 calc(4.6 * var(--u)), #000 calc(5.6 * var(--u)));
}
/* Light across the glass, faint enough to read through. glare="off" leaves the screen clean. */
.screen::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  background: linear-gradient(118deg, rgb(255 255 255 / .08) 0%, rgb(255 255 255 / .025) 34%, transparent 34.2%);
}
:host([glare="off"]) .screen::after { display: none; }
.icons {
  position: absolute;
  right: 0;
  width: 34%;
  top: calc((var(--island-mid) - 6) * var(--u));
  height: calc(12 * var(--u));
  fill: currentColor;
}
/* Each icon in its own place, which a page can fill with its own: <svg slot="wifi">. A page's icon
   is drawn in the place's box, in the status bar's colour when it uses currentColor. */
.icons > span { position: absolute; top: 0; height: 100%; }
.icons .signal  { left: calc(50% - 46 * var(--u)); width: calc(17.6 * var(--u)); }
.icons .wifi    { left: calc(50% - 20 * var(--u)); width: calc(17 * var(--u)); }
.icons .battery { left: calc(50% + 3 * var(--u)); width: calc(27.3 * var(--u)); }
.icons svg, .icons ::slotted(*) { display: block; width: 100%; height: 100%; }
.home {
  position: absolute;
  left: 50%;
  bottom: calc(8 * var(--u));
  width: calc(var(--home-w) * var(--u));
  height: calc(5 * var(--u));
  margin-left: calc(var(--home-w) / -2 * var(--u));
  border-radius: calc(2.5 * var(--u));
  background: var(--ink);
  z-index: 2;
  pointer-events: none;
}
/* A live page knows nothing of the status bar or the home indicator, so it stands between them. */
.phone .live {
  position: absolute;
  left: 0;
  top: calc(var(--top) * var(--u));
  border: 0;
  transform-origin: 0 0;
}
/* The tablet's status bar: the clock and the date at the left, the icons at the right, both centred
   on the bar; a Wi-Fi iPad shows no signal. */
.clock { position: absolute; left: calc(28 * var(--u)); top: calc((var(--top) / 2 - 6.5) * var(--u)); display: flex; gap: calc(6 * var(--u));
  font: 600 calc(13 * var(--u)) / 1 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif; letter-spacing: -0.01em; }
.clock .time { position: static; width: auto; font: inherit; letter-spacing: inherit; }
.clock .date { font-weight: 500; }
:host([device="tablet"]) .icons { left: auto; right: calc(28 * var(--u)); width: calc(73.9 * var(--u)); top: calc((var(--top) / 2 - 5.5) * var(--u)); height: calc(11 * var(--u)); }
:host([device="tablet"]) .icons .signal  { left: 0; }
:host([device="tablet"]) .icons .wifi    { left: calc(23.6 * var(--u)); }
:host([device="tablet"]) .icons .battery { left: calc(46.6 * var(--u)); }

/* ——— Duo ———
   Closed, the Duo is a handheld like the others: its outer screen, with the front camera in a hole
   near the top right – it has no Dynamic Island – and its buttons on the right side and the top. Open, it is two halves
   on a hinge down the middle, each with its half of the inner screen, its sides and – on the right
   half – its buttons; each turns about the hinge by --leaf, half of how far it is folded, so a
   half-folded Duo stands open like a book. The inner picture is drawn twice, once in each half: the
   element's own picture stays in the page, unseen, for its alt text and to follow the theme. */
/* The Duo's status bar is a column at the top right of either screen, as iOS draws it there: the
   clock, and under it Wi-Fi inside a ring that is the battery; no signal. Closed, the camera's hole – 6 mm
   across – stands above them. Its centre is 48 points in from the right edge, the clock 37 above the
   ring's centre, as a screenshot from a Duo shows. */
:host([device="duo"]) { --col-time: 35; --col-ring: 73; }
:host([device="duo"][fold="closed"]) { --col-time: 90; --col-ring: 126; --island-w: 36; --island-h: 36; --island-top: 27; --island-left: calc((466 - 48) * var(--u)); }
/* Closed, the Duo is square at its hinge, on the left: a band of the metal, 2.5 mm, then 1.6 mm of
   black, and the screen's corners there nearly square. Only its right side is rounded. */
:host([device="duo"][fold="closed"]) .phone { padding-left: calc(15 * var(--u)); border-radius: calc(1.5 * var(--u)) var(--radius) var(--radius) calc(1.5 * var(--u)); }
:host([device="duo"][fold="closed"]) .bezel { padding-left: calc((var(--bz) + var(--bz-x) - 15) * var(--u)); border-radius: calc(1 * var(--u)) calc((var(--sr) + var(--bz) - 2.2) * var(--u)) calc((var(--sr) + var(--bz) - 2.2) * var(--u)) calc(1 * var(--u)); }
:host([device="duo"][fold="closed"]) .screen { border-radius: calc(3 * var(--u)) calc(var(--sr) * var(--u)) calc(var(--sr) * var(--u)) calc(3 * var(--u)); }
:host([device="duo"][fold="closed"]) .flat { border-radius: 0 var(--radius) var(--radius) 0; }
:host([device="duo"]) .time { left: auto; right: calc(48 * var(--u)); width: auto; transform: translateX(50%); top: calc((var(--col-time) - 8) * var(--u)); font-size: calc(16 * var(--u)); }
:host([device="duo"]) .icons { left: auto; right: calc((48 - 20) * var(--u)); top: calc((var(--col-ring) - 20) * var(--u)); width: calc(40 * var(--u)); height: calc(40 * var(--u)); }
:host([device="duo"]) .icons .battery { left: 0; top: 0; width: 100%; height: 100%; }
:host([device="duo"]) .icons .wifi { left: calc(50% - 10.5 * var(--u)); top: calc(50% - 8.5 * var(--u)); width: calc(21 * var(--u)); height: calc(15.2 * var(--u)); }
.duo { position: relative; aspect-ratio: ${DUO.inner.w + 2 * DUO.inner.bezel} / ${DUO.inner.h + 2 * DUO.inner.bezel}; transform-style: preserve-3d; }
.stage > .duo { backface-visibility: visible; -webkit-backface-visibility: visible; }
/* Each side bends round the hinge in slices, each turned a little more than the last, and ends in
   its flat half: turns of half a slice's share at the hinge and into the half, a full share between
   slices, --leaf in all – so the screen folds in a small arc. Each slice is a strip of the screen,
   its bezel and its metal; the halves are two flat plates, and between them the hinge's top and
   bottom sides are one piece each (.cap), the ends of the spine. */
/* One chain: the left side hangs from the right side's first slice, so that every slice overlaps
   its neighbour within one tree – two separate chains left a crack at the hinge. */
.bend { position: absolute; top: 0; bottom: 0; left: 50%; width: 0; transform-style: preserve-3d; }
.seg { position: absolute; top: 0; bottom: 0; width: calc(${BEND.width / BEND.slices} * var(--u)); transform-style: preserve-3d; }
.seg.r { left: 100%; transform-origin: 0 50%; transform: rotateY(calc(var(--leaf) / -${BEND.slices})); }
.seg.l { right: 100%; transform-origin: 100% 50%; transform: rotateY(calc(var(--leaf) / ${BEND.slices})); }
.bend > .seg.r { left: 0; transform: rotateY(calc(var(--leaf) / -${2 * BEND.slices})); }
.leaf { position: absolute; top: 0; bottom: 0; width: calc(${DUO.inner.w / 2 + DUO.inner.bezel - BEND.width} * var(--u)); transform-style: preserve-3d; }
.leaf.l { right: 100%; transform-origin: 100% 50%; transform: rotateY(calc(var(--leaf) / ${2 * BEND.slices})); }
.leaf.r { left: 100%; transform-origin: 0 50%; transform: rotateY(calc(var(--leaf) / -${2 * BEND.slices})); }
.bend .body, .bend .keys { transform: none; }
/* Each slice reaches into its neighbours by 2 points, or 2 pixels on a small frame, where 2 points are
   less than one: the overlap shows the same screen, so it can't be seen, and no seam opens. */
.seg { --ext: max(calc(2 * var(--u)), 2px); }
.sface { position: absolute; top: 0; bottom: 0; left: calc(-1 * var(--ext)); right: calc(-1 * var(--ext)); box-sizing: border-box; padding: calc(2.2 * var(--u)) 0; background: var(--metal);
  backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.sbez { box-sizing: border-box; height: 100%; padding: calc((var(--bz) - 2.2) * var(--u)) 0; background: #050506; box-shadow: inset 0 calc(0.6 * var(--u)) 0 #1d1d20, inset 0 calc(-0.6 * var(--u)) 0 #1d1d20; }
.sscr { position: relative; height: 100%; background: var(--inner, none) var(--frame-screen);
  background-size: calc(var(--iw, ${DUO.inner.w}) * var(--u)) calc(var(--ih, ${DUO.inner.h}) * var(--u));
  background-position: calc((var(--ix, 0) - var(--x0)) * var(--u) + var(--ext)) 0; }
/* The light: no shade in the crease, as on the Duo, but the left half, turned away from the light,
   a little darker as it folds – most at the hinge, fading out towards its outer edge – and the bend
   going from the right half's none to that, slice by slice, so there is no step. */
.sscr::after { content: ""; position: absolute; inset: 0; background: rgb(0 0 0 / calc(.08 * sin(var(--leaf)) * var(--f))); }
.leaf.l .half::after { content: ""; position: absolute; inset: 0; z-index: 3; pointer-events: none;
  background: linear-gradient(to left, rgb(0 0 0 / calc(.08 * sin(var(--leaf)))), rgb(0 0 0 / calc(.035 * sin(var(--leaf)))) 35%, transparent 80%); }
/* A half's sides without the light line along their front edge: seen at a slant, folded, each
   facet's line showed as a step at the corners, and flickered against the face's own edge. */
.bend .body i { box-shadow: none; }
/* The hinge's top and bottom sides: the ends of the spine between the two plates, one flat piece
   each, in the plane of the side. Its front follows the screen round its bend, its sides are the
   plates' square ends, its back runs straight from one plate's back corner to the other's – as on
   the Duo, two plates on a hinge, the body rounding nowhere. A little darker: it sits between them. */
.cap { position: absolute; --zb: calc(20 * var(--u) + 2 * var(--depth)); left: calc(-1 * var(--zb)); width: calc(2 * var(--zb)); height: calc(2 * var(--zb));
  transform-origin: 50% var(--zb); backface-visibility: hidden; -webkit-backface-visibility: hidden; pointer-events: none;
  --c: color-mix(in srgb, var(--metal-hi) calc(var(--lit) * 35%), var(--metal-lo));
  background: var(--c); clip-path: ${capOutline()}; }
/* The plates' ends behind the spine, facing each other across the hinge: seen past the spine
   where it is set in from their backs. Only that far – not up to the screen, where they'd show as a line. */
.pend { position: absolute; top: 0; bottom: 0; width: calc(var(--depth) - ${spineMeets()}); pointer-events: none;
  backface-visibility: hidden; -webkit-backface-visibility: hidden; background: linear-gradient(var(--metal), var(--metal-lo)); }
.leaf.r .pend { left: 0; transform-origin: 0 50%; transform: translateZ(calc(-1 * var(--depth))) rotateY(-90deg); }
.leaf.l .pend { right: 0; transform-origin: 100% 50%; transform: translateZ(calc(-1 * var(--depth))) rotateY(90deg); }
.cap.t { top: calc(-1 * var(--zb)); transform: rotateX(90deg); --lit: 1; --sz: 1; }
.cap.b { top: calc(100% - var(--zb)); transform: rotateX(-90deg); --lit: 0; --sz: -1; }
.face {
  position: absolute;
  inset: 0;
  padding: calc(2.2 * var(--u));
  background: linear-gradient(155deg, var(--metal-hi) 0%, var(--metal) 16%, var(--metal-lo) 48%, var(--metal) 84%, var(--metal-hi) 100%);
  /* A fine ring round its outer edges, as the phone has round its rim: it covers the seam Safari
     leaves where the sides meet the face. Not at the hinge side, where it would draw a line. */
  box-shadow: 0 0 0 calc(0.5 * var(--u)) color-mix(in srgb, var(--metal-hi) 70%, transparent);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.leaf.l .face { border-radius: var(--radius) 0 0 var(--radius); padding-right: 0; background-size: 200% 100%; clip-path: inset(-2px 0 -2px -2px round var(--radius) 0 0 var(--radius)); }
.leaf.r .face { border-radius: 0 var(--radius) var(--radius) 0; padding-left: 0; background-size: 200% 100%; background-position: 100% 0; clip-path: inset(-2px -2px -2px 0 round 0 var(--radius) var(--radius) 0); }
.face .bezel { box-sizing: border-box; height: 100%; padding: calc((var(--bz) - 2.2) * var(--u)); }
/* The glass's edge line round the bezel: not across it at the hinge side, and on to the slices. */
.leaf.l .face .bezel { box-shadow: inset calc(0.6 * var(--u)) 0 0 #1d1d20, inset 0 calc(0.6 * var(--u)) 0 #1d1d20, inset 0 calc(-0.6 * var(--u)) 0 #1d1d20; }
.leaf.r .face .bezel { box-shadow: inset calc(-0.6 * var(--u)) 0 0 #1d1d20, inset 0 calc(0.6 * var(--u)) 0 #1d1d20, inset 0 calc(-0.6 * var(--u)) 0 #1d1d20; }
.leaf.l .face .bezel { padding-right: 0; border-radius: calc((var(--sr) + var(--bz) - 2.2) * var(--u)) 0 0 calc((var(--sr) + var(--bz) - 2.2) * var(--u)); }
.leaf.r .face .bezel { padding-left: 0; border-radius: 0 calc((var(--sr) + var(--bz) - 2.2) * var(--u)) calc((var(--sr) + var(--bz) - 2.2) * var(--u)) 0; }
.half {
  position: relative;
  height: 100%;
  overflow: hidden;
  isolation: isolate;
  background: var(--inner, none) var(--frame-screen);
  /* The picture across both halves as a phone's fills its screen: covering it, from the top, centred
     across. Its size and place in points come from the script, once the picture has loaded. */
  background-size: calc(var(--iw, ${DUO.inner.w}) * var(--u)) calc(var(--ih, ${DUO.inner.h}) * var(--u));
  color: var(--ink);
}
.leaf.l .half { border-radius: calc(var(--sr) * var(--u)) 0 0 calc(var(--sr) * var(--u)); background-position: calc(var(--ix, 0) * var(--u)) 0; }
.leaf.r .half { border-radius: 0 calc(var(--sr) * var(--u)) calc(var(--sr) * var(--u)) 0; background-position: calc((var(--ix, 0) - ${DUO.inner.w / 2 + BEND.width}) * var(--u)) 0; }
/* The crease is the bend's own, in its slices. */
/* No home indicator: the Duo has none, on either screen. */
:host([device="duo"]) .home { display: none; }
/* The picture itself, unseen: it stays in the page for its alt text and its theme. */
.unseen { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

/* ——— Window ——— */
.window {
  position: relative;
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--frame-screen);
  box-shadow: 0 0 0 1px var(--frame-edge, rgb(0 0 0 / .12));
}
/* The title bar follows the window's width between two sizes: as it always was from about 1100px
   wide, down to about 60 % of that for a narrow one, so it does not crowd a small window. */
.bar {
  position: relative;
  height: clamp(1.15rem, 2.8cqw, 1.9rem);
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ebe9e6;
  color: #57544f;
  font: 500 clamp(0.6rem, 1.15cqw, 0.78rem) / 1 -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
  line-height: 1;
}
@media (prefers-color-scheme: dark) {
  .bar { background: #262624; color: #a9a59e; }
  .window, .detail { box-shadow: 0 0 0 1px var(--frame-edge, rgb(255 255 255 / .12)); }
}
/* Three neutral dots: a window, without claiming to be any one system's. */
.dots { position: absolute; left: clamp(0.5rem, 1.2cqw, 0.8rem); top: 50%; display: flex; gap: clamp(0.25rem, 0.6cqw, 0.4rem); transform: translateY(-50%); }
.dots i { width: clamp(0.38rem, 0.9cqw, 0.6rem); height: clamp(0.38rem, 0.9cqw, 0.6rem); border-radius: 50%; background: currentColor; opacity: .35; }
.view { position: relative; overflow: hidden; }
.view > slot:not([name])::slotted(*) { display: block !important; width: 100% !important; height: auto; }
.window .live { position: absolute; left: 0; top: 0; border: 0; transform-origin: 0 0; }

/* ——— Detail ———
   A part of a picture, enlarged: crop="x y w h" in the file's pixels. The box takes the part's
   shape, and the picture is laid out at the box's scale and moved so the part fills it – all in
   percentages of the box, so it scales with --frame-width. The numbers come from the script: the
   crop, and the picture's own size (--iw, --ih). */
.detail {
  position: relative;
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--frame-screen);
  box-shadow: 0 0 0 1px var(--frame-edge, rgb(0 0 0 / .12));
  isolation: isolate;
}
.crop { --x: 0; --y: 0; --w: 1; --h: 1; --iw: 1; --ih: 1; position: relative; overflow: hidden; aspect-ratio: var(--w) / var(--h); }
.crop > slot::slotted(*) {
  position: absolute !important;
  display: block !important;
  max-width: none !important;
  left: calc(var(--x) / var(--w) * -100%);
  top: calc(var(--y) / var(--h) * -100%);
  width: calc(var(--iw) / var(--w) * 100%) !important;
  height: calc(var(--ih) / var(--h) * 100%) !important;
}
`;

// iOS's own shapes: four bars, a fan of three wedges, a battery with its cap. Each is the fallback
// of a slot, so a page can put its own icon in its place.
// A Wi-Fi tablet has no signal: its slot is empty unless a page fills it.
const SIGNAL = `<svg viewBox="0 0 17.6 12"><rect x="0" y="7.5" width="3.2" height="4.5" rx="1"/><rect x="4.8" y="5" width="3.2" height="7" rx="1"/><rect x="9.6" y="2.5" width="3.2" height="9.5" rx="1"/><rect x="14.4" y="0" width="3.2" height="12" rx="1"/></svg>`;
const ICONS = (signal = SIGNAL) => `<span class="icons" aria-hidden="true">
  <span class="signal"><slot name="signal">${signal}</slot></span>
  <span class="wifi"><slot name="wifi"><svg viewBox="0 0 17 12"><path stroke="currentColor" stroke-width=".4" stroke-linejoin="round" d="M8.5 11.6L5.95 9.05A3.6 3.6 0 0 1 11.05 9.05ZM4.82 7.92L3.13 6.23A7.6 7.6 0 0 1 13.87 6.23L12.18 7.92A5.2 5.2 0 0 0 4.82 7.92ZM1.99 5.09L0.44 3.54A11.4 11.4 0 0 1 16.56 3.54L15.01 5.09A9.2 9.2 0 0 0 1.99 5.09Z"/></svg></slot></span>
  <span class="battery"><slot name="battery"><svg viewBox="0 0 27.3 12"><rect x=".5" y=".5" width="24" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".35"/><rect x="2.5" y="2.5" width="20" height="7" rx="1.8"/><path d="M26 4v4c.8-.3 1.3-1.1 1.3-2S26.8 4.3 26 4Z" opacity=".4"/></svg></slot></span>
</span>`;

// The Duo's status: Wi-Fi inside a ring, the ring being the battery – its level a line round the
// top, a row of dots along the bottom – as Apple's pictures and a screenshot from a Duo show it.
// Drawn here, not taken from Apple: their glyphs are theirs. The slots take a page's own, the ring
// with slot="battery".
const DUO_RING = (level) => {
  // The level, 0 to 100: a line from the bottom left round over the top, the rest faint; at 20 or
  // below it turns red and shows its number at the top, where the line leaves room for it. Along
  // the bottom, four dots. Sizes from a screenshot of a Duo.
  const low = level <= 20, track = low ? "M8.11 34.17A18.5 18.5 0 0 1 13.67 2.62M26.33 2.62A18.5 18.5 0 0 1 31.89 34.17" : "M8.11 34.17A18.5 18.5 0 1 1 31.89 34.17";
  return `<svg viewBox="0 0 40 40"><path d="${track}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".28"/>` +
    (level > 0 ? `<path d="M8.11 34.17A18.5 18.5 0 1 1 31.89 34.17" pathLength="100" stroke-dasharray="${level} 100" fill="none" stroke="${low ? "#ff3b30" : "currentColor"}" stroke-width="3" stroke-linecap="round" opacity="${low ? 1 : .7}"/>` : "") +
    `<g><circle cx="10.06" cy="35.60" r="1.7"/><circle cx="16.53" cy="38.17" r="1.7"/><circle cx="23.47" cy="38.17" r="1.7"/><circle cx="29.94" cy="35.60" r="1.7"/></g>` +
    (low ? `<text x="20" y="5.2" text-anchor="middle" dominant-baseline="middle" font-size="9" font-weight="700" fill="currentColor" font-family="-apple-system, BlinkMacSystemFont, system-ui, sans-serif">${level}</text>` : "") + `</svg>`;
};
const DUO_ICONS = (level = 100) => `<span class="icons" aria-hidden="true">
  <span class="battery"><slot name="battery">${DUO_RING(level)}</slot></span>
  <span class="wifi"><slot name="wifi"><svg viewBox="0 0 18 13"><circle cx="9" cy="11" r="1.8"/><path d="M5.46 7.46A5 5 0 0 1 12.54 7.46M2.64 4.64A9 9 0 0 1 15.36 4.64" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg></slot></span>
</span>`;

// The buttons: the side (l, r or t, the top), where along it and how long, in points.
// The phone: the action button and the volume buttons on the left, the side button on the right.
// The tablet: the top button on its top, 12.06 mm long and ending 13.98 mm from the right; the
// volume buttons on the right, 10.06 mm long, centred 19.33 and 31.39 mm from the top. Lying
// landscape, turned a quarter to the left, they come to its left side and its top.
const button = ([side, at, len]) => `<i class="btn ${side}" style="--at:${at};--len:${len}"></i>`;
const BUTTONS = {
  phone: [["l", 118, 32], ["l", 172, 62], ["l", 246, 62], ["r", 206, 98]].map(button).join(""),
  portrait: [["t", 788, 63], ["r", 74.5, 52], ["r", 137.3, 52]].map(button).join(""),
  landscape: [["l", 73, 63], ["t", 74.5, 52], ["t", 137.3, 52]].map(button).join(""),
  // The Duo: on its right half, the volume buttons on the top, 10.88 mm long, centred 44.35 and
  // 57.73 mm from the hinge; the side button with Touch ID and Camera Control on its right side,
  // centred 42.87 and 84.97 mm from the top. In points of the closed Duo, and of one open half.
  duoClosed: [["t", 235, 65.7], ["t", 315.8, 65.7], ["r", 202.4, 112.9], ["r", 461.5, 103]].map(button).join(""),
  duoRight: [["t", 234.7 - BEND.width, 65.6], ["t", 315.4 - BEND.width, 65.6], ["r", 202.2, 112.8], ["r", 461, 103.1]].map(button).join(""),
};

// A handheld's sides: one strip on each straight side and nine round each corner, given as the
// centre of the facet (x, y), its length and the way it faces (0 to the right, 90 down), in points:
// for the phone, 417 × 876 with corners of 67.
const sides = ({ w, h, bezel, radius }) => {
  const W = w + 2 * bezel, H = h + 2 * bezel, R = radius + bezel, N = 9, step = 90 / N;
  const strip = (x, y, len, a) => `<i style="--x:${x.toFixed(2)};--y:${y.toFixed(2)};--len:${len.toFixed(2)};--a:${a}deg"></i>`;
  const out = [strip(W / 2, 0, W - 2 * R + 2, -90), strip(W, H / 2, H - 2 * R + 2, 0), strip(W / 2, H, W - 2 * R + 2, 90), strip(0, H / 2, H - 2 * R + 2, 180)];
  const corners = [[W - R, R, -90], [W - R, H - R, 0], [R, H - R, 90], [R, R, 180]]; // centre, and the angle the corner starts at
  const chord = 2 * R * Math.sin((step / 2) * Math.PI / 180), mid = R * Math.cos((step / 2) * Math.PI / 180);
  for (const [cx, cy, from] of corners)
    for (let k = 0; k < N; k++) {
      const a = from + step * (k + 0.5), r = (a * Math.PI) / 180;
      out.push(strip(cx + mid * Math.cos(r), cy + mid * Math.sin(r), chord + 1.5, a));
    }
  return out.join("");
};
// The bend on one side of the hinge: its slices, each inside the one before, from the hinge out,
// and the flat half inside the last. Each slice shows its strip of the screen, x0 points from the
// screen's left edge, and its share of the left half's shade: half of it at the hinge, all of it at
// the left half, none at the right.
// `first` goes into the first slice: the other side's chain, hung from it.
const bend = (side, half, first = "") => {
  const { w } = DUO.inner, sw = BEND.width / BEND.slices;
  let out = half;
  for (let i = BEND.slices - 1; i >= 0; i--) {
    const x0 = side === "r" ? w / 2 + i * sw : w / 2 - (i + 1) * sw;
    out = `<div class="seg ${side}">` +
      `<div class="sface"><div class="sbez"><div class="sscr" style="--x0:${x0};--f:${(side === "l" ? 0.5 + (i + 0.5) / (2 * BEND.slices) : 0.5 - (i + 0.5) / (2 * BEND.slices)).toFixed(3)}"></div></div></div>${out}${i === 0 ? first : ""}</div>`;
  }
  return out;
};

// One half of the open Duo: rounded only on its outer side; the hinge side is shut by the other half.
// A shape rounded on one side only, its other side straight: one open half of the Duo, or the closed
// Duo, square at its hinge. `hinge` adds a strip on the straight side, which the closed Duo shows.
const roundedOn = (outer, W, H, R, N, hinge = false) => {
  const step = 90 / N;
  const strip = (x, y, len, a) => `<i style="--x:${x.toFixed(2)};--y:${y.toFixed(2)};--len:${len.toFixed(2)};--a:${a}deg"></i>`;
  const left = outer === "l";
  const ox = left ? R : W - R; // the corners' centres, at the outer side
  const out = [
    strip(left ? (R + W) / 2 : (W - R) / 2, 0, W - R + 1, -90),
    strip(left ? (R + W) / 2 : (W - R) / 2, H, W - R + 1, 90),
    strip(left ? 0 : W, H / 2, H - 2 * R + 2, left ? 180 : 0),
  ];
  if (hinge) out.push(strip(left ? W : 0, H / 2, H, left ? 0 : 180));
  const corners = left ? [[ox, H - R, 90], [ox, R, 180]] : [[ox, R, -90], [ox, H - R, 0]];
  const chord = 2 * R * Math.sin((step / 2) * Math.PI / 180), mid = R * Math.cos((step / 2) * Math.PI / 180);
  for (const [cx, cy, from] of corners)
    for (let k = 0; k < N; k++) {
      const a = from + step * (k + 0.5), r = (a * Math.PI) / 180;
      // Overlapping their neighbours by a few points: a half is a large device drawn small, and at
      // a slant the seams between facets showed as light lines.
      out.push(strip(cx + mid * Math.cos(r), cy + mid * Math.sin(r), chord + 5, a));
    }
  return out.join("");
};
// Eighteen facets a corner, not nine: a folded half shows its corners nearly edge-on.
const leafSides = (outer) => {
  const { w, h, bezel, radius } = DUO.inner;
  return roundedOn(outer, w / 2 + bezel - BEND.width, h + 2 * bezel, radius + bezel, 18);
};
const SIDES = {
  phone: sides(PHONE),
  duoClosed: roundedOn("r", DUO.outer.w + DUO.outer.hinge + 2 * DUO.outer.bezel, DUO.outer.h + 2 * DUO.outer.bezel, DUO.outer.radius + DUO.outer.bezel, 9, true),
  duoLeft: leafSides("l"),
  duoRight: leafSides("r"),
  portrait: sides(TABLET),
  landscape: sides({ ...TABLET, w: TABLET.h, h: TABLET.w }),
};

// <picture> is slotted as a whole, and ::slotted cannot reach the <img> inside it, so that one
// rule lives in the document. Added once, whichever frame is defined first.
const LIGHT_DOM = "device-frame picture > img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; }";

const size = (s, fallback) => {
  const m = /^(\d+)\s*x\s*(\d+)$/.exec(s || "");
  return m ? { w: +m[1], h: +m[2] } : fallback;
};

// Scrolling animates one number, from 1 to 0 or -1. Registered, it moves smoothly; unregistered,
// a custom property would jump from one value to the next halfway.
try {
  CSS.registerProperty({ name: "--device-frame-swing", syntax: "<number>", inherits: false, initialValue: "0" });
} catch {} // already registered, by another copy of this file
// The Duo's fold is an angle, so that a transition or an animation of --frame-fold moves it smoothly:
// `transition: --frame-fold 0.8s` and a change of fold="half" folds it.
try {
  CSS.registerProperty({ name: "--frame-fold", syntax: "<angle>", inherits: true, initialValue: "180deg" });
} catch {}

export class DeviceFrame extends HTMLElement {
  static observedAttributes = ["device", "orientation", "fold", "src", "viewport", "time", "date", "battery", "title", "crop"];

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    if (!document.querySelector("style[data-device-frame]")) {
      const style = document.createElement("style");
      style.dataset.deviceFrame = "";
      style.textContent = LIGHT_DOM;
      document.head.append(style);
    }
    // One observer per frame: a live page is drawn at its own viewport and scaled to the
    // screen, so the scale has to follow the frame's width; and a tilt needs the device's height.
    this.resize = new ResizeObserver(() => this.fit());
  }

  connectedCallback() {
    this.render();
  }

  disconnectedCallback() {
    this.resize.disconnect();
  }

  // The clock and the title change in place: rebuilding the frame would replace a live page's
  // iframe, which reloads it and loses its state, scroll and whatever was being done in it.
  attributeChangedCallback(name, before, after) {
    if (!this.isConnected || before === after) return;
    const root = this.shadowRoot;
    if (name === "time" && root.querySelector(".time")) {
      root.querySelector(".time").textContent = after || "9:41";
    } else if (name === "date" && root.querySelector(".date")) {
      root.querySelector(".date").textContent = after || "Tue 9 Jan";
    } else if (name === "title" && root.firstChild) {
      const bar = root.querySelector(".bar > span:last-child");
      if (bar) bar.textContent = after || "";
      const live = root.querySelector(".live");
      if (live) live.title = after || "Live page";
    } else if (name === "crop") {
      this.measure();
    } else if (name === "battery") {
      // Only a Duo's ring shows it, redrawn in place, as the clock is: rebuilding would reload a
      // closed Duo's live page. A phone's or a tablet's battery icon is left as it is.
      if (this.device === "duo") for (const slot of root.querySelectorAll('.icons slot[name="battery"]')) slot.innerHTML = DUO_RING(this.battery);
    } else if ((name === "fold" && this.device !== "duo") || (name === "orientation" && this.device !== "tablet")) {
      // Nothing to redraw: rebuilding would reload a live page for no change.
    } else {
      this.render();
    }
  }

  get device() {
    const d = this.getAttribute("device");
    return d === "window" || d === "detail" || d === "tablet" || d === "duo" ? d : "phone";
  }

  // The Duo's fold: open, half or closed.
  get fold() {
    const f = this.getAttribute("fold");
    return f === "half" || f === "closed" ? f : "open";
  }

  // The Duo's battery, 0 to 100: a whole number; full when unset, empty or not a number.
  get battery() {
    const raw = (this.getAttribute("battery") || "").trim();
    const b = raw ? Math.round(Number(raw)) : NaN;
    return Number.isFinite(b) ? Math.min(100, Math.max(0, b)) : 100;
  }

  // The tablet's way up; the phone stands.
  get orientation() {
    return this.getAttribute("orientation") === "landscape" ? "landscape" : "portrait";
  }

  render() {
    // A detail is a part of a picture, and an open Duo draws its picture in two halves: no live page.
    const unfolded = this.getAttribute("device") === "duo" && this.getAttribute("fold") !== "closed";
    const src = this.device === "detail" || unfolded ? null : this.getAttribute("src");
    const title = this.getAttribute("title") || "";
    const tablet = this.device === "tablet", duo = this.device === "duo";
    const closed = duo && this.fold === "closed", opened = duo && !closed;
    const handheld = this.device === "phone" || tablet || closed;
    const geo = tablet ? (this.orientation === "landscape" ? { ...TABLET, w: TABLET.h, h: TABLET.w } : TABLET) : closed ? DUO.outer : PHONE;
    const vp = size(this.getAttribute("viewport"), handheld ? { w: geo.w - (geo.right || 0), h: geo.h - geo.top - geo.bottom } : { w: 1280, h: 800 });
    const kind = tablet ? this.orientation : closed ? "duoClosed" : "phone";
    const time = escape(this.getAttribute("time") || "9:41");
    const battery = this.battery;
    // Closed, the Duo shows a picture of its own for the outer screen, or else the inner one's.
    const live = src ? `<iframe class="live" part="page" src="${escape(src)}" width="${vp.w}" height="${vp.h}" title="${escape(title || "Live page")}" loading="lazy"></iframe>` : closed ? `<slot name="cover"><slot></slot></slot>` : "<slot></slot>";
    const statusInner = `<span class="time">${time}</span>`;
    this.shadowRoot.innerHTML =
      `<style>${css}</style><div class="stage"><div class="flat"></div><div class="cast" aria-hidden="true"><i class="reach"></i><i class="contact"></i><b class="behind"></b></div>` +
      (handheld
        ? `<div class="body" aria-hidden="true">${SIDES[kind]}</div>
           <div class="keys side3d" aria-hidden="true">${BUTTONS[kind].replaceAll('class="btn', 'class="k')}</div>
           <div class="keys front" aria-hidden="true">${BUTTONS[kind]}</div>`
        : "") +
      (handheld
        ? `<div class="phone" part="device">
            <div class="bezel">
              ${tablet ? `<i class="cam" aria-hidden="true"></i>` : ""}
              <div class="screen" part="screen">
                ${live}
                <div class="status" aria-hidden="true">${tablet
                  ? `<span class="clock"><span class="time">${time}</span><span class="date">${escape(this.getAttribute("date") || "Tue 9 Jan")}</span></span>${ICONS("")}`
                  : `<span class="time">${time}</span><span class="island"></span>${closed ? DUO_ICONS(battery) : ICONS()}`}</div>
                <div class="home" aria-hidden="true"></div>
              </div>
            </div>
          </div>`
        : opened
        ? `<div class="duo" part="device">
            <div class="bend"><i class="cap t"></i><i class="cap b"></i>${bend("r", `<div class="leaf r">
              <div class="body" aria-hidden="true">${SIDES.duoRight}</div><i class="pend" aria-hidden="true"></i>
              <div class="keys side3d" aria-hidden="true">${BUTTONS.duoRight.replaceAll('class="btn', 'class="k')}</div>
              <div class="keys front" aria-hidden="true">${BUTTONS.duoRight}</div>
              <div class="face"><div class="bezel"><div class="half" part="screen"><div class="status" aria-hidden="true">${statusInner}${DUO_ICONS(battery)}</div></div></div></div>
            </div>`, bend("l", `<div class="leaf l">
              <div class="body" aria-hidden="true">${SIDES.duoLeft}</div><i class="pend" aria-hidden="true"></i>
              <div class="face"><div class="bezel"><div class="half" part="screen"></div></div></div>
            </div>`))}</div>
          </div>
          <div class="unseen"><slot></slot></div>`
        : this.device === "detail"
        ? `<div class="detail" part="device"><div class="crop" part="screen"><slot></slot></div></div>`
        : `<div class="window" part="device">
            <div class="bar" part="bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span>${escape(title)}</span></div>
            <div class="view" part="screen" ${src ? `style="aspect-ratio: ${vp.w} / ${vp.h}"` : ""}>${live}</div>
          </div>`) +
      `</div>`;
    this.resize.disconnect();
    this.resize.observe(this.shadowRoot.querySelector("[part=device]"));
    if (this.device === "detail") {
      this.shadowRoot.querySelector("slot").addEventListener("slotchange", () => this.measure());
      this.measure();
    }
    if (opened) {
      this.shadowRoot.querySelector(".unseen slot").addEventListener("slotchange", () => this.paint());
      this.paint();
    }
    if (src) {
      this.viewportWidth = vp.w;
      // A live page on a closed Duo is laid out left of the strip down the right: in an iframe its
      // env(safe-area-inset-right) is 0, so it can't be told to keep its content out of it.
      this.liveShare = handheld && geo.right ? (geo.w - geo.right) / geo.w : 1;
      this.resize.observe(this.shadowRoot.querySelector(".screen, .view"));
    }
  }

  // The open Duo's picture, in both halves: the one the page shows now – the dark one in dark mode –
  // and again whenever it changes, as a picture's source does with the theme.
  paint() {
    const stage = this.shadowRoot.querySelector(".stage");
    const img = this.querySelector(":scope > img:not([slot]), :scope > picture:not([slot]) img");
    if (!stage) return;
    if (!img) return stage.style.removeProperty("--inner");
    if (this.painted !== img) {
      this.painted = img;
      img.addEventListener("load", () => this.paint());
    }
    const url = img.currentSrc || img.src;
    if (url) stage.style.setProperty("--inner", `url("${url.replace(/["\\]/g, "\\$&")}")`);
    // Cover the inner screen, 951 × 669 points, as object-fit: cover does, from the top and centred
    // across: a taller picture is cut at the bottom, a wider one at both sides.
    const iw = img.naturalWidth || +img.getAttribute("width"), ih = img.naturalHeight || +img.getAttribute("height");
    if (iw && ih) {
      const { w, h } = DUO.inner, scale = Math.max(w / iw, h / ih);
      stage.style.setProperty("--iw", iw * scale);
      stage.style.setProperty("--ih", ih * scale);
      stage.style.setProperty("--ix", (w - iw * scale) / 2);
    }
  }

  // The detail's numbers: the crop, and the picture's own size – its natural size once it has loaded,
  // its width and height attributes until then. A picture whose dark and light files differ in size
  // would need a crop each; captures of one page have the same size.
  measure() {
    const crop = this.shadowRoot.querySelector(".crop");
    if (!crop) return;
    const img = this.querySelector("img");
    if (img && !img.complete) img.addEventListener("load", () => this.measure(), { once: true });
    const iw = (img && (img.naturalWidth || +img.getAttribute("width"))) || 0;
    const ih = (img && (img.naturalHeight || +img.getAttribute("height"))) || 0;
    if (!iw || !ih) return;
    const c = (this.getAttribute("crop") || "").trim().split(/[\s,]+/).map(Number);
    const [x, y, w, h] = c.length === 4 && c.every(Number.isFinite) && c[2] > 0 && c[3] > 0 ? c : [0, 0, iw, ih];
    for (const [k, v] of Object.entries({ x, y, w, h, iw, ih })) crop.style.setProperty(`--${k}`, v);
  }

  // The live page keeps its own viewport; only its picture is scaled to the screen.
  // The screen's width is its layout width, before any transform. getBoundingClientRect() is the
  // box a transformed screen covers on the page: wider when the device is turned, narrower when it
  // is tilted, and wrong too when the page transforms the element or one of its ancestors. Not
  // clientWidth or offsetWidth either: integers, off by a fraction. The computed width is the used
  // width, fractions and all, and ignores transforms.
  // The device's height, untransformed, for the pose to keep a tilted device within its size.
  fit() {
    const device = this.shadowRoot.querySelector("[part=device]");
    // A hidden frame has no height ("auto"), which would make the pose invalid until it is shown and
    // measured again: it keeps the default until then.
    const h = device && getComputedStyle(device).height;
    if (h && h.endsWith("px")) this.shadowRoot.querySelector(".stage").style.setProperty("--device-h", h);
    const frame = this.shadowRoot.querySelector(".live");
    const box = this.shadowRoot.querySelector(".screen, .view");
    if (frame && box) frame.style.transform = `scale(${parseFloat(getComputedStyle(box).width) * (this.liveShare || 1) / this.viewportWidth})`;
  }
}

function escape(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

if (!customElements.get("device-frame")) customElements.define("device-frame", DeviceFrame);
