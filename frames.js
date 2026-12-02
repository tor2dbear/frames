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
//
// The frame draws everything that belongs to the device rather than to the page – the bezel,
// the status bar, the Dynamic Island, the home indicator, the window's title bar – so a
// screenshot holds the page and nothing else, and one picture fits any frame. Sizes follow the
// frame's own width: give the element a width and the rest scales with it.
//
// Attributes
//   device   "phone" (default) or "window"
//   src      a page to show live in the frame, instead of the element's children
//   viewport the live page's size in CSS pixels; phone 393x764 by default (the screen between
//            the status bar and the home indicator), window 1280x800
//   time     the status bar's clock (phone), "9:41" by default
//   ink      the status bar's colour: "auto" (default: follows prefers-color-scheme), "black"
//            or "white"
//   title    the window's title; for a live page, also the iframe's accessible name
//   finish   the phone's metal: "black" (default), "natural", "white", "desert", "purple" or "gold"
//   glare    "off" leaves the glass without its faint reflection
//
// Custom properties
//   --frame-width   the element's width (phone 18rem, window 100%)
//   --frame-shadow  the drop shadow under the device
//   --frame-screen  the screen behind a live page's status bar (phone)

const PHONE = { w: 393, h: 852, bezel: 12, radius: 55, top: 54, bottom: 34 };

const css = `
:host {
  --u: calc(100cqw / ${PHONE.w + 2 * PHONE.bezel});
  --frame-shadow: 0 2.5rem 4rem -2rem rgb(0 0 0 / .35), 0 .75rem 1.5rem -1rem rgb(0 0 0 / .25);
  --ink: #000;
  --frame-screen: #fff;
  display: inline-block;
  container-type: inline-size;
  width: var(--frame-width, 18rem);
  vertical-align: top;
  line-height: 0;
}
:host([device="window"]) { width: var(--frame-width, 100%); }
:host([ink="white"]) { --ink: #fff; }
@media (prefers-color-scheme: dark) {
  :host { --frame-screen: #000; }
  :host(:not([ink])), :host([ink="auto"]) { --ink: #fff; }
}
[hidden] { display: none !important; }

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
  border-radius: calc(${PHONE.radius + PHONE.bezel} * var(--u));
  /* The rim: light where it turns towards you, darker where it turns away. */
  background: linear-gradient(155deg, var(--metal-hi) 0%, var(--metal) 16%, var(--metal-lo) 48%, var(--metal) 84%, var(--metal-hi) 100%);
  box-shadow:
    /* A fine line of the finish's own highlight round the outside, where the edge catches light. */
    0 0 0 calc(0.5 * var(--u)) color-mix(in srgb, var(--metal-hi) 70%, transparent),
    inset 0 0 0 calc(0.4 * var(--u)) rgb(255 255 255 / .35),
    inset 0 0 0 calc(1 * var(--u)) rgb(0 0 0 / .2),
    var(--frame-shadow);
}
/* The black border round the glass, with the glass's own faint edge on its inside. */
.bezel {
  padding: calc(${PHONE.bezel - 2.2} * var(--u));
  border-radius: calc(${PHONE.radius + PHONE.bezel - 2.2} * var(--u));
  background: #050506;
  box-shadow: inset 0 0 0 calc(0.6 * var(--u)) #1d1d20;
}
.btn {
  position: absolute;
  width: calc(3 * var(--u));
  border-radius: calc(1.5 * var(--u));
  box-shadow: 0 0 calc(0.6 * var(--u)) rgb(0 0 0 / .3);
}
.btn.l { left: calc(-2.2 * var(--u)); background: linear-gradient(90deg, var(--metal-lo), var(--metal-hi) 45%, var(--metal) 75%); }
.btn.r { right: calc(-2.2 * var(--u)); background: linear-gradient(270deg, var(--metal-lo), var(--metal-hi) 45%, var(--metal) 75%); }
.action { top: calc(118 * var(--u)); height: calc(32 * var(--u)); }
.up     { top: calc(172 * var(--u)); height: calc(62 * var(--u)); }
.down   { top: calc(246 * var(--u)); height: calc(62 * var(--u)); }
.power  { top: calc(206 * var(--u)); height: calc(98 * var(--u)); }
.screen {
  position: relative;
  aspect-ratio: ${PHONE.w} / ${PHONE.h};
  border-radius: calc(${PHONE.radius} * var(--u));
  overflow: hidden;
  background: var(--frame-screen);
  /* Clips a child that does not know it is rounded – a video, an iframe – in Safari too. */
  isolation: isolate;
}
.phone ::slotted(*) {
  display: block !important;
  width: 100% !important;
  height: 100% !important;
  object-fit: cover;
  object-position: top;
}
.status {
  position: absolute;
  inset: 0 0 auto;
  height: calc(${PHONE.top} * var(--u));
  color: var(--ink);
  pointer-events: none;
  z-index: 2;
}
.time {
  position: absolute;
  left: 0;
  width: 34%;
  top: calc(19 * var(--u));
  text-align: center;
  font: 600 calc(17 * var(--u)) / 1 -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif;
  letter-spacing: -0.02em;
}
.island {
  position: absolute;
  left: 50%;
  top: calc(11 * var(--u));
  width: calc(125 * var(--u));
  height: calc(37 * var(--u));
  margin-left: calc(-62.5 * var(--u));
  border-radius: calc(18.5 * var(--u));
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
  top: calc(21 * var(--u));
  height: calc(12 * var(--u));
  fill: currentColor;
}
.home {
  position: absolute;
  left: 50%;
  bottom: calc(8 * var(--u));
  width: calc(134 * var(--u));
  height: calc(5 * var(--u));
  margin-left: calc(-67 * var(--u));
  border-radius: calc(2.5 * var(--u));
  background: var(--ink);
  z-index: 2;
  pointer-events: none;
}
/* A live page knows nothing of the status bar or the home indicator, so it stands between them. */
.phone .live {
  position: absolute;
  left: 0;
  top: calc(${PHONE.top} * var(--u));
  border: 0;
  transform-origin: 0 0;
}

/* ——— Window ——— */
.window {
  border-radius: 0.6rem;
  overflow: hidden;
  background: var(--frame-screen);
  box-shadow: 0 0 0 1px rgb(0 0 0 / .12), var(--frame-shadow);
}
.bar {
  position: relative;
  height: 1.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ebe9e6;
  color: #57544f;
  font: 500 0.78rem / 1 -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
  line-height: 1;
}
@media (prefers-color-scheme: dark) {
  .bar { background: #262624; color: #a9a59e; }
  .window { box-shadow: 0 0 0 1px rgb(255 255 255 / .12), var(--frame-shadow); }
}
/* Three neutral dots: a window, without claiming to be any one system's. */
.dots { position: absolute; left: 0.8rem; top: 50%; display: flex; gap: 0.4rem; transform: translateY(-50%); }
.dots i { width: 0.6rem; height: 0.6rem; border-radius: 50%; background: currentColor; opacity: .35; }
.view { position: relative; overflow: hidden; }
.window ::slotted(*) { display: block !important; width: 100% !important; height: auto; }
.window .live { position: absolute; left: 0; top: 0; border: 0; transform-origin: 0 0; }
`;

// iOS's own shapes: four bars, a fan of three wedges, a battery with its cap.
const ICONS = `<svg class="icons" viewBox="0 0 120 12" aria-hidden="true">
  <g transform="translate(14 0)"><rect x="0" y="7.5" width="3.2" height="4.5" rx="1"/><rect x="4.8" y="5" width="3.2" height="7" rx="1"/><rect x="9.6" y="2.5" width="3.2" height="9.5" rx="1"/><rect x="14.4" y="0" width="3.2" height="12" rx="1"/></g>
  <g transform="translate(40 0)"><path stroke="currentColor" stroke-width=".4" stroke-linejoin="round" d="M8.5 11.6L5.95 9.05A3.6 3.6 0 0 1 11.05 9.05ZM4.82 7.92L3.13 6.23A7.6 7.6 0 0 1 13.87 6.23L12.18 7.92A5.2 5.2 0 0 0 4.82 7.92ZM1.99 5.09L0.44 3.54A11.4 11.4 0 0 1 16.56 3.54L15.01 5.09A9.2 9.2 0 0 0 1.99 5.09Z"/></g>
  <g transform="translate(63 0)"><rect x=".5" y=".5" width="24" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".35"/><rect x="2.5" y="2.5" width="20" height="7" rx="1.8"/><path d="M26 4v4c.8-.3 1.3-1.1 1.3-2S26.8 4.3 26 4Z" opacity=".4"/></g>
</svg>`;

// <picture> is slotted as a whole, and ::slotted cannot reach the <img> inside it, so that one
// rule lives in the document. Added once, whichever frame is defined first.
const LIGHT_DOM = "device-frame picture > img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; }";

const size = (s, fallback) => {
  const m = /^(\d+)\s*x\s*(\d+)$/.exec(s || "");
  return m ? { w: +m[1], h: +m[2] } : fallback;
};

export class DeviceFrame extends HTMLElement {
  static observedAttributes = ["device", "src", "viewport", "time", "title"];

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
    // screen, so the scale has to follow the frame's width.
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
    } else if (name === "title" && root.firstChild) {
      const bar = root.querySelector(".bar > span:last-child");
      if (bar) bar.textContent = after || "";
      const live = root.querySelector(".live");
      if (live) live.title = after || "Live page";
    } else {
      this.render();
    }
  }

  get device() {
    return this.getAttribute("device") === "window" ? "window" : "phone";
  }

  render() {
    const src = this.getAttribute("src");
    const title = this.getAttribute("title") || "";
    const vp = size(this.getAttribute("viewport"), this.device === "phone" ? { w: PHONE.w, h: PHONE.h - PHONE.top - PHONE.bottom } : { w: 1280, h: 800 });
    const live = src ? `<iframe class="live" part="page" src="${escape(src)}" width="${vp.w}" height="${vp.h}" title="${escape(title || "Live page")}" loading="lazy"></iframe>` : "<slot></slot>";
    this.shadowRoot.innerHTML =
      `<style>${css}</style>` +
      (this.device === "phone"
        ? `<div class="phone" part="device">
            <i class="btn l action"></i><i class="btn l up"></i><i class="btn l down"></i><i class="btn r power"></i>
            <div class="bezel">
              <div class="screen" part="screen">
                ${live}
                <div class="status" aria-hidden="true"><span class="time">${escape(this.getAttribute("time") || "9:41")}</span><span class="island"></span>${ICONS}</div>
                <div class="home" aria-hidden="true"></div>
              </div>
            </div>
          </div>`
        : `<div class="window" part="device">
            <div class="bar" part="bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span>${escape(title)}</span></div>
            <div class="view" part="screen" ${src ? `style="aspect-ratio: ${vp.w} / ${vp.h}"` : ""}>${live}</div>
          </div>`);
    this.resize.disconnect();
    if (src) {
      this.viewportWidth = vp.w;
      this.resize.observe(this.shadowRoot.querySelector(".screen, .view"));
    }
  }

  // The live page keeps its own viewport; only its picture is scaled to the screen.
  fit() {
    const frame = this.shadowRoot.querySelector(".live");
    const box = this.shadowRoot.querySelector(".screen, .view");
    if (frame && box) frame.style.transform = `scale(${box.getBoundingClientRect().width / this.viewportWidth})`; // not clientWidth: an integer, and off by a fraction
  }
}

function escape(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
}

if (!customElements.get("device-frame")) customElements.define("device-frame", DeviceFrame);
