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
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".css": "text/css" };
let server, browser, origin;

before(async () => {
  server = createServer(async (req, res) => {
    const path = new URL(req.url, "http://x").pathname;
    if (path === "/t.html") {
      res.writeHead(200, { "content-type": "text/html" });
      return res.end(`<!doctype html><script type="module" src="/frames.js"></script>${decodeURIComponent(new URL(req.url, "http://x").search.slice(1))}`);
    }
    try {
      // A folder's address serves its index.html, as the showcase's host does.
      const file = path.endsWith("/") ? path + "index.html" : path;
      const body = await readFile(join(root, file));
      res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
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
    assert.ok(Math.abs(island.w - 92 * u) < 0.5, `${width}: island ${island.w}`);
    assert.ok(Math.abs(island.h - 35 * u) < 0.5, `${width}: island height ${island.h}`);
    assert.ok(Math.abs(island.y - screen.y - 14 * u) < 0.5, `${width}: island top`);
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

test("a window's and a detail's edge is --frame-edge, and unset it is the 12 % hairline it was", async () => {
  const edge = (page, i, part) => page.evaluate(([i, part]) => getComputedStyle(document.querySelectorAll("device-frame")[i].shadowRoot.querySelector(part)).boxShadow, [i, part]);
  const html = `<device-frame device="window"><img src="/demo/screens/window-light.png" width="2560" height="1600" alt=""></device-frame>
    <device-frame device="window" style="--frame-edge: rgb(0 0 0 / .05)"><img src="/demo/screens/window-light.png" width="2560" height="1600" alt=""></device-frame>
    <device-frame device="detail" crop="0 0 400 300" style="--frame-edge: transparent"><img src="/demo/screens/window-light.png" width="2560" height="1600" alt=""></device-frame>`;
  const page = await open(html);
  assert.match(await edge(page, 0, ".window"), /rgba\(0, 0, 0, 0\.12\) 0px 0px 0px 1px/, "unset: as it was");
  assert.match(await edge(page, 1, ".window"), /rgba\(0, 0, 0, 0\.05\) 0px 0px 0px 1px/, "set: the page's");
  assert.match(await edge(page, 2, ".detail"), /rgba\(0, 0, 0, 0\) 0px 0px 0px 1px/, "a detail too, and none is none");
  await page.close();
  const dark = await open(html, { colorScheme: "dark" });
  assert.match(await edge(dark, 0, ".window"), /rgba\(255, 255, 255, 0\.12\) 0px 0px 0px 1px/, "unset in dark: as it was");
  assert.match(await edge(dark, 1, ".window"), /rgba\(0, 0, 0, 0\.05\) 0px 0px 0px 1px/, "set: the page's, in dark as well");
  assert.match(await edge(dark, 2, ".detail"), /rgba\(0, 0, 0, 0\) 0px 0px 0px 1px/, "a detail's, in dark as well");
  await dark.close();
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

// The showcase's pages, at frames.tor2dbear.com.
const PAGES = ["/", "/phone/", "/tablet/", "/duo/", "/window/", "/detail/", "/demo/tilt.html"];

test("the showcase: on every page, every frame draws, its pictures load, and nothing is fetched from elsewhere", async () => {
  for (const path of PAGES) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const hosts = new Set();
    const errors = [];
    page.on("request", (r) => hosts.add(new URL(r.url()).host));
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
    await page.goto(origin + path);
    await page.waitForFunction(() => customElements.get("device-frame"));
    const state = await page.evaluate(async () => {
      const imgs = [...document.images];
      imgs.forEach((i) => (i.loading = "eager"));
      await Promise.all(imgs.map((i) => i.decode().catch(() => {})));
      const frames = [...document.querySelectorAll("device-frame")];
      return { frames: frames.length, drawn: frames.filter((f) => f.shadowRoot?.querySelector("[part=device]")).length, broken: imgs.filter((i) => i.naturalWidth === 0).length, css: getComputedStyle(document.body).backgroundColor };
    });
    assert.ok(state.frames > 0 && state.drawn === state.frames, `${path}: ${JSON.stringify(state)}`);
    assert.equal(state.broken, 0, `${path}: every picture loads`);
    assert.notEqual(state.css, "rgba(0, 0, 0, 0)", `${path}: the stylesheet applies`);
    assert.deepEqual(errors, [], path);
    assert.deepEqual([...hosts], [new URL(origin).host], path);
    await page.close();
  }
});

test("the showcase: every page's menu leads to pages that exist, and marks the one you are on", async () => {
  for (const path of PAGES) {
    const page = await browser.newPage();
    await page.goto(origin + path);
    const links = await page.evaluate(() => [...document.querySelectorAll("header.top a")].map((a) => ({ href: a.href, current: a.getAttribute("aria-current") })));
    for (const { href } of links.filter((l) => l.href.startsWith(origin))) {
      const r = await page.request.get(href);
      assert.equal(r.status(), 200, `${path} → ${href}`);
    }
    const current = links.filter((l) => l.current === "page").map((l) => new URL(l.href).pathname);
    if (path !== "/") assert.deepEqual(current, [path], `${path} is marked in its menu`);
    await page.close();
  }
});

test("the showcase: no page scrolls sideways, on a phone or a computer", async () => {
  for (const [width, mobile] of [[390, true], [1280, false]])
    for (const path of PAGES) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, isMobile: mobile, hasTouch: mobile });
      await page.goto(origin + path);
      await page.waitForFunction(() => customElements.get("device-frame"));
      await page.waitForTimeout(200);
      // Try: a page that scrolls sideways moves.
      const x = await page.evaluate(() => (window.scrollTo(200, 0), window.scrollX));
      assert.equal(x, 0, `${path} at ${width}px`);
      await page.close();
    }
});

test("the iPhone page: the finish buttons change every phone on it", async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`${origin}/phone/`);
  await page.waitForFunction(() => customElements.get("device-frame"));
  await page.locator('[data-finish="purple"]').click();
  const finishes = await page.evaluate(() => [...document.querySelectorAll("device-frame:not([device=window])")].map((f) => f.getAttribute("finish")));
  assert.ok(finishes.length >= 4 && finishes.every((f) => f === "purple"), finishes.join());
  assert.equal(await page.locator('[data-finish="purple"]').getAttribute("aria-pressed"), "true");
  await page.close();
});

// ——— Poses ———

const fitScale = (page, i = 0) =>
  page.evaluate((i) => {
    const r = document.querySelectorAll("device-frame")[i].shadowRoot;
    return [Number(/scale\(([^)]+)\)/.exec(r.querySelector("iframe").style.transform)[1]), parseFloat(getComputedStyle(r.querySelector(".screen, .view")).width)];
  }, i);

test("a live page in a posed frame is scaled to the screen's own width, not to the box it covers", async () => {
  // Turned 90 degrees, the screen covers a box as wide as it is tall; tilted, a narrower one.
  // Either would have been taken for the screen's width.
  for (const pose of ["--frame-rotate: 90deg", "--frame-tilt-y: 50deg; --frame-tilt-x: 20deg", "--frame-skew-x: 20deg"]) {
    const page = await open(`<device-frame src="/demo/app.html" style="--frame-width: 20rem; ${pose}"></device-frame>
      <device-frame device="window" src="/demo/app.html" viewport="1000x500" style="--frame-width: 500px; ${pose}"></device-frame>`);
    await page.frameLocator("device-frame >> iframe").first().locator("h1").waitFor();
    for (const [i, vw] of [[0, 393], [1, 1000]]) {
      const [scale, width] = await fitScale(page, i);
      assert.ok(Math.abs(scale * vw - width) < 0.01, `${pose}, frame ${i}: ${scale} × ${vw} against ${width}`);
    }
    const covered = await rect(page, "device-frame >> .screen");
    assert.ok(Math.abs(covered.w - (await fitScale(page))[1]) > 5, `${pose}: the pose does change the covered box (${covered.w})`);
    await page.close();
  }
});

test("a page that transforms the element itself does not change the live page's scale", async () => {
  const page = await open(`<div style="transform: scale(.5) rotate(10deg)"><device-frame src="/demo/app.html" style="--frame-width: 20rem"></device-frame></div>`);
  await page.frameLocator("device-frame >> iframe").locator("h1").waitFor();
  const [scale, width] = await fitScale(page);
  assert.ok(Math.abs(scale * 393 - width) < 0.01, `${scale} × 393 against ${width}`);
  await page.close();
});

test("a pose keeps the element's box, and turns the device about its centre", async () => {
  const page = await open(`<div style="display:flex"><device-frame>${IMG}</device-frame><device-frame tilt="left">${IMG}</device-frame><device-frame style="--frame-rotate: 90deg">${IMG}</device-frame><span>after</span></div>`);
  const hosts = await page.evaluate(() => [...document.querySelectorAll("device-frame")].map((f) => {
    const h = f.getBoundingClientRect();
    const d = f.shadowRoot.querySelector("[part=device]").getBoundingClientRect();
    return { w: h.width, h: h.height, cx: h.x + h.width / 2 - (d.x + d.width / 2), cy: h.y + h.height / 2 - (d.y + d.height / 2), dw: d.width, dh: d.height };
  }));
  for (const h of hosts) assert.ok(Math.abs(h.w - hosts[0].w) < 0.01 && Math.abs(h.h - hosts[0].h) < 0.01, "same box, posed or not");
  assert.ok(Math.abs(hosts[2].cx) < 0.5 && Math.abs(hosts[2].cy) < 0.5, "turned about its centre");
  assert.ok(Math.abs(hosts[2].dw - hosts[0].dh) < 1 && Math.abs(hosts[2].dh - hosts[0].dw) < 1, "a quarter turn lies the phone on its side");
  await page.close();
});

test("a flat frame has an identity transform; flat or posed, one shadow, which nothing switches off", async () => {
  const page = await open(`<device-frame>${IMG}</device-frame><device-frame tilt="right">${IMG}</device-frame>
    <device-frame tilt="right" style="--frame-tilt-y: 0deg; --frame-tilt-x: 0deg; --frame-rotate: 0deg">${IMG}</device-frame>
    <device-frame device="window" style="--frame-rotate: -5deg">${IMG}</device-frame>`);
  const states = await page.evaluate(() => [...document.querySelectorAll("device-frame")].map((f) => {
    const r = f.shadowRoot;
    return { transform: getComputedStyle(r.querySelector("[part=device]")).transform, cast: [...r.querySelectorAll(".cast")].map((c) => getComputedStyle(c).opacity).join() };
  }));
  assert.equal(states[0].transform, "matrix(1, 0, 0, 1, 0, 0)", "flat: as before poses");
  assert.match(states[1].transform, /^matrix3d/);
  assert.deepEqual(states[2], states[0], "the element's own style overrides the preset");
  assert.ok(states.slice(0, 3).every((s) => s.cast === states[0].cast), `the same shadow, flat or posed: ${JSON.stringify(states)}`);
  assert.ok(Number(states[3].cast) < Number(states[0].cast), `a window's is lighter: ${JSON.stringify(states)}`);
  await page.close();
});

// Darkness of the strip just under a phone's bottom, at the given turn and settings.
async function shadowUnder(style) {
  const page = await open(`<style>body { margin: 0; background: #fff }</style><div style="padding: 80px 200px"><device-frame finish="white" style="--frame-width: 12rem; --frame-depth: 0px; ${style}">${IMG}</device-frame></div>`, { viewport: { width: 700, height: 700 } });
  await page.waitForFunction(() => document.querySelector("img").complete);
  const h = await rect(page, "device-frame");
  const [left, middle, right, far] = await darkness(page, [[h.x - 40, h.y + h.h + 10, 40, 20], [h.x + h.w * 0.3, h.y + h.h + 10, h.w * 0.4, 20], [h.x + h.w, h.y + h.h + 10, 40, 20], [h.x + h.w * 0.3, h.y + h.h + 70, h.w * 0.4, 20]]);
  await page.close();
  return { left, middle, right, far };
}

test("the shadow changes smoothly as the phone turns through upright", async () => {
  // It used to switch from one kind of shadow to another within a few degrees of upright.
  const seen = [];
  for (const a of [-4, -2, 0, 2, 4]) seen.push((await shadowUnder(`--frame-tilt-y: ${a}deg`)).middle);
  // A turn fades the shadow at the base, steadily: no jump between two degrees.
  for (let i = 1; i < seen.length; i++) assert.ok(Math.abs(seen[i] - seen[i - 1]) < 8, `turn by turn: ${seen.map((s) => s.toFixed(1)).join(" ")}`);
  assert.ok(seen[2] > 10, `and there is one: ${seen[2]}`);
});

test("the shadow follows --frame-light and --frame-lift, and --frame-shadow-color turns it off", async () => {
  const still = await shadowUnder("");
  const fromLeft = await shadowUnder("--frame-light: 45deg");
  const higher = await shadowUnder("--frame-lift: 8rem");
  const none = await shadowUnder("--frame-shadow-color: transparent");
  assert.ok(fromLeft.right > fromLeft.left + 5, `light from the left: it falls to the right: ${JSON.stringify(fromLeft)}`);
  assert.ok(Math.abs(still.right - still.left) < 2, `light from above: even: ${JSON.stringify(still)}`);
  assert.ok(higher.far > still.far + 3, `further from the page, the shadow reaches further down: ${higher.far} against ${still.far}`);
  assert.ok(none.middle < 1, `none: ${none.middle}`);
});

test("a posed device's shadow falls down the page, whichever way the device is turned", async () => {
  // A quarter turn: a box-shadow carried along with the device would fall to its side.
  const page = await open(`<style>body { margin: 0; background: #fff }</style><div style="padding: 200px"><device-frame finish="white" style="--frame-rotate: 90deg; --frame-width: 12rem">${IMG}</device-frame></div>`, { viewport: { width: 900, height: 900 } });
  await page.waitForFunction(() => document.querySelector("img").complete);
  const d = await page.evaluate(() => {
    const r = document.querySelector("device-frame").shadowRoot.querySelector("[part=device]").getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  });
  const png = (await page.screenshot()).toString("base64");
  // Mean darkness of a strip 12 px deep just outside each side, read back through a canvas.
  const dark = await page.evaluate(async ({ png, d }) => {
    const img = new Image();
    img.src = `data:image/png;base64,${png}`;
    await img.decode();
    const c = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height });
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0);
    const mean = (x, y, w, h) => {
      const p = g.getImageData(Math.round(x), Math.round(y), Math.round(w), Math.round(h)).data;
      let s = 0;
      for (let i = 0; i < p.length; i += 4) s += 255 - (p[i] + p[i + 1] + p[i + 2]) / 3;
      return s / (p.length / 4);
    };
    const m = 12, gap = 8;
    return {
      below: mean(d.x + d.w * 0.2, d.y + d.h + gap, d.w * 0.6, m),
      above: mean(d.x + d.w * 0.2, d.y - gap - m, d.w * 0.6, m),
      left: mean(d.x - gap - m, d.y + d.h * 0.2, m, d.h * 0.6),
      right: mean(d.x + d.w + gap, d.y + d.h * 0.2, m, d.h * 0.6),
    };
  }, { png, d });
  assert.ok(dark.below > 3 * Math.max(dark.left, dark.right, dark.above) && dark.below > 4, JSON.stringify(dark));
  await page.close();
});

test("a tablet is an iPad, standing or lying: its screen, status bar, camera, buttons and live page", async () => {
  const page = await open(`<device-frame device="tablet" style="--frame-width: 462px"><img src="/demo/screens/tablet-light.png" width="1668" height="2420" alt=""></device-frame>
    <device-frame device="tablet" orientation="landscape" date="Fri 5 Dec" style="--frame-width: 650px"><img src="/demo/screens/tablet-landscape-light.png" width="2420" height="1668" alt=""></device-frame>
    <device-frame device="tablet" src="/demo/app.html" style="--frame-width: 300px"></device-frame>
    <device-frame device="tablet" orientation="landscape" src="/demo/app.html" style="--frame-width: 400px"></device-frame>
    <device-frame device="tablet" tilt="left">${IMG}</device-frame>`, { viewport: { width: 1400, height: 2000 } });
  const parts = await page.evaluate(() => [...document.querySelectorAll("device-frame")].map((f) => {
    const r = f.shadowRoot, box = (q) => r.querySelector(q)?.getBoundingClientRect();
    const screen = box(".screen"), device = box("[part=device]");
    return {
      screen: screen.width / screen.height, device: device.width, island: !!r.querySelector(".island"), cam: box(".cam"),
      clock: r.querySelector(".clock")?.textContent, signal: r.querySelector(".signal svg"),
      top: r.querySelectorAll(".keys.front .btn.t").length, left: r.querySelectorAll(".keys.front .btn.l").length, right: r.querySelectorAll(".keys.front .btn.r").length,
      iframe: r.querySelector("iframe") && [r.querySelector("iframe").width, r.querySelector("iframe").height], sides: r.querySelectorAll(".body i").length,
      screenBox: [screen.left, screen.top, screen.right, screen.bottom],
    };
  }));
  const [standing, lying, live, liveLying, tilted] = parts;
  const near = (x, y, msg) => assert.ok(Math.abs(x - y) < 0.01, `${msg}: ${x} vs ${y}`);
  near(standing.screen, 834 / 1210, "an 834 × 1210 screen, standing"); near(lying.screen, 1210 / 834, "and 1210 × 834, lying");
  // The device is the screen and the bezel: 924 points wide standing, 1300 lying, at half a pixel a point.
  assert.ok(Math.abs(standing.device - 462) < 0.5 && Math.abs(lying.device - 650) < 0.5);
  assert.equal(standing.island, false, "no Dynamic Island");
  assert.equal(standing.clock, "9:41Tue 9 Jan"); assert.equal(lying.clock, "9:41Fri 5 Dec");
  assert.equal(standing.signal, null, "a Wi-Fi iPad has no signal");
  // The camera in the bezel: on the right standing, at the top lying.
  assert.ok(standing.cam.left > standing.screenBox[2] && Math.abs((standing.cam.top + standing.cam.bottom) / 2 - (standing.screenBox[1] + standing.screenBox[3]) / 2) < 1, "camera at the right, halfway");
  assert.ok(lying.cam.bottom < lying.screenBox[1] && Math.abs((lying.cam.left + lying.cam.right) / 2 - (lying.screenBox[0] + lying.screenBox[2]) / 2) < 1, "camera at the top, halfway");
  assert.deepEqual([standing.top, standing.left, standing.right], [1, 0, 2], "top button on top, volume on the right");
  assert.deepEqual([lying.top, lying.left, lying.right], [2, 1, 0], "turned a quarter to the left");
  assert.deepEqual(live.iframe, ["834", "1166"]); assert.deepEqual(liveLying.iframe, ["1210", "790"]);
  assert.equal(tilted.sides, 40, "a tilted iPad is a solid");
  // The date changes in place.
  await page.evaluate(() => document.querySelectorAll("device-frame")[1].setAttribute("date", "Sat 6 Dec"));
  assert.equal(await page.evaluate(() => document.querySelectorAll("device-frame")[1].shadowRoot.querySelector(".date").textContent), "Sat 6 Dec");
  await page.close();
});

test("a Duo folds: open across two halves, half-folded like a book, or closed on its outer screen", async () => {
  const inner = '<img src="/demo/screens/duo-light.png" width="1902" height="1338" alt="Tides, open">';
  const page = await open(`<device-frame device="duo" style="--frame-width: 992.6px">${inner}</device-frame>
    <device-frame device="duo" fold="half" src="/demo/app.html">${inner}</device-frame>
    <device-frame device="duo" style="--frame-fold: 120deg">${inner}</device-frame>
    <device-frame device="duo" fold="closed" style="--frame-width: 508px">${inner}<img slot="cover" src="/demo/screens/duo-outer-light.png" width="932" height="1356" alt="Tides, closed"></device-frame>
    <device-frame device="duo" fold="closed">${inner}</device-frame>
    <device-frame device="duo" fold="closed" src="/demo/app.html"></device-frame>`, { viewport: { width: 1400, height: 2400 } });
  await page.waitForFunction(() => [...document.querySelectorAll("img")].every((i) => i.complete && i.naturalWidth));
  const parts = await page.evaluate(() => [...document.querySelectorAll("device-frame")].map((f) => {
    const r = f.shadowRoot, box = (q) => r.querySelector(q)?.getBoundingClientRect(), device = box("[part=device]");
    // How far a half is turned: its own turn and its bend's, slice by slice, summed to the Duo.
    const leaf = (q) => {
      let e = r.querySelector(q), a = 0;
      if (!e) return null;
      for (; e && !e.classList.contains("duo"); e = e.parentElement) {
        const t = getComputedStyle(e).transform;
        if (t && t !== "none") { const m = new DOMMatrix(t); a += Math.atan2(-m.m13, m.m11) * 180 / Math.PI; }
      }
      return Math.round(a * 10) / 10;
    };
    const half = r.querySelector(".leaf.r .half");
    return {
      w: device.width, h: device.height, leaves: r.querySelectorAll(".leaf").length,
      l: leaf(".leaf.l"), rt: leaf(".leaf.r"),
      bg: half && getComputedStyle(half).backgroundImage, src: f.querySelector("img")?.currentSrc,
      island: box(".island"), screen: box(".screen") || box(".leaf.r .half"),
      shown: [...(r.querySelector(".screen slot")?.assignedElements({ flatten: true }) || [])].map((e) => e.alt),
      // The picture the closed screen shows: it fills the screen, a plain <img> as much as a <picture>.
      fills: (() => {
        const scr = box(".screen"), img = [...(r.querySelector(".screen slot")?.assignedElements({ flatten: true }) || [])][0];
        if (!scr || !img) return null;
        const b = img.getBoundingClientRect();
        return [b.left - scr.left, b.top - scr.top, b.width - scr.width, b.height - scr.height].every((d) => Math.abs(d) < 0.5);
      })(),
      halves: [...r.querySelectorAll(".half")].map((e) => [e.getBoundingClientRect().width, e.getBoundingClientRect().height]),
      hinge: device.left + device.width / 2,
      home: [...r.querySelectorAll(".home")].some((e) => getComputedStyle(e).display !== "none"),
      clock: box(".time"), ring: box(".icons"),
      glyphs: [...r.querySelectorAll(".icons > span")].filter((e) => e.querySelector("svg") && getComputedStyle(e).display !== "none").map((e) => e.className),
      iframe: r.querySelector("iframe") && [r.querySelector("iframe").width, r.querySelector("iframe").height],
      sides: r.querySelectorAll(".leaf .body i").length, slices: r.querySelectorAll(".seg").length,
    };
  }));
  const [open_, half, some, closed, bare, live] = parts;
  const near = (x, y, msg, d = 0.5) => assert.ok(Math.abs(x - y) < d, `${msg}: ${x} vs ${y}`);
  // Open: 992.6 × 710.6 points, a point a pixel here; two halves, flat, each with the picture.
  near(open_.w, 992.6, "open, its width"); near(open_.h, 710.6, "and its height");
  assert.equal(open_.leaves, 2);
  assert.equal(open_.l, 0, "flat"); assert.equal(open_.rt, 0, "flat");
  assert.ok(open_.bg.includes(open_.src), "the picture in each half");
  assert.equal(open_.island, undefined, "no Dynamic Island: the inner camera is under the screen");
  // The status bar is a column at the top right: the clock, and Wi-Fi in a ring under it.
  assert.ok(open_.clock.left > open_.hinge && open_.ring.top > open_.clock.bottom, "clock and ring at the top right");
  near((open_.clock.left + open_.clock.right) / 2, (open_.ring.left + open_.ring.right) / 2, "one column", 1);
  assert.equal(open_.home, false, "no home indicator");
  assert.deepEqual(open_.glyphs, ["battery", "wifi"], "Wi-Fi inside the battery's ring, no signal");
  // The ring is the battery: full by default; at 20, red with its number.
  const ring = (el) => page.evaluate((i) => {
    const r = document.querySelectorAll("device-frame")[i].shadowRoot.querySelector(".icons .battery svg");
    return [r.querySelectorAll("path")[1].getAttribute("stroke-dasharray"), r.querySelectorAll("path")[1].getAttribute("stroke"), r.querySelector("text")?.textContent ?? null];
  }, el);
  assert.deepEqual(await ring(0), ["100 100", "currentColor", null]);
  await page.evaluate(() => document.querySelector("device-frame").setAttribute("battery", "20"));
  assert.deepEqual(await ring(0), ["20 100", "#ff3b30", "20"]);
  // Empty or not a number is full; out of range is clamped; at 0 no line is drawn at all.
  const level = (v) => page.evaluate((v) => { const f = document.querySelector("device-frame"); f.setAttribute("battery", v);
    const paths = f.shadowRoot.querySelectorAll(".icons .battery svg path"); return paths.length > 1 ? paths[1].getAttribute("stroke-dasharray") : "none"; }, v);
  assert.equal(await level(""), "100 100"); assert.equal(await level("abc"), "100 100");
  assert.equal(await level("150"), "100 100"); assert.equal(await level("-5"), "none");
  await page.evaluate(() => document.querySelector("device-frame").removeAttribute("battery"));
  assert.equal(await ring(0).then((r) => r[0]), "100 100", "removed: full again");
  // Closed too, and in place: the live page is not reloaded.
  assert.deepEqual(await ring(3), ["100 100", "currentColor", null], "the closed Duo's ring");
  const kept = await page.evaluate(() => { const f = document.querySelectorAll("device-frame")[5], before = f.shadowRoot.querySelector("iframe");
    f.setAttribute("battery", "40"); return f.shadowRoot.querySelector("iframe") === before && f.shadowRoot.querySelectorAll(".icons .battery svg path")[1].getAttribute("stroke-dasharray"); });
  assert.equal(kept, "40 100", "a closed live Duo's battery changes in place");
  // Each flat half shows its half of the inner screen, 951 × 669 points, less the 24 of its bend.
  for (const [w, h] of open_.halves) { near(w, 469.5, "a half's width"); near(h, 669, "a half's height"); }
  // Half: each half turned 45 degrees about the hinge, the other way from the other; no live page.
  // Half: each half turned 45 degrees in all, the other way from the other, through its bend.
  assert.equal(half.l, 45); assert.equal(half.rt, -45);
  assert.equal(half.iframe, null, "an open Duo is a picture");
  assert.equal(some.l, 30, "--frame-fold: 120deg turns each half 30 degrees");
  assert.equal(open_.sides, 2 * (3 + 2 * 18), "each half's sides: three straight, two corners of eighteen facets");
  assert.equal(open_.slices, 6, "a bend of three slices each side of the hinge");
  // Closed: 508 × 711 points with the hinge's wider bezel, the outer screen, its island near the top right.
  near(closed.w, 508); near(closed.h, 508 * 711.2 / 507.6, "closed, its shape", 1);
  near(closed.screen.width / closed.screen.height, 466 / 678, "the outer screen", 0.005);
  // No Dynamic Island: the camera in a hole, 6 mm – 36 points – across, near the top right.
  near(closed.island.width, closed.island.height, "a round hole"); near(closed.island.width, 36 * 508 / 507.6, "36 points across");
  assert.ok((closed.island.left + closed.island.right) / 2 - closed.screen.left > closed.screen.width * 0.85, "near the top right");
  assert.ok(closed.clock.top > closed.island.bottom && closed.ring.top > closed.clock.bottom, "closed: the hole, the clock, the ring, down the right");
  assert.equal(closed.home, false, "no home indicator, closed either");
  assert.deepEqual(closed.shown, ["Tides, closed"], "the cover picture");
  assert.deepEqual(bare.shown, ["Tides, open"], "or the inner one, without a cover");
  assert.equal(closed.fills, true, "a plain <img> as the cover fills the outer screen");
  assert.equal(bare.fills, true, "and so does the inner one, without a cover");
  assert.deepEqual(live.iframe, ["382", "678"], "closed, a live page left of the strip down the right, which an iframe can't be told of");
  await page.close();
});

test("an open Duo covers its screen with a picture of another shape, as a phone does, not stretched", async () => {
  // A tall picture (786 × 1704) is cut at the bottom; a wide one (2560 × 1600) at both sides.
  const page = await open(`<device-frame device="duo" style="--frame-width: 992.6px"><img src="/demo/screens/phone-light.png" alt=""></device-frame>
    <device-frame device="duo" style="--frame-width: 992.6px"><img src="/demo/screens/window-light.png" alt=""></device-frame>`, { viewport: { width: 1000, height: 1600 } });
  await page.waitForFunction(() => [...document.querySelectorAll("img")].every((i) => i.complete && i.naturalWidth));
  await page.waitForTimeout(100);
  const [tall, wide] = await page.evaluate(() => [...document.querySelectorAll("device-frame")].map((f) =>
    ["l", "r"].map((side) => {
      const st = getComputedStyle(f.shadowRoot.querySelector(`.leaf.${side} .half`));
      return [...st.backgroundSize.split(" "), st.backgroundPositionX].map(parseFloat);
    })));
  const near = (x, y, msg) => assert.ok(Math.abs(x - y) < 0.6, `${msg}: ${x} vs ${y}`);
  // A point is a pixel here. Tall: 951 wide, 1704 × 951 / 786 high, the right half 475.5 along.
  for (const [w, h] of tall) { near(w, 951, "tall, its width"); near(h, 1704 * 951 / 786, "tall, its height"); }
  near(tall[0][2], 0, "the left half from the picture's left edge"); near(tall[1][2], -481.5, "the right half from past its bend");
  // Wide: 669 high, 2560 × 669 / 1600 wide, centred: as much cut at each side.
  const ww = 2560 * 669 / 1600;
  for (const [w, h] of wide) { near(w, ww, "wide, its width"); near(h, 669, "wide, its height"); }
  near(wide[0][2], (951 - ww) / 2, "centred across"); near(wide[1][2], (951 - ww) / 2 - 481.5, "the right half follows on, past its bend");
  await page.close();
});

test("a Duo's fold can be animated, and scroll=\"unfold\" opens it as it comes up the page", async () => {
  // --frame-fold is a registered angle: a transition moves it through every angle between.
  const page = await open(`<device-frame device="duo" style="transition: --frame-fold 1s linear">${IMG}</device-frame>
    <div style="height: 3000px"></div>
    <device-frame device="duo" scroll="unfold">${IMG}</device-frame>
    <div style="height: 3000px"></div>`, { viewport: { width: 900, height: 700 } });
  const fold = (i) => page.evaluate((i) => getComputedStyle(document.querySelectorAll("device-frame")[i]).getPropertyValue("--frame-fold").trim(), i);
  assert.equal(await fold(0), "180deg", "flat, unset");
  await page.evaluate(() => document.querySelector("device-frame").setAttribute("fold", "half"));
  await page.waitForTimeout(400);
  const mid = parseFloat(await fold(0));
  assert.ok(mid > 95 && mid < 175, `on its way: ${mid}`);
  // scroll="unfold", below the window: folded, each half turned 45 degrees.
  const turned = () => page.evaluate(() => { const f = document.querySelectorAll("device-frame")[1];
    return getComputedStyle(f.shadowRoot.querySelector(".stage")).getPropertyValue("--leaf").trim(); });
  assert.match(await turned(), /^calc\(45deg \* 1\)$|^45deg$/, "folded while it waits below the window");
  // Past the middle of the window: flat, and it stays so.
  await page.evaluate(() => document.querySelectorAll("device-frame")[1].scrollIntoView({ block: "start" }));
  await page.waitForTimeout(300);
  assert.match(await turned(), /^calc\(45deg \* 0\)$|^0deg$/, "flat once it is up the window");
  await page.close();
});

test("battery changes only a Duo's ring, never a phone's or a tablet's battery icon", async () => {
  const page = await open(`<device-frame>${IMG}</device-frame><device-frame device="tablet">${IMG}</device-frame>`);
  const icons = () => page.evaluate(() => [...document.querySelectorAll("device-frame")].map((f) => f.shadowRoot.querySelector(".icons .battery svg").getAttribute("viewBox")));
  const before = await icons();
  await page.evaluate(() => { for (const f of document.querySelectorAll("device-frame")) f.setAttribute("battery", "20"); });
  assert.deepEqual(await icons(), before, "set: the same icons");
  await page.evaluate(() => { for (const f of document.querySelectorAll("device-frame")) f.removeAttribute("battery"); });
  assert.deepEqual(await icons(), before, "removed: the same icons");
  await page.close();
});

test("the Duo's own custom properties do not come in from the page to other devices", async () => {
  const markup = `<device-frame tilt="left" style="--frame-width: 300px">${IMG}</device-frame>`;
  const read = (page) => page.evaluate(() => {
    const r = document.querySelector("device-frame").shadowRoot;
    return [getComputedStyle(r.querySelector("[part=device]")).transform, r.querySelector(".island").getBoundingClientRect().left, getComputedStyle(r.querySelector(".bezel")).paddingLeft];
  });
  const plain = await open(markup);
  const before = await read(plain);
  await plain.close();
  const page = await open(`<style>body { --leaf: 1px; --bz-x: 20; --island-left: 0px; }</style>${markup}`);
  assert.deepEqual(await read(page), before, "a phone's pose, island and bezel stay as they are");
  await page.close();
});

test("a detail shows its crop of the picture, scaled to its width, and nothing else", async () => {
  // A 786 × 1704 picture; the crop is 393 × 103 from (100, 246): half its width, at 300px wide.
  const page = await open(`<device-frame device="detail" crop="100 246 393 103" style="--frame-width: 300px">
      <picture><img src="/demo/screens/phone-light.png" width="786" height="1704" alt="Two places"></picture></device-frame>
    <device-frame device="detail" style="--frame-width: 200px"><img src="/demo/screens/phone-light.png" alt=""></device-frame>
    <device-frame device="detail" src="/demo/app.html"><img src="/demo/screens/phone-light.png" width="786" height="1704" alt=""></device-frame>`);
  await page.waitForFunction(() => [...document.querySelectorAll("img")].every((i) => i.complete && i.naturalWidth));
  const [a, b, c] = await page.evaluate(() => [...document.querySelectorAll("device-frame")].map((f) => {
    const box = f.shadowRoot.querySelector("[part=screen]").getBoundingClientRect();
    const img = f.querySelector("img").getBoundingClientRect();
    return { w: box.width, h: box.height, dx: img.left - box.left, dy: img.top - box.top, iw: img.width, iframe: !!f.shadowRoot.querySelector("iframe"),
      status: !!f.shadowRoot.querySelector(".status, .bar, .body") };
  }));
  const near = (x, y, msg) => assert.ok(Math.abs(x - y) < 1, `${msg}: ${x} vs ${y}`);
  near(a.w, 300, "the crop's width"); near(a.h, 300 * 103 / 393, "the crop's shape");
  near(a.iw, 600, "the picture at the crop's scale"); near(a.dx, -100 * 300 / 393, "moved left by x"); near(a.dy, -246 * 300 / 393, "and up by y");
  assert.equal(a.status, false, "no device drawn round it");
  // No crop, and no size attributes: the whole picture, from its natural size.
  near(b.w, 200, "the whole picture's width"); near(b.h, 200 * 1704 / 786, "the whole picture's shape"); near(b.dx, 0, "from its corner");
  assert.equal(c.iframe, false, "a detail is never a live page");
  // A new crop applies in place.
  await page.evaluate(() => document.querySelector("device-frame").setAttribute("crop", "0 0 786 393"));
  near(await page.evaluate(() => document.querySelector("device-frame").shadowRoot.querySelector("[part=screen]").getBoundingClientRect().height), 150, "the new crop's shape");
  await page.close();
});

test("the playground: its sliders pose the device chosen, and write the markup to copy", async () => {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${origin}/demo/tilt.html`);
  await page.locator('input[name="--frame-rotate"]').fill("12");
  const read = () => page.evaluate(() => {
    const shown = [...document.querySelectorAll(".stage device-frame")].find((f) => getComputedStyle(f).display !== "none");
    return [document.querySelector("pre code").textContent, document.querySelector("output").value, shown.getAttribute("device") || "phone",
      getComputedStyle(shown.shadowRoot.querySelector("[part=device]")).transform, document.querySelector('[name="--frame-depth"]').disabled];
  });
  const [code, output, device, transform, depthOff] = await read();
  assert.deepEqual(errors, []);
  assert.match(code, /--frame-rotate: 12deg/);
  assert.equal(output, "12deg");
  assert.equal(device, "phone");
  assert.match(transform, /^matrix3d/);
  assert.equal(depthOff, false);
  await page.locator('input[value="window"]').check();
  const [code2, , device2, , depthOff2] = await read();
  assert.equal(device2, "window", "the window, alone");
  assert.match(code2, /^<device-frame device="window" style="[^"]*--frame-rotate: 12deg/);
  assert.equal(depthOff2, true, "a window has no depth to set");
  await page.locator('input[value="detail"]').check();
  const [code3, , device3, transform3, depthOff3] = await read();
  assert.equal(device3, "detail", "the detail, alone");
  assert.match(code3, /^<device-frame device="detail" crop="[\d ]+" style="[^"]*--frame-rotate: 12deg/);
  assert.match(transform3, /^matrix3d/);
  assert.equal(depthOff3, true, "a detail has no depth to set");
  await page.locator('input[value="tablet"]').check();
  const [code4, , device4, , depthOff4] = await read();
  assert.equal(device4, "tablet", "the iPad, alone");
  assert.match(code4, /^<device-frame device="tablet" orientation="landscape" style="[^"]*--frame-rotate: 12deg/);
  assert.equal(depthOff4, false, "an iPad has depth");
  assert.equal(await page.locator('input[name="--frame-depth"]').inputValue(), "2.1", "an iPad's own");
  assert.doesNotMatch(code4, /--frame-depth/, "its own depth is not written out");
  assert.equal(await page.locator('input[name="--frame-fold"]').isDisabled(), true, "only the Duo folds");
  await page.locator('input[value="duo"]').check();
  await page.locator('input[name="--frame-fold"]').fill("100");
  const [code5, , device5] = await read();
  assert.equal(device5, "duo", "the Duo, alone");
  assert.match(code5, /^<device-frame device="duo" style="[^"]*--frame-fold: 100deg/);
  await page.close();
});

// ——— Depth and scroll ———

// Mean darkness (0–255) of page regions, read from a screenshot through a canvas.
async function darkness(page, boxes) {
  const png = (await page.screenshot()).toString("base64");
  return page.evaluate(async ({ png, boxes }) => {
    const img = new Image();
    img.src = `data:image/png;base64,${png}`;
    await img.decode();
    const c = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height });
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0);
    return boxes.map(([x, y, w, h]) => {
      const p = g.getImageData(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))).data;
      let s = 0;
      for (let i = 0; i < p.length; i += 4) s += 255 - (p[i] + p[i + 1] + p[i + 2]) / 3;
      return s / (p.length / 4);
    });
  }, { png, boxes });
}

test("a folded Duo shows no light seam across its bend, small and at 2x and 3x", async () => {
  // A solid mid-grey picture on a white page: any seam between slices, or between the bend and a
  // half, shows as a column lighter than the screen around it.
  for (const scale of [2, 3]) {
    const page = await browser.newPage({ viewport: { width: 700, height: 600 }, deviceScaleFactor: scale });
    await page.goto(`${origin}/t.html?${encodeURIComponent(`<style>body { margin: 0; background: #fff }</style><div style="padding: 60px"><device-frame device="duo" fold="half" style="--frame-width: 24rem; --frame-tilt-x: 12deg; --frame-shadow-color: transparent"></device-frame></div>`)}`);
    await page.evaluate(() => {
      const c = Object.assign(document.createElement("canvas"), { width: 1902, height: 1338 });
      const g = c.getContext("2d"); g.fillStyle = "#808080"; g.fillRect(0, 0, c.width, c.height);
      const img = Object.assign(new Image(), { src: c.toDataURL(), width: 1902, height: 1338, alt: "" });
      document.querySelector("device-frame").append(img);
      return img.decode();
    });
    await page.waitForTimeout(150);
    const mid = await page.evaluate(() => { const b = document.querySelector("device-frame").shadowRoot.querySelector(".duo").getBoundingClientRect(); return [b.left, b.right, b.top + b.height / 2]; });
    const png = (await page.screenshot()).toString("base64");
    const worst = await page.evaluate(async ({ png, mid, scale }) => {
      const img = new Image(); img.src = `data:image/png;base64,${png}`; await img.decode();
      const c = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height });
      const g = c.getContext("2d"); g.drawImage(img, 0, 0);
      // Across the middle of the screen, over the middle third of the Duo: the bend and its joins.
      const [l, r, y] = mid.map((v) => Math.round(v * scale)), x0 = Math.round(l + (r - l) / 3), x1 = Math.round(r - (r - l) / 3);
      const p = g.getImageData(x0, y, x1 - x0, 1).data;
      let most = 0;
      for (let i = 0; i < p.length; i += 4) most = Math.max(most, (p[i] + p[i + 1] + p[i + 2]) / 3);
      return most;
    }, { png, mid, scale });
    assert.ok(worst < 150, `no light seam at ${scale}x: brightest ${worst}`);
    await page.close();
  }
});

test("a folded Duo is two plates on a hinge: the spine set in between them at 90 degrees, out past them near shut", async () => {
  // Seen from straight above, far off: past the hinge, at 90 degrees, the outline ends in the two
  // plates' back corners, apart, with the spine set in between – two tips on a row. The spine stays
  // put as the plates turn, so near shut it is out past their corners: one run from the tip. An arc
  // round the bend, a point, or a spine flush with the corners whatever the fold, fails one or other.
  const tip = async (fold) => {
    const page = await browser.newPage({ viewport: { width: 700, height: 600 }, deviceScaleFactor: 3 });
    await page.goto(`${origin}/t.html?${encodeURIComponent(`<style>body { margin: 0; background: #fff }</style><div style="padding: 60px"><device-frame device="duo" style="--frame-fold: ${fold}; --frame-width: 30rem; --frame-tilt-x: -90deg; --frame-perspective: 1000000cqw; --frame-shadow-color: transparent"></device-frame></div>`)}`);
    await page.evaluate(() => customElements.whenDefined("device-frame"));
    await page.waitForTimeout(150);
    const png = (await page.screenshot()).toString("base64");
    const rows = await page.evaluate(async (png) => {
      const img = new Image(); img.src = `data:image/png;base64,${png}`; await img.decode();
      const c = Object.assign(document.createElement("canvas"), { width: img.width, height: img.height });
      const g = c.getContext("2d"); g.drawImage(img, 0, 0);
      const dark = (x, y) => { const p = g.getImageData(x, y, 1, 1).data; return (p[0] + p[1] + p[2]) / 3 < 200; };
      // The dark runs along a row.
      const runs = (y) => { let n = 0, was = false; for (let x = 0; x < img.width; x++) { const d = dark(x, y); if (d && !was) n++; was = d; } return n; };
      let top = 0; while (top < img.height && runs(top) === 0) top++;
      return Array.from({ length: 40 }, (_, i) => runs(top + i));
    }, png);
    await page.close();
    // Rows with two runs just below the tip: the corners apart.
    return [rows.slice(0, 12).filter((n) => n === 2).length, rows.join("")];
  };
  const [half, halfRows] = await tip("90deg");
  assert.ok(half >= 4, `at 90 degrees, two corners apart at the tip, the spine set in between: ${halfRows}`);
  const [shut, shutRows] = await tip("20deg");
  assert.ok(shut === 0, `near shut, the spine out past the corners, one run at the tip: ${shutRows}`);
});

test("a tilted phone shows its side on the side that turns towards you, and only there", async () => {
  // Turned to face left, the right side comes towards the viewer: the metal shows just past the
  // front's right edge. The left side turns away and shows nothing.
  const sides = async (style) => {
    const page = await open(`<style>body { margin: 0; background: #fff }</style><div style="padding: 120px"><device-frame finish="black" style="--frame-width: 14rem; --frame-tilt-y: -35deg; --frame-shadow-color: transparent; ${style}">${IMG}</device-frame></div>`, { viewport: { width: 700, height: 900 } });
    await page.waitForFunction(() => document.querySelector("img").complete);
    const d = await page.evaluate(() => {
      const r = document.querySelector("device-frame").shadowRoot.querySelector("[part=device]").getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    });
    const [right, left] = await darkness(page, [[d.x + d.w + 1, d.y + d.h * 0.3, 3, d.h * 0.4], [d.x - 4, d.y + d.h * 0.3, 3, d.h * 0.4]]);
    await page.close();
    return { right, left };
  };
  const deep = await sides("");
  const flat = await sides("--frame-depth: 0px");
  assert.ok(deep.right > 120 && flat.right < 20, `right side: ${JSON.stringify({ deep, flat })}`);
  assert.ok(deep.left < 20 && flat.left < 20, `left side: ${JSON.stringify({ deep, flat })}`);
});

test("leaning back shows the bottom edge; a flat phone has no depth to show, and a window none at all", async () => {
  const page = await open(`<device-frame tilt="back">${IMG}</device-frame><device-frame>${IMG}</device-frame><div style="--frame-depth: 0px"><device-frame tilt="back">${IMG}</device-frame></div>
    <device-frame device="window" tilt="left" style="--frame-depth: 10cqw">${IMG}</device-frame>`);
  // How far the bottom side reaches below the front, on the page: its strip's projected height.
  const bottoms = await page.evaluate(() => [...document.querySelectorAll("device-frame:not([device])")].map((f) =>
    f.shadowRoot.querySelectorAll(".body i")[2].getBoundingClientRect().height));
  const host = await rect(page, "device-frame");
  const expected = 0.115 * host.w * Math.sin((34 * Math.PI) / 180);
  // Without perspective it would reach depth × sin 34°; perspective draws its far edge in towards
  // the middle, by a third here.
  assert.ok(bottoms[0] > expected * 0.5 && bottoms[0] < expected * 1.02, `leaning back: ${bottoms[0]} against at most ${expected}`);
  assert.ok(bottoms[1] < 0.01, `flat: ${bottoms[1]}`);
  assert.ok(bottoms[2] < 0.01, `a depth set on a parent applies: ${bottoms[2]}`);
  assert.equal(await page.evaluate(() => document.querySelector("device-frame[device=window]").shadowRoot.querySelector(".body, .k")), null, "a window has no depth, even when given one");
  await page.close();
});

const swingAt = async (page, top) => {
  await page.evaluate((top) => window.scrollTo(0, top), top);
  await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
  return page.evaluate(() => [...document.querySelectorAll("device-frame")].map((f) => Number(getComputedStyle(f.shadowRoot.querySelector(".stage")).getPropertyValue("--device-frame-swing"))));
};
const SCROLLING = `<style>body { margin: 0 } .gap { height: 1000px }</style><div class="gap"></div>
  <device-frame scroll="turn" style="--frame-width: 10rem">${IMG}</device-frame><device-frame scroll="rise" style="--frame-width: 10rem">${IMG}</device-frame><div class="gap"></div><div class="gap"></div>`;

test("scroll='turn' turns the phone from one side to the other as it passes; scroll='rise' straightens it by the middle", async () => {
  const page = await open(SCROLLING, { viewport: { width: 800, height: 800 } });
  const h = (await rect(page, "device-frame")).h;
  // Its top just inside the bottom of the viewport; centred; its bottom just inside the top.
  const entering = await swingAt(page, 1000 - 800 + 20);
  const centred = await swingAt(page, 1000 + h / 2 - 400);
  const leaving = await swingAt(page, 1000 + h - 20);
  assert.ok(entering[0] > 0.8 && Math.abs(centred[0]) < 0.05 && leaving[0] < -0.8, `turn: ${[entering[0], centred[0], leaving[0]]}`);
  assert.ok(entering[1] > 0.8 && Math.abs(centred[1]) < 0.05 && Math.abs(leaving[1]) < 0.05, `rise: ${[entering[1], centred[1], leaving[1]]}`);
  // And the pose really moves, the sides and the buttons with it: turned while entering, flat when centred.
  // The right side's strip, seen from the front: as wide as the turn shows it. And a button's depth.
  const sweeps = () => page.evaluate(() => {
    const r = document.querySelector("device-frame").shadowRoot;
    return [r.querySelectorAll(".body i")[1].getBoundingClientRect().width, parseFloat(getComputedStyle(r.querySelector(".k")).width)];
  });
  await swingAt(page, 1000 - 800 + 20);
  assert.match(await page.evaluate(() => getComputedStyle(document.querySelector("device-frame").shadowRoot.querySelector("[part=device]")).transform), /^matrix3d/);
  const turned = await sweeps();
  assert.ok(turned.every((x) => Math.abs(x) > 0.01), `sides and buttons swept while turned: ${turned}`);
  await swingAt(page, 1000 + h / 2 - 400);
  assert.ok((await sweeps()).every((x) => Math.abs(x) < 0.01), "and not when upright");
  await page.close();
});

test("with reduced motion, a scrolling frame keeps its still pose", async () => {
  const page = await open(SCROLLING, { viewport: { width: 800, height: 800 }, reducedMotion: "reduce" });
  for (const top of [220, 1000, 1300]) assert.deepEqual(await swingAt(page, top), [0, 0], `at ${top}`);
  await page.close();
});

test("with reduced motion, scroll=\"unfold\" leaves a Duo at its own fold, not flat", async () => {
  const page = await open(`<device-frame device="duo" fold="half" scroll="unfold">${IMG}</device-frame>
    <device-frame device="duo" scroll="unfold" style="--frame-fold: 120deg">${IMG}</device-frame>`, { viewport: { width: 900, height: 700 }, reducedMotion: "reduce" });
  const leaves = await page.evaluate(() => [...document.querySelectorAll("device-frame")].map((f) =>
    f.shadowRoot.querySelector(".leaf.r").getBoundingClientRect().width / f.shadowRoot.querySelector(".duo").getBoundingClientRect().width));
  // Flat, a half is 0.48 of the Duo wide, seen from the front; turned 45 degrees, about 0.37; 30, 0.44.
  assert.ok(leaves[0] < 0.41, `fold="half" stays folded: ${leaves[0]}`);
  assert.ok(leaves[1] > 0.41 && leaves[1] < 0.465, `--frame-fold: 120deg stays at its angle: ${leaves[1]}`);
  await page.close();
});

test("perspective never makes a tilted device larger than its box: its nearest corner lies in the page", async () => {
  const page = await open(`<div style="display: flex; gap: 100px; padding: 100px">
    <device-frame tilt="back">${IMG}</device-frame><device-frame tilt="left">${IMG}</device-frame>
    <device-frame style="--frame-tilt-x: -40deg; --frame-tilt-y: 30deg; --frame-depth: 0px">${IMG}</device-frame>
    <device-frame device="window" style="--frame-width: 400px; --frame-tilt-x: 40deg">${IMG}</device-frame></div>`, { viewport: { width: 1600, height: 1200 } });
  const seen = await page.evaluate(() => [...document.querySelectorAll("device-frame")].map((f) => {
    const h = f.getBoundingClientRect(), d = f.shadowRoot.querySelector("[part=device]").getBoundingClientRect();
    return { w: d.width / h.width, h: d.height / h.height };
  }));
  for (const [i, s] of seen.entries()) assert.ok(s.w <= 1.002 && s.h <= 1.002, `frame ${i}: ${JSON.stringify(s)}`);
  // Leaning back, the bottom edge is the nearest and keeps the full width.
  assert.ok(seen[0].w > 0.995, `leaning back keeps its width: ${seen[0].w}`);
  await page.close();
});

test("the side grows smoothly as the phone turns: never back, never in jumps", async () => {
  // Measured in pixels, where it is seen: how far the side reaches past the front's right edge,
  // turn by turn. A side drawn with rounded offsets grew in jumps and shrank in between.
  const page = await open(`<style>body { margin: 0; background: #fff; padding: 60px 200px }</style><device-frame finish="black" style="--frame-width: 16rem; --frame-shadow-color: transparent">${IMG}</device-frame>`, { viewport: { width: 800, height: 760 }, deviceScaleFactor: 2 });
  await page.waitForFunction(() => document.querySelector("img").complete);
  const seen = [];
  for (let a = 10; a <= 16; a += 0.5) {
    await page.evaluate((a) => document.querySelector("device-frame").style.setProperty("--frame-tilt-y", `-${a}deg`), a);
    await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
    const d = await page.evaluate(() => { const r = document.querySelector("device-frame").shadowRoot.querySelector("[part=device]").getBoundingClientRect(); return { right: r.right, mid: r.top + r.height / 2 }; });
    // At twice the pixels: 40 device pixels, starting just past the front's edge.
    const x = Math.floor(d.right * 2) + 2;
    const [dark] = await darkness(page, [[x, d.mid * 2, 40, 1]]);
    seen.push((x + (dark / 255) * 40) / 2 - d.right); // where the dark run ends, past the front's edge
  }
  for (let i = 1; i < seen.length; i++) assert.ok(seen[i] >= seen[i - 1] - 0.05, `step ${i}: ${seen.map((s) => s.toFixed(2)).join(" ")}`);
  assert.ok(seen.at(-1) - seen[0] > 1.5, `it grows: ${seen.map((s) => s.toFixed(2)).join(" ")}`);
  await page.close();
});

test("island='wide' is the earlier, wider Dynamic Island; the clock and the icons stay centred on either", async () => {
  const page = await open(`<device-frame>${IMG}</device-frame><device-frame island="wide">${IMG}</device-frame>`);
  const parts = await page.evaluate(() => [...document.querySelectorAll("device-frame")].map((f) => {
    const r = f.shadowRoot, box = (s) => r.querySelector(s).getBoundingClientRect(), screen = box(".screen"), u = f.getBoundingClientRect().width / 417;
    const mid = (b) => (b.top + b.height / 2 - screen.top) / u;
    return { w: box(".island").width / u, h: box(".island").height / u, top: (box(".island").top - screen.top) / u, island: mid(box(".island")), icons: mid(box(".icons")) };
  }));
  assert.ok(Math.abs(parts[1].w - 125) < 0.5 && Math.abs(parts[1].h - 37) < 0.5 && Math.abs(parts[1].top - 11) < 0.5, JSON.stringify(parts[1]));
  for (const p of parts) assert.ok(Math.abs(p.icons - p.island) < 0.5, `icons centred on the island: ${JSON.stringify(p)}`);
  await page.close();
});

test("a page can put its own icon in the status bar, in its place and its colour", async () => {
  const RSS = `<svg slot="wifi" viewBox="0 0 12 12"><circle cx="2" cy="10" r="1.6" fill="currentColor"/><path d="M1 5a6 6 0 0 1 6 6M1 1a10 10 0 0 1 10 10" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;
  const page = await open(`<device-frame ink="white">${IMG}${RSS}</device-frame>`);
  await page.waitForFunction(() => document.querySelector("img").complete);
  const [mine, place, img, screen, color] = await page.evaluate(() => {
    const f = document.querySelector("device-frame"), r = f.shadowRoot, b = (e) => { const x = e.getBoundingClientRect(); return [x.x, x.y, x.width, x.height].map((n) => Math.round(n * 10) / 10); };
    return [b(document.querySelector("svg[slot=wifi]")), b(r.querySelector(".icons .wifi")), b(document.querySelector("img")), b(r.querySelector(".screen")), getComputedStyle(document.querySelector("svg[slot=wifi]")).color];
  });
  assert.deepEqual(mine, place, "drawn in the Wi-Fi icon's place");
  assert.equal(await page.evaluate(() => document.querySelector("device-frame").shadowRoot.querySelector("slot[name=wifi]").assignedElements().length), 1, "in place of the default icon");
  assert.deepEqual(img, screen, "the picture still fills the screen");
  assert.equal(color, "rgb(255, 255, 255)", "in the status bar's colour");
  await page.close();
});

// Darkness just outside each edge of a phone's box: above, below, left and right of it.
async function shadowAround(style) {
  const page = await open(`<style>body { margin: 0; background: #fff }</style><div style="padding: 140px 220px"><device-frame finish="white" style="--frame-width: 12rem; --frame-depth: 0px; ${style}">${IMG}</device-frame></div>`, { viewport: { width: 760, height: 900 } });
  await page.waitForFunction(() => document.querySelector("img").complete);
  const d = await page.evaluate(() => { const r = document.querySelector("device-frame").shadowRoot.querySelector("[part=device]").getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  const [above, below, left, right] = await darkness(page, [
    [d.x + d.w * 0.3, d.y - 30, d.w * 0.4, 20], [d.x + d.w * 0.3, d.y + d.h + 10, d.w * 0.4, 20],
    [d.x - 30, d.y + d.h * 0.4, 20, d.h * 0.2], [d.x + d.w + 10, d.y + d.h * 0.4, 20, d.h * 0.2]]);
  await page.close();
  return { above, below, left, right };
}

test("the shadow lies at the base and never above the phone; tipping back only softens it, turning casts it behind", async () => {
  const upright = await shadowAround("");
  const tipped = await shadowAround("--frame-tilt-x: 30deg");
  const right = await shadowAround("--frame-tilt-y: 30deg");
  const left = await shadowAround("--frame-tilt-y: -30deg");
  for (const [name, s] of Object.entries({ upright, tipped, right, left })) assert.ok(s.above < 1, `${name}: nothing above the phone: ${JSON.stringify(s)}`);
  assert.ok(upright.below > 5, `upright: at the base: ${upright.below}`);
  assert.ok(tipped.below > upright.below * 0.6, `tipped back: still at the base, about as strong: ${tipped.below} against ${upright.below}`);
  assert.ok(right.left > right.right + 3, `turned right, the shadow is behind it, on the left: ${JSON.stringify(right)}`);
  assert.ok(right.below < 1 && left.below < 1, `turned, nothing under it: ${right.below}, ${left.below}`);
  assert.ok(left.right > left.left + 3, `turned left, on the right: ${JSON.stringify(left)}`);
});

test("scroll='rise': the further the phone is tipped back, the wider its shadow spreads at the base", async () => {
  // Darkness just past the phone's bottom corners, at the base: only a spreading shadow reaches there.
  const past = async (style) => {
    const page = await open(`<style>body { margin: 0; background: #fff }</style><div style="padding: 140px 220px"><device-frame finish="white" style="--frame-width: 12rem; --frame-depth: 0px; ${style}">${IMG}</device-frame></div>`, { viewport: { width: 760, height: 900 } });
    await page.waitForFunction(() => document.querySelector("img").complete);
    const d = await page.evaluate(() => { const r = document.querySelector("device-frame").shadowRoot.querySelector("[part=device]").getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    const [l, r] = await darkness(page, [[d.x - 30, d.y + d.h, 20, 12], [d.x + d.w + 10, d.y + d.h, 20, 12]]);
    await page.close();
    return (l + r) / 2;
  };
  const seen = [await past(""), await past("--frame-tilt-x: 15deg"), await past("--frame-tilt-x: 30deg")];
  assert.ok(seen[1] > seen[0] && seen[2] > seen[1] + 1, `wider as it tips back: ${seen.map((s) => s.toFixed(1)).join(" ")}`);
});

test("a window's title bar is as it was on a wide window, and smaller, in proportion, on a narrow one", async () => {
  const page = await open(`<device-frame device="window" title="Wide" style="--frame-width: 1100px">${IMG}</device-frame>
    <device-frame device="window" title="Narrow" style="--frame-width: 360px">${IMG}</device-frame>`, { viewport: { width: 1300, height: 1400 } });
  const bars = await page.evaluate(() => [...document.querySelectorAll("device-frame")].map((f) => f.shadowRoot.querySelector(".bar").getBoundingClientRect().height));
  assert.ok(Math.abs(bars[0] - 1.9 * 16) < 0.5, `wide: ${bars[0]}`);
  assert.ok(bars[1] < bars[0] * 0.65 && bars[1] >= 1.15 * 16 - 0.5, `narrow: ${bars[1]}`);
  await page.close();
});
