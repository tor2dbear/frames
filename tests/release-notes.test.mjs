// The release notes CI takes from the changelog.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { releaseNotes } from "../.shared/ci/release-notes.mjs";

const changelog = readFileSync(fileURLToPath(new URL("../CHANGELOG.md", import.meta.url)), "utf8");
const pkg = JSON.parse(readFileSync(fileURLToPath(new URL("../package.json", import.meta.url)), "utf8"));

test("the changelog has notes for package.json's version, which CI releases", () => {
  const notes = releaseNotes(changelog, pkg.version);
  assert.ok(notes.length > 50, notes);
  assert.doesNotMatch(notes, /^## \[/m, "one version's notes, not the next one's");
});

test("a version's notes end at the next version, and an unknown version is an error", () => {
  assert.doesNotMatch(releaseNotes(changelog, "0.2.0"), /The first version/);
  assert.throws(() => releaseNotes(changelog, "9.9.9"), /no "## \[9.9.9\]"/);
});
