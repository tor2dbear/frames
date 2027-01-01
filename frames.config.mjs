// The demo's pictures: `node capture.mjs` (or `npx frames-capture` in another project).
export default {
  out: "demo/screens",
  serve: "demo",
  shots: [
    { name: "phone", url: "/app.html", device: "phone" },
    { name: "tablet", url: "/app.html", device: "tablet" },
    { name: "tablet-landscape", url: "/app.html", device: "tablet", orientation: "landscape" },
    { name: "duo", url: "/app.html", device: "duo" },
    { name: "duo-outer", url: "/app.html", device: "duo", screen: "outer" },
    { name: "window", url: "/app.html", device: "window", viewport: "1280x800" },
  ],
};
