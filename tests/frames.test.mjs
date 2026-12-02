// The component, measured in a real browser: what a frame draws and where.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const { chromium } = createRequire(join(root, "package.json"))("playwright");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png" };
let server, browser, origin;

before(async () => {
  server = createServer(async (req, res) => {
    const path = new URL(req.url, "http://x").pathname;
    if (path === "/t.html") {
      res.writeHead(200, { "content-type": "text/html" });
      return res.end(`<!doctype html><script type="module" src="/frames.js"></script>${decodeURIComponent(new URL(req.url, "http://x").search.slice(1))}`);
    }
    try {
      const body = await readFile(join(root, path));
      res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise((ok) => server.listen(0, ok));
  origin = `http://localhost:${server.address().port}`;
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  server?.close();
});

async function open(html, options = {}) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 1400 }, ...options });
  await page.goto(`${origin}/t.html?${encodeURIComponent(html)}`);
  await page.waitForFunction(() => customElements.get("device-frame"));
  return page;
}
const rect = (page, sel) =>
  page.evaluate((sel) => {
    const [host, inner] = sel.split(" >> ");
    const el = inner ? document.querySelector(host).shadowRoot.querySelector(inner) : document.querySelector(host);
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  }, sel);

const IMG = `<img src="/demo/screens/phone-light.png" width="786" height="1704" alt="">`;

test("a phone's screen is 393 × 852, and everything on it scales with the frame's width", async () => {
  for (const width of ["18rem", "12rem"]) {
    const page = await open(`<device-frame style="--frame-width:${width}">${IMG}</device-frame>`);
    const host = await rect(page, "device-frame");
    const screen = await rect(page, "device-frame >> .screen");
    const island = await rect(page, "device-frame >> .island");
    const u = host.w / 417;
    assert.ok(Math.abs(screen.w / screen.h - 393 / 852) < 0.002, width);
    assert.ok(Math.abs(screen.w - 393 * u) < 0.5, `${width}: screen ${screen.w} against ${393 * u}`);
    assert.ok(Math.abs(island.w - 125 * u) < 0.5, `${width}: island ${island.w}`);
    assert.ok(Math.abs(island.y - screen.y - 11 * u) < 0.5, `${width}: island top`);
    assert.ok(Math.abs(island.x + island.w / 2 - (screen.x + screen.w / 2)) < 0.5, `${width}: island centred`);
    await page.close();
  }
});

test("a picture fills the screen, <img> or <picture>", async () => {
  for (const content of [IMG, `<picture>${IMG}</picture>`]) {
    const page = await open(`<device-frame>${content}</device-frame>`);
    await page.waitForFunction(() => document.querySelector("img").complete);
    const screen = await rect(page, "device-frame >> .screen");
    const img = await rect(page, "img");
    assert.deepEqual([img.x, img.y, img.w, img.h].map(Math.round), [screen.x, screen.y, screen.w, screen.h].map(Math.round), content.slice(0, 9));
    await page.close();
  }
});

test("the status bar's ink follows the theme, unless it is set", async () => {
  const ink = async (scheme, attr = "") => {
    const page = await open(`<device-frame ${attr}>${IMG}</device-frame>`, { colorScheme: scheme });
    const c = await page.evaluate(() => getComputedStyle(document.querySelector("device-frame").shadowRoot.querySelector(".time")).color);
    await page.close();
    return c;
  };
  assert.equal(await ink("light"), "rgb(0, 0, 0)");
  assert.equal(await ink("dark"), "rgb(255, 255, 255)");
  assert.equal(await ink("light", 'ink="white"'), "rgb(255, 255, 255)");
  assert.equal(await ink("dark", 'ink="black"'), "rgb(0, 0, 0)");
});

test("the metal follows finish, and glare can be switched off", async () => {
  const page = await open(`<device-frame>${IMG}</device-frame><device-frame finish="natural" glare="off">${IMG}</device-frame>`);
  const [black, natural] = await page.evaluate(() =>
    [...document.querySelectorAll("device-frame")].map((f) => getComputedStyle(f).getPropertyValue("--metal").trim()));
  assert.equal(black, "#3a3a3d");
  assert.equal(natural, "#a9a49c");
  const glare = await page.evaluate(() =>
    [...document.querySelectorAll("device-frame")].map((f) => getComputedStyle(f.shadowRoot.querySelector(".screen"), "::after").display));
  assert.deepEqual(glare, ["block", "none"]);
  await page.close();
});

test("the clock says what it is given", async () => {
  const page = await open(`<device-frame time="10:09">${IMG}</device-frame>`);
  assert.equal(await page.evaluate(() => document.querySelector("device-frame").shadowRoot.querySelector(".time").textContent), "10:09");
  await page.close();
});

test("a live page keeps its own viewport and stands between the status bar and the home indicator", async () => {
  const page = await open(`<device-frame src="/demo/app.html" title="Tides" style="--frame-width:20rem"></device-frame>`);
  const frame = page.frameLocator("device-frame >> iframe");
  await frame.locator("h1").waitFor();
  // The page itself is 393 CSS pixels wide, whatever the frame's size.
  assert.equal(await page.evaluate(() => document.querySelector("device-frame").shadowRoot.querySelector("iframe").contentWindow.innerWidth), 393);
  const host = await rect(page, "device-frame");
  const screen = await rect(page, "device-frame >> .screen");
  const live = await rect(page, "device-frame >> iframe");
  const u = host.w / 417;
  assert.ok(Math.abs(live.w - screen.w) < 0.5, `scaled to the screen: ${live.w} against ${screen.w}`);
  assert.ok(Math.abs(live.y - screen.y - 54 * u) < 0.5, "below the status bar");
  assert.ok(Math.abs(screen.y + screen.h - (live.y + live.h) - 34 * u) < 0.5, `above the home indicator: ${JSON.stringify({ screen, live, u })}`);
  assert.equal(await page.evaluate(() => document.querySelector("device-frame").shadowRoot.querySelector("iframe").title), "Tides");
  // A frame that changes width re-fits.
  await page.evaluate(() => (document.querySelector("device-frame").style.setProperty("--frame-width", "14rem")));
  await page.waitForFunction(() => {
    const r = document.querySelector("device-frame").shadowRoot;
    return Math.abs(r.querySelector("iframe").getBoundingClientRect().width - r.querySelector(".screen").getBoundingClientRect().width) < 0.5;
  });
  await page.close();
});

test("a window has a title bar with its title, and a live window keeps its viewport's shape", async () => {
  const page = await open(`<device-frame device="window" title="Tides &amp; more"><img src="/demo/screens/window-light.png" width="2560" height="1600" alt=""></device-frame>
    <device-frame device="window" src="/demo/app.html" viewport="1000x500" style="--frame-width:500px"></device-frame>`);
  assert.equal(await page.evaluate(() => document.querySelector("device-frame").shadowRoot.querySelector(".bar").textContent.trim()), "Tides & more");
  const view = await page.evaluate(() => {
    const r = document.querySelectorAll("device-frame")[1].shadowRoot.querySelector(".view").getBoundingClientRect();
    return r.width / r.height;
  });
  assert.ok(Math.abs(view - 2) < 0.01, `aspect ${view}`);
  await page.close();
});

test("a live page's address is used as written, not encoded a second time", async () => {
  const page = await open(`<device-frame src="/demo/app.html?next=a%2Fb&amp;q=1"></device-frame>`);
  assert.equal(
    await page.evaluate(() => document.querySelector("device-frame").shadowRoot.querySelector("iframe").getAttribute("src")),
    "/demo/app.html?next=a%2Fb&q=1",
  );
  await page.close();
});

test("changing the clock or the title keeps a live page as it is", async () => {
  const page = await open(`<device-frame src="/demo/app.html" title="One"></device-frame>`);
  await page.frameLocator("device-frame >> iframe").locator("h1").waitFor();
  await page.evaluate(() => (document.querySelector("device-frame").shadowRoot.querySelector("iframe").contentWindow.marker = 1));
  await page.evaluate(() => {
    const f = document.querySelector("device-frame");
    f.setAttribute("time", "10:09");
    f.setAttribute("title", "Two");
  });
  const after = await page.evaluate(() => {
    const r = document.querySelector("device-frame").shadowRoot;
    return [r.querySelector(".time").textContent, r.querySelector("iframe").title, r.querySelector("iframe").contentWindow.marker];
  });
  assert.deepEqual(after, ["10:09", "Two", 1]);
  await page.close();
});

test("a title cannot write markup into the frame", async () => {
  const page = await open(`<device-frame device="window" title="&lt;img src=x onerror=window.hit=1&gt;"><img src="/demo/screens/window-light.png" alt=""></device-frame>`);
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => window.hit), undefined);
  assert.equal(await page.evaluate(() => document.querySelector("device-frame").shadowRoot.querySelectorAll(".bar img").length), 0);
  await page.close();
});

test("the showcase: every frame draws, the finish buttons change every phone, nothing is fetched from elsewhere", async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const hosts = new Set();
  page.on("request", (r) => hosts.add(new URL(r.url()).host));
  await page.goto(`${origin}/index.html`);
  await page.waitForFunction(() => customElements.get("device-frame"));
  const drawn = await page.evaluate(() => [...document.querySelectorAll("device-frame")].every((f) => f.shadowRoot?.querySelector("[part=device]")));
  assert.ok(drawn);
  await page.locator('[data-finish="purple"]').click();
  const finishes = await page.evaluate(() => [...document.querySelectorAll("device-frame:not([device=window])")].map((f) => f.getAttribute("finish")));
  assert.ok(finishes.length >= 4 && finishes.every((f) => f === "purple"), finishes.join());
  assert.equal(await page.locator('[data-finish="purple"]').getAttribute("aria-pressed"), "true");
  assert.deepEqual([...hosts], [new URL(origin).host]);
  await page.close();
});
