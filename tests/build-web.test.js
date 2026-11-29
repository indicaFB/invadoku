import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { buildWeb, buildNumber } from "../tools/build-web.mjs";

test("numéro de build croissant avec la version", () => {
  assert.equal(buildNumber("0.9.3"), 903);
  assert.equal(buildNumber("1.0.0"), 10000);
  assert.ok(buildNumber("1.0.0") > buildNumber("0.99.99"));
  assert.throws(() => buildNumber("1.0"));
  assert.throws(() => buildNumber("1.100.0"));
});

test("build des stores : god mode coupé, pas de service worker ni de fichiers de dev", () => {
  const dir = mkdtempSync(join(tmpdir(), "invadoku-www-"));
  try {
    const out = pathToFileURL(dir + "/");
    const version = buildWeb(out);
    assert.equal(version, JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version);
    const pro = readFileSync(join(dir, "js/pro.js"), "utf8");
    assert.match(pro, /export const DEV_UNLOCK = false;/);
    assert.doesNotMatch(pro, /DEV_UNLOCK = true/);
    const html = readFileSync(join(dir, "index.html"), "utf8");
    assert.match(html, /<html[^>]* data-build="native"/);
    assert.match(html, /user-scalable=no/); // pas de zoom au double tap dans l'app
    for (const p of ["sw.js", "tests", "tools", "docs", "package.json", "node_modules"]) assert.equal(existsSync(join(dir, p)), false, p);
    for (const p of ["js/app.js", "css/style.css", "fonts/press-start-2p-400.woff2", "icons/icon-512.png"]) assert.ok(existsSync(join(dir, p)), p);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
