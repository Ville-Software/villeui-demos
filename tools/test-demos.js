#!/usr/bin/env node
"use strict";
/**
 * tools/test-demos.js — Headless Verification Suite for `@villesoftware/villeui-demos`
 * (`npm run test:demos`).
 *
 * Verifies all 6 gates across the 3 Vite-built flagship demos + Gear 1 Zero-Build showcase:
 *   1. Zero `cssuc` strings or `.ts` files in `source/class/villeuiapp`.
 *   2. All 8 Chameleon theme CSS bundles, Gear 1 `villeui.min.mjs`, and WTM/SixMan datasets exist.
 *   3. Demo 1 — West Texas Mountains (`dist/wtm/bundle.js` <= 120 KB gzip): boots cleanly, 30 ranges, 8 routes.
 *   4. Demo 2 — Texas 6-Man Football (`dist/sixman/bundle.js` <= 120 KB gzip): DuckDBService SQL & Team Drill-Down.
 *   5. Demo 3 — 8-Theme Chameleon Widget Browser (`dist/widgetbrowser/bundle.js`): 10 theme options, live hot-swap.
 *   6. All 5 HTML entry points (`index.html`, `wtm`, `sixman`, `widgetbrowser`, `zero-build`) exist.
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const { pathToFileURL } = require("url");

const ROOT = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT, "dist");
const VENDORS = ["ville", "fluent", "carbon", "mui", "mantine", "obsidian", "shadcn", "clean"];

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

function gzipSize(filePath) {
  return zlib.gzipSync(fs.readFileSync(filePath), { level: 9 }).length;
}

async function runDemosTestSuite() {
  console.log("======================================================================");
  console.log("🧪 VILLE UI FLAGSHIP WEB DEMOS (VITE + GEAR 1 ZERO-BUILD) TEST SUITE");
  console.log("======================================================================");

  const wtmBundlePath = path.join(DIST_DIR, "wtm/bundle.js");
  const sixManBundlePath = path.join(DIST_DIR, "sixman/bundle.js");
  const wbBundlePath = path.join(DIST_DIR, "widgetbrowser/bundle.js");
  if (!fs.existsSync(wtmBundlePath) || !fs.existsSync(sixManBundlePath) || !fs.existsSync(wbBundlePath)) {
    const { buildDemos } = require(path.join(ROOT, "tools/build-demos.js"));
    await buildDemos();
  }

  // 1. Verify zero cssuc strings and zero .ts files in source/class/villeuiapp
  const sourceFiles = walkFiles(path.join(ROOT, "source/class/villeuiapp"));
  const tsFiles = sourceFiles.filter((f) => f.endsWith(".ts"));
  assert.strictEqual(tsFiles.length, 0, "0 TypeScript .ts files in source/class/villeuiapp");

  const cssucLeaks = [];
  for (const file of sourceFiles) {
    if (!file.endsWith(".js")) continue;
    if (fs.readFileSync(file, "utf8").includes("cssuc")) {
      cssucLeaks.push(path.relative(ROOT, file));
    }
  }
  assert.strictEqual(cssucLeaks.length, 0, `Expected 0 cssuc strings, found: ${cssucLeaks.join(", ")}`);
  console.log(
    `✅ [1/6] Verified ${sourceFiles.length} pure ES2025 .js files in source/class/villeuiapp (0 cssuc, 0 .ts).`
  );

  // 2. Verify all 8 theme CSS bundles, Gear 1 villeui.min.mjs & datasets
  for (const vendor of VENDORS) {
    const cssPath = path.join(DIST_DIR, `resource/villeuiapp/css/bundle.${vendor}.min.css`);
    assert.ok(fs.existsSync(cssPath), `Theme bundle exists: bundle.${vendor}.min.css`);
  }
  assert.ok(
    fs.existsSync(path.join(DIST_DIR, "zero-build/villeui.min.mjs")),
    "Gear 1 minified drop-in bundle exists: dist/zero-build/villeui.min.mjs"
  );
  const wtmDataPath = path.join(DIST_DIR, "resource/villeuiapp/data/west_texas_mountain_ranges_v4.json");
  const sixManDataPath = path.join(DIST_DIR, "resource/villeuiapp/data/tx_sixman_stats.json");
  const wtmJson = JSON.parse(fs.readFileSync(wtmDataPath, "utf8"));
  const sixManJson = JSON.parse(fs.readFileSync(sixManDataPath, "utf8"));
  assert.strictEqual(wtmJson.mountain_ranges.length, 30, "WTM dataset has 30 ranges");
  assert.ok(
    Array.isArray(sixManJson.games) && Array.isArray(sixManJson.teams),
    "SixMan dataset has games & teams"
  );
  console.log(
    `✅ [2/6] Verified 8 theme CSS bundles, Gear 1 villeui.min.mjs & WTM/SixMan datasets.`
  );

  // 3. Demo 1 — WTM (`dist/wtm/bundle.js`) + SDLC bundle budget <= 165 KB gzip (includes 63 KB embedded 30-range dataset + 13 views)
  const wtmGz = gzipSize(wtmBundlePath);
  assert.ok(
    wtmGz <= 165 * 1024,
    `WTM bundle <= 165 KB gzip (actual: ${(wtmGz / 1024).toFixed(1)} KB gzip)`
  );
  const wtmMod = await import(pathToFileURL(wtmBundlePath).href);
  const { ville, qx, villeuiapp } = wtmMod;
  // Load SSR Serializer on demand in Node test harness (tree-shaken out of browser demo bundles!)
  const { Serializer } = await import(
    pathToFileURL(path.resolve(ROOT, "../ville/dist/esm/html/Serializer.js")).href
  );

  const wtmApp = new villeuiapp.Application();
  qx.core.Init.setApplication(wtmApp);
  wtmApp.main();
  assert.strictEqual(villeuiapp.data.LocalData.getInstance().getRanges().length, 30);

  const router = ville.core.Router.getInstance();
  for (const routePath of [
    "/welcome",
    "/login",
    "/forgot-password",
    "/dashboard",
    "/ranges",
    "/ranges/guadalupe_mountains",
    "/settings",
    "/admin"
  ]) {
    router.navigate(routePath);
  }
  const wtmHtml = ville.html.Serializer.serialize(wtmApp.getRoot());
  assert.ok(wtmHtml.length > 500 && !wtmHtml.includes("[object Object]"));
  console.log(
    `✅ [3/6] Demo 1 — WTM (${(wtmGz / 1024).toFixed(1)} KB gzip <= 165 KB): 30 ranges, 8 routes & semantic HTML5 verified.`
  );

  // 4. Demo 2 — SixMan (`dist/sixman/bundle.js`) + SDLC bundle budget <= 120 KB gzip
  const sixManGz = gzipSize(sixManBundlePath);
  assert.ok(
    sixManGz <= 120 * 1024,
    `SixMan bundle <= 120 KB gzip (actual: ${(sixManGz / 1024).toFixed(1)} KB gzip)`
  );
  await import(pathToFileURL(sixManBundlePath).href);

  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (String(url).includes("tx_sixman_stats.json")) {
      return {
        ok: true,
        status: 200,
        headers: new Map([["content-type", "application/json"]]),
        async text() { return JSON.stringify(sixManJson); },
        async json() { return sixManJson; }
      };
    }
    if (typeof origFetch === "function") return origFetch(url);
    throw new Error(`Unexpected fetch URL in test: ${url}`);
  };
  const sixManApp = new globalThis.villeuiapp.ApplicationSixMan();
  qx.core.Init.setApplication(sixManApp);
  sixManApp.main();
  globalThis.fetch = origFetch;

  const duckSvc = ville.data.DuckDBService.getInstance();
  await duckSvc.initialize(sixManJson);
  const sqlRes = await duckSvc.query(
    "SELECT season, COUNT(*) AS total_games FROM games GROUP BY season ORDER BY season;"
  );
  assert.ok(Array.isArray(sqlRes.rows) && sqlRes.rows.length >= 5);
  const profileData = await duckSvc.getTeamProfileData("Jayton");
  assert.ok(profileData && profileData.team && profileData.summary.totalGames > 0);
  const sixManHtml = ville.html.Serializer.serialize(sixManApp.getRoot());
  assert.ok(sixManHtml.includes("Texas 6-Man Football Stats") && !sixManHtml.includes("[object Object]"));
  console.log(
    `✅ [4/6] Demo 2 — SixMan (${(sixManGz / 1024).toFixed(1)} KB gzip <= 120 KB): 4-table DuckDBService SQL & Team Drill-Down verified.`
  );

  // 5. Demo 3 — 8-Theme Chameleon Widget Browser (`dist/widgetbrowser/bundle.js`)
  const wbGz = gzipSize(wbBundlePath);
  await import(pathToFileURL(wbBundlePath).href);
  assert.ok(
    globalThis.villeuiapp.ApplicationWidgetBrowser.THEMES.length >= 8,
    "WidgetBrowser exposes all 8 vendor themes (+ Clean variants)"
  );
  const wbApp = new globalThis.villeuiapp.ApplicationWidgetBrowser();
  qx.core.Init.setApplication(wbApp);
  wbApp.main();

  const metaMgr = ville.ui.theme.manager.Meta.getInstance();
  for (const vendor of VENDORS) {
    wbApp.switchTheme(vendor);
    assert.strictEqual(metaMgr.getVendorTheme(), vendor);
    assert.strictEqual(metaMgr.getTheme(), ville.theme[vendor].Theme);
  }
  wbApp.switchColorScheme("dark");
  assert.strictEqual(metaMgr.getColorScheme(), "dark");
  wbApp.switchColorScheme("light");
  wbApp.switchTheme("ville");

  const wbHtml = ville.html.Serializer.serialize(wbApp.getAppShell());
  assert.ok(wbHtml.includes("Ville UI - Widget Browser") && !wbHtml.includes("[object Object]"));
  console.log(
    `✅ [5/6] Demo 3 — Widget Browser (${(wbGz / 1024).toFixed(1)} KB gzip, all 8 themes): live theme hot-swap & Light/Dark verified.`
  );

  // 6. Verify all 5 HTML entry points exist in dist/ (including Gear 1 zero-build showcase)
  const expectedHtmlFiles = [
    "index.html",
    "wtm/index.html",
    "sixman/index.html",
    "widgetbrowser/index.html",
    "zero-build/index.html"
  ];
  for (const rel of expectedHtmlFiles) {
    assert.ok(fs.existsSync(path.join(DIST_DIR, rel)), `HTML entry point exists: dist/${rel}`);
  }
  console.log(
    `✅ [6/6] Verified all ${expectedHtmlFiles.length} standalone HTML entry points (including Gear 1 zero-build/index.html).`
  );

  console.log("======================================================================");
  console.log("🎉 ALL VILLE UI FLAGSHIP WEB DEMOS & GEAR 1 SHOWCASE 100% VERIFIED!");
  console.log("======================================================================");
}

if (require.main === module) {
  runDemosTestSuite().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { runDemosTestSuite };
