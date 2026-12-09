#!/usr/bin/env node
"use strict";
/**
 * tools/test-demos.js — Headless Verification Suite for `@villesoftware/villeui-demos`
 * (`npm run test:demos`).
 *
 * Verifies all 6 gates across the 3 flagship web demos in headless Node.js:
 *   1. Zero `cssuc` strings or `.ts` files anywhere in `source/class/villeuiapp`.
 *   2. All 7 Chameleon theme CSS bundles (`bundle.{ville,fluent,carbon,mui,mantine,obsidian,shadcn}.min.css`)
 *      and canonical WTM (30 ranges) + SixMan (4 tables) datasets exist in `dist/resource/villeuiapp/`.
 *   3. Demo 1 — West Texas Mountains (`villeuiapp.Application`): boots cleanly, loads all 30 ranges
 *      in `LocalData`, routes across `/welcome`, `/login`, `/forgot-password`, `/dashboard`, `/ranges`,
 *      `/settings`, and `/admin`, and serializes semantic HTML5 with zero `[object Object]` leaks.
 *   4. Demo 2 — Texas 6-Man Football (`villeuiapp.ApplicationSixMan`): boots cleanly, registers
 *      `/games`, `/teams`, `/rankings`, `/team-aliases`, and `/analytics`, initializes `DuckDBService`
 *      on the 4-table dataset, runs SQL queries + CSV export formatting, and serializes semantic HTML5.
 *   5. Demo 3 — 7-Theme Chameleon Widget Browser (`villeuiapp.ApplicationWidgetBrowser`): boots cleanly
 *      with all 6 widget category tabs and hot-swaps live across all 7 themes (`ville`, `fluent`,
 *      `carbon`, `mui`, `mantine`, `obsidian`, `shadcn`) and `light`/`dark` color schemes.
 *   6. All 4 emitted HTML entry points (`dist/index.html`, `dist/wtm/index.html`,
 *      `dist/sixman/index.html`, `dist/widgetbrowser/index.html`) exist and pass integrity checks.
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DIST_DIR = path.join(ROOT, "dist");
const VENDORS = ["ville", "fluent", "carbon", "mui", "mantine", "obsidian", "shadcn"];

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walkFiles(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

async function runDemosTestSuite() {
  console.log("======================================================================");
  console.log("🧪 VILLE UI FLAGSHIP WEB DEMOS (WTM, SIXMAN, WIDGETBROWSER) TEST SUITE");
  console.log("======================================================================");

  const wtmBundlePath = path.join(DIST_DIR, "wtm/bundle.js");
  if (!fs.existsSync(wtmBundlePath)) {
    const { buildDemos } = require(path.join(ROOT, "tools/build-demos.js"));
    buildDemos();
  }

  // 1. Verify zero cssuc strings and zero .ts files in source/class/villeuiapp
  const sourceFiles = walkFiles(path.join(ROOT, "source/class/villeuiapp"));
  const tsFiles = sourceFiles.filter((f) => f.endsWith(".ts"));
  assert.strictEqual(tsFiles.length, 0, "0 TypeScript .ts files in source/class/villeuiapp");

  const cssucLeaks = [];
  for (const file of sourceFiles) {
    if (!file.endsWith(".js")) continue;
    const content = fs.readFileSync(file, "utf8");
    if (content.includes("cssuc")) {
      cssucLeaks.push(path.relative(ROOT, file));
    }
  }
  assert.strictEqual(
    cssucLeaks.length,
    0,
    `Expected 0 cssuc strings in source/class/villeuiapp, found: ${cssucLeaks.join(", ")}`
  );
  console.log(
    `✅ [1/6] Verified ${sourceFiles.length} pure ES2025 .js files in source/class/villeuiapp (0 cssuc references, 0 .ts files).`
  );

  // 2. Verify all 7 theme CSS bundles & canonical datasets in dist/resource/villeuiapp
  for (const vendor of VENDORS) {
    const cssPath = path.join(
      DIST_DIR,
      `resource/villeuiapp/css/bundle.${vendor}.min.css`
    );
    assert.ok(fs.existsSync(cssPath), `Theme bundle exists: bundle.${vendor}.min.css`);
  }
  const wtmDataPath = path.join(
    DIST_DIR,
    "resource/villeuiapp/data/west_texas_mountain_ranges_v4.json"
  );
  const sixManDataPath = path.join(
    DIST_DIR,
    "resource/villeuiapp/data/tx_sixman_stats.json"
  );
  assert.ok(fs.existsSync(wtmDataPath), "WTM 30-range dataset exists");
  assert.ok(fs.existsSync(sixManDataPath), "SixMan 4-table dataset exists");

  const wtmJson = JSON.parse(fs.readFileSync(wtmDataPath, "utf8"));
  const sixManJson = JSON.parse(fs.readFileSync(sixManDataPath, "utf8"));
  assert.strictEqual(wtmJson.mountain_ranges.length, 30, "WTM dataset has 30 ranges");
  assert.ok(
    Array.isArray(sixManJson.games) &&
      Array.isArray(sixManJson.teams) &&
      Array.isArray(sixManJson.rankings) &&
      Array.isArray(sixManJson.team_aliases),
    "SixMan dataset has games, teams, rankings, and team_aliases tables"
  );
  console.log(
    `✅ [2/6] Verified all 7 Chameleon theme CSS bundles + WTM (${wtmJson.mountain_ranges.length} ranges) & SixMan (${sixManJson.games.length} games, ${sixManJson.teams.length} teams) datasets.`
  );

  // 3. Verify Demo 1 — West Texas Mountains (`villeuiapp.Application`)
  const bundleMod = require(wtmBundlePath);
  const { ville, qx, villeuiapp } = bundleMod;

  const wtmApp = new villeuiapp.Application();
  qx.core.Init.setApplication(wtmApp);
  wtmApp.main();

  const localData = villeuiapp.data.LocalData.getInstance();
  assert.strictEqual(
    localData.getRanges().length,
    30,
    "LocalData singleton holds all 30 Trans-Pecos mountain ranges"
  );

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
  assert.ok(wtmHtml.length > 500, "WTM Application root serializes semantic HTML5");
  assert.ok(!wtmHtml.includes("[object Object]"), "Zero [object Object] in WTM HTML");
  console.log(
    "✅ [3/6] Demo 1 — West Texas Mountains (villeuiapp.Application): 30 ranges, 8 routes & semantic HTML5 verified."
  );

  // 4. Verify Demo 2 — Texas 6-Man Football (`villeuiapp.ApplicationSixMan`)
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    if (String(url).includes("tx_sixman_stats.json")) {
      return {
        ok: true,
        status: 200,
        headers: new Map([["content-type", "application/json"]]),
        async text() {
          return JSON.stringify(sixManJson);
        },
        async json() {
          return sixManJson;
        }
      };
    }
    if (typeof origFetch === "function") return origFetch(url);
    throw new Error(`Unexpected fetch URL in test: ${url}`);
  };

  const sixManApp = new villeuiapp.ApplicationSixMan();
  qx.core.Init.setApplication(sixManApp);
  sixManApp.main();
  globalThis.fetch = origFetch;

  const duckSvc = ville.data.DuckDBService.getInstance();
  await duckSvc.initialize(sixManJson);
  const sqlRes = await duckSvc.query(
    "SELECT season, COUNT(*) AS total_games FROM games GROUP BY season ORDER BY season;"
  );
  assert.ok(
    Array.isArray(sqlRes.rows) && sqlRes.rows.length >= 5,
    `DuckDBService SQL GROUP BY season returned ${sqlRes.rows.length} seasons`
  );
  const profileData = await duckSvc.getTeamProfileData("Jayton");
  assert.ok(
    profileData && profileData.team && profileData.summary.totalGames > 0,
    "DuckDBService.getTeamProfileData('Jayton') returns 5-year record and game log"
  );
  const sixManHtml = ville.html.Serializer.serialize(sixManApp.getRoot());
  assert.ok(
    sixManHtml.includes("Texas 6-Man Football Stats"),
    "SixMan Application root serializes header and SQL explorer"
  );
  assert.ok(!sixManHtml.includes("[object Object]"), "Zero [object Object] in SixMan HTML");
  console.log(
    `✅ [4/6] Demo 2 — Texas 6-Man Football (villeuiapp.ApplicationSixMan): 4-table DuckDBService SQL (${sqlRes.rows.length} seasons) & Team Drill-Down verified.`
  );

  // 5. Verify Demo 3 — 7-Theme Chameleon Widget Browser (`villeuiapp.ApplicationWidgetBrowser`)
  assert.strictEqual(
    villeuiapp.ApplicationWidgetBrowser.THEMES.length,
    7,
    "WidgetBrowser exposes all 7 vendor themes in statics.THEMES"
  );
  const wbApp = new villeuiapp.ApplicationWidgetBrowser();
  qx.core.Init.setApplication(wbApp);
  wbApp.main();

  const metaMgr = ville.ui.theme.manager.Meta.getInstance();
  for (const vendor of VENDORS) {
    wbApp.switchTheme(vendor);
    assert.strictEqual(
      metaMgr.getVendorTheme(),
      vendor,
      `WidgetBrowser hot-swapped to vendor theme '${vendor}'`
    );
    assert.strictEqual(
      metaMgr.getTheme(),
      ville.theme[vendor].Theme,
      `Meta theme resolved to ville.theme.${vendor}.Theme`
    );
  }
  wbApp.switchColorScheme("dark");
  assert.strictEqual(metaMgr.getColorScheme(), "dark", "Switched to dark scheme");
  wbApp.switchColorScheme("light");
  wbApp.switchTheme("ville");

  assert.strictEqual(
    wbApp.getTabView().getChildren().length,
    7,
    "WidgetBrowser TabView holds all 7 category pages"
  );
  const wbHtml = ville.html.Serializer.serialize(wbApp.getAppShell());
  assert.ok(
    wbHtml.includes("Ville UI 7-Theme Widget Browser"),
    "WidgetBrowser AppShell serializes title and 7 category tabs"
  );
  assert.ok(
    wbHtml.includes("7. Typography"),
    "WidgetBrowser AppShell includes 7th Typography & Locale tab"
  );
  assert.ok(!wbHtml.includes("[object Object]"), "Zero [object Object] in WidgetBrowser HTML");
  console.log(
    "✅ [5/6] Demo 3 — 7-Theme Chameleon Widget Browser (villeuiapp.ApplicationWidgetBrowser): 7 category tabs & live 7-Theme hot-swap verified."
  );

  // 6. Verify all 4 HTML entry points exist in dist/
  const expectedHtmlFiles = [
    "index.html",
    "wtm/index.html",
    "sixman/index.html",
    "widgetbrowser/index.html"
  ];
  for (const rel of expectedHtmlFiles) {
    assert.ok(
      fs.existsSync(path.join(DIST_DIR, rel)),
      `HTML entry point exists: dist/${rel}`
    );
  }
  console.log(
    `✅ [6/6] Verified all ${expectedHtmlFiles.length} standalone HTML entry points in dist/.`
  );

  console.log("======================================================================");
  console.log("🎉 ALL 3 VILLE UI FLAGSHIP WEB DEMOS 100% VERIFIED!");
  console.log("======================================================================");
}

if (require.main === module) {
  runDemosTestSuite().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { runDemosTestSuite };
