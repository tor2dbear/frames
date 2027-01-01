// The capture, without and with a browser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { withInsets, capture } from "../capture.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));

test("env(safe-area-inset-*) becomes the device's insets, with or without a fallback", () => {
  assert.equal(withInsets("padding: calc(env(safe-area-inset-top) + 12px) 0 env( safe-area-inset-bottom , 8px)"), "padding: calc(59px + 12px) 0 34px");
  assert.equal(withInsets("left: env(safe-area-inset-left)"), "left: 0px");
  assert.equal(withInsets("width: env(keyboard-inset-width)"), "width: env(keyboard-inset-width)");
  // A fallback with functions of its own is replaced whole, not up to its first ")".
  assert.equal(withInsets("padding-top: env(safe-area-inset-top, var(--fallback, 0px)); margin: 0"), "padding-top: 59px; margin: 0");
  assert.equal(withInsets("a: max(env(safe-area-inset-bottom, calc(1px + 2px)), 8px)"), "a: max(34px, 8px)");
});

test("a phone shot follows a redirect, so relative links resolve against the page's own address", async () => {
  const out = mkdtempSync(join(tmpdir(), "frames-redirect-"));
  let seen = null;
  await capture(
    {
      out,
      serve: "demo",
      shots: [{ name: "r", url: "/sub?view=details", device: "phone", themes: ["light"], prepare: async (page) => (seen = await page.evaluate(() => [location.pathname + location.search, getComputedStyle(document.querySelector("header")).paddingTop])) }],
    },
    { cwd: root },
  );
  assert.deepEqual(seen, ["/sub/?view=details", "59px"], "the query survives the redirect");
});

test("a browser that will not start leaves no server listening", async () => {
  // Measured the way it is felt: a caller that catches the error must still be able to exit.
  // Before the fix the server kept the process alive forever.
  const { writeFileSync, mkdirSync } = await import("node:fs");
  const { spawn } = await import("node:child_process");
  const cwd = mkdtempSync(join(tmpdir(), "frames-nobrowser-"));
  // A playwright whose launch rejects, resolved from this folder instead of the real one.
  mkdirSync(join(cwd, "node_modules/playwright"), { recursive: true });
  writeFileSync(join(cwd, "node_modules/playwright/index.js"), "exports.chromium = { launch: () => Promise.reject(new Error('no browser')) };");
  writeFileSync(join(cwd, "node_modules/playwright/package.json"), '{"name":"playwright","main":"index.js"}');
  mkdirSync(join(cwd, "site"));
  writeFileSync(
    join(cwd, "run.mjs"),
    `import { capture } from ${JSON.stringify(join(root, "capture.mjs"))};
     await capture({ out: "o", serve: "site", shots: [] }, { cwd: ${JSON.stringify(cwd)} }).catch((e) => console.log(e.message));`,
  );
  const child = spawn(process.execPath, [join(cwd, "run.mjs")], { cwd });
  let output = "";
  child.stdout.on("data", (d) => (output += d));
  const code = await new Promise((ok) => {
    const timer = setTimeout(() => (child.kill(), ok("still running")), 10000);
    child.on("exit", (c) => (clearTimeout(timer), ok(c)));
  });
  assert.equal(code, 0);
  assert.match(output, /no browser/);
});

test("a phone shot is 393 × 852 at its scale, with the insets in the page; a window shot is its viewport", async () => {
  const out = mkdtempSync(join(tmpdir(), "frames-"));
  let top = null;
  const files = await capture(
    {
      out,
      serve: "demo",
      scale: 2,
      shots: [
        { name: "p", url: "/app.html", device: "phone", themes: ["light"], prepare: async (page) => (top = await page.evaluate(() => getComputedStyle(document.querySelector("header")).paddingTop)) },
        { name: "w", url: "/app.html", device: "window", viewport: "800x500", themes: ["dark"] },
      ],
    },
    { cwd: root },
  );
  assert.deepEqual(files.map((f) => f.split("/").pop()), ["p-light.png", "w-dark.png"]);
  const size = (f) => {
    const png = readFileSync(f);
    return [png.readUInt32BE(16), png.readUInt32BE(20)];
  };
  assert.deepEqual(size(files[0]), [786, 1704]);
  assert.deepEqual(size(files[1]), [1600, 1000]);
  assert.equal(top, "71px", "59 for the status bar, plus the page's own 12");
});

test("a tablet shot is 834 × 1210 standing and 1210 × 834 lying, with an iPad's insets", async () => {
  const out = mkdtempSync(join(tmpdir(), "frames-"));
  const tops = [];
  const prepare = async (page) => tops.push(await page.evaluate(() => getComputedStyle(document.querySelector("header")).paddingTop));
  const files = await capture(
    {
      out,
      serve: "demo",
      scale: 2,
      shots: [
        { name: "t", url: "/app.html", device: "tablet", themes: ["light"], prepare },
        { name: "l", url: "/app.html", device: "tablet", orientation: "landscape", themes: ["light"], prepare },
      ],
    },
    { cwd: root },
  );
  const size = (f) => {
    const png = readFileSync(f);
    return [png.readUInt32BE(16), png.readUInt32BE(20)];
  };
  assert.deepEqual(size(files[0]), [1668, 2420]);
  assert.deepEqual(size(files[1]), [2420, 1668]);
  assert.deepEqual(tops, ["36px", "36px"], "24 for the status bar, plus the page's own 12");
});

test("a Duo shot is its inner screen, 890 × 626, or its outer one, 466 × 678, with its insets", async () => {
  const out = mkdtempSync(join(tmpdir(), "frames-"));
  const tops = [];
  const prepare = async (page) => tops.push(await page.evaluate(() => [getComputedStyle(document.querySelector("header")).paddingTop, getComputedStyle(document.documentElement).paddingRight]));
  const files = await capture(
    {
      out,
      serve: "demo",
      scale: 2,
      shots: [
        { name: "i", url: "/app.html", device: "duo", themes: ["light"], prepare },
        { name: "o", url: "/app.html", device: "duo", screen: "outer", themes: ["light"], prepare },
      ],
    },
    { cwd: root },
  );
  const size = (f) => {
    const png = readFileSync(f);
    return [png.readUInt32BE(16), png.readUInt32BE(20)];
  };
  assert.deepEqual(size(files[0]), [1780, 1252]);
  assert.deepEqual(size(files[1]), [932, 1356]);
  assert.deepEqual(tops, [["12px", "85px"], ["12px", "85px"]], "nothing across the top, 85 down the right, on either screen");
});
