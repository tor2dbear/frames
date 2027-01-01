#!/usr/bin/env node
// frames-capture – screenshots for <device-frame>, taken from the real page.
//
//   npx frames-capture [frames.config.mjs]
//
// The config's default export:
//   {
//     out: "screens",                     // where the pictures go
//     serve: "public",                    // optional: a folder to serve at base, while capturing
//     base: "http://localhost:4173",      // optional: where relative urls resolve
//     scale: 2,                           // device pixels per CSS pixel
//     shots: [{
//       name: "list",                     // → list-light.png, list-dark.png
//       url: "/app/#/all",
//       device: "phone",                  // or "tablet", "duo", "window"
//       orientation: "landscape",         // tablet only: 834x1210 standing, 1210x834 lying
//       screen: "outer",                  // duo only: the inner screen, 951x669, by default; the
//                                         // outer one, 466x678, for a closed Duo
//       viewport: "1280x800",             // window only; a phone is 393x852
//       themes: ["light", "dark"],
//       prepare: async (page, { theme }) => { … }   // set the page up before the picture
//     }]
//   }
//
// A phone shot is the page as it is on an iPhone with a Dynamic Island: 393 × 852 points with
// the system's insets – which a desktop browser reports as 0 – put into the page's CSS, so the
// content sits below the status bar and above the home indicator. The status bar itself is not
// in the picture: <device-frame> draws it, in the visitor's theme. A tablet shot is the same on an
// 11-inch iPad Pro, with its smaller status bar and home indicator; a Duo shot, on either of an
// iPhone Duo's screens.
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile, mkdir, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const PHONE = { width: 393, height: 852, insets: { top: 59, right: 0, bottom: 34, left: 0 } };
export const TABLET = { width: 834, height: 1210, insets: { top: 24, right: 0, bottom: 20, left: 0 } };
export const DUO = {
  // The Duo keeps a strip down the right for its status column, and nothing across the top or bottom.
  inner: { width: 951, height: 669, insets: { top: 0, right: 84, bottom: 0, left: 0 } },
  outer: { width: 466, height: 678, insets: { top: 0, right: 84, bottom: 0, left: 0 } },
};
export const WINDOW = { width: 1280, height: 800 };

// env(safe-area-inset-*) as the device would answer it, in any stylesheet or inline style.
// The whole env() is replaced, fallback included, and a fallback may hold functions of its own
// (`env(safe-area-inset-top, var(--x, 0px))`): the parentheses are counted, not matched by a
// pattern, or the first ")" inside the fallback ends the match and leaves `59px)` behind.
export function withInsets(text, insets = PHONE.insets) {
  const start = /env\(\s*safe-area-inset-(top|right|bottom|left)\b/g;
  let out = "";
  let from = 0;
  for (let m; (m = start.exec(text)); ) {
    let depth = 1;
    let i = m.index + 4; // just inside "env("
    while (i < text.length && depth) {
      if (text[i] === "(") depth++;
      else if (text[i] === ")") depth--;
      i++;
    }
    if (depth) break; // unbalanced: leave the rest as it is
    out += text.slice(from, m.index) + `${insets[m[1]]}px`;
    from = start.lastIndex = i;
  }
  return out + text.slice(from);
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };

function serve(dir) {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, "http://x");
    let path = normalize(decodeURIComponent(url.pathname));
    // A folder asked for without its slash is redirected, as static hosts do.
    if (!path.endsWith("/") && (await stat(join(dir, path)).catch(() => null))?.isDirectory()) {
      res.writeHead(301, { location: url.pathname + "/" + url.search }); // the query goes along
      return res.end();
    }
    if (path.endsWith("/")) path += "index.html";
    try {
      const body = await readFile(join(dir, path));
      res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  return new Promise((ok) => server.listen(0, () => ok(server)));
}

export async function capture(config, { cwd = process.cwd() } = {}) {
  const { chromium } = createRequire(join(cwd, "package.json"))("playwright");
  const out = resolve(cwd, config.out || "screens");
  await mkdir(out, { recursive: true });
  const server = config.serve ? await serve(resolve(cwd, config.serve)) : null;
  const base = server ? `http://localhost:${server.address().port}` : config.base || "";
  const written = [];
  let browser;
  // The launch is inside the try: a browser that will not start must not leave the server
  // listening, or a caller that catches the error is left with a process that never exits.
  try {
    browser = await chromium.launch();
    for (const shot of config.shots) {
      for (const theme of shot.themes || ["light", "dark"]) {
        const device = shot.device || "phone";
        // A handheld: the page as on the device, with its insets.
        const phone = device === "phone" || device === "tablet" || device === "duo";
        const hand = device === "tablet" ? TABLET : device === "duo" ? DUO[shot.screen === "outer" ? "outer" : "inner"] : PHONE;
        const lying = device === "tablet" && shot.orientation === "landscape";
        const [w, h] = phone ? (lying ? [hand.height, hand.width] : [hand.width, hand.height]) : (shot.viewport || `${WINDOW.width}x${WINDOW.height}`).split("x").map(Number);
        const page = await browser.newPage({
          viewport: { width: w, height: h },
          deviceScaleFactor: config.scale || 2,
          isMobile: phone,
          hasTouch: phone,
          colorScheme: theme,
        });
        if (phone) {
          await page.route("**/*", async (route) => {
            const type = route.request().resourceType();
            if (type !== "document" && type !== "stylesheet") return route.continue();
            // A redirect is passed through as one: fulfilled here with the final page instead, the
            // browser would keep the first address and resolve relative links against it.
            const res = await route.fetch({ maxRedirects: 0 });
            if (res.status() >= 300 && res.status() < 400) return route.fulfill({ response: res });
            return route.fulfill({ response: res, body: withInsets(await res.text(), hand.insets) });
          });
        }
        await page.goto(new URL(shot.url, base || undefined).href);
        await page.evaluate(() => document.fonts.ready);
        if (shot.prepare) await shot.prepare(page, { theme });
        const file = join(out, `${shot.name}-${theme}.png`);
        await page.screenshot({ path: file });
        written.push(file);
        await page.close();
      }
    }
  } finally {
    await browser?.close();
    if (server) {
      server.closeAllConnections();
      await new Promise((ok) => server.close(ok));
    }
  }
  return written;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const file = resolve(process.argv[2] || "frames.config.mjs");
  const config = (await import(pathToFileURL(file).href)).default;
  const written = await capture(config, { cwd: resolve(file, "..") });
  console.log(written.join("\n"));
}
