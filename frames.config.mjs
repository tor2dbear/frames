// The demo's pictures: `node capture.mjs` (or `npx frames-capture` in another project).
export default {
  out: "demo/screens",
  serve: "demo",
  shots: [
    { name: "phone", url: "/app.html", device: "phone" },
    { name: "window", url: "/app.html", device: "window", viewport: "1280x800" },
  ],
};
