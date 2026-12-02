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
