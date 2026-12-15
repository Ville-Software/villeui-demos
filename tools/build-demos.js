#!/usr/bin/env node
"use strict";
/**
 * tools/build-demos.js — Zero-cssuc Standalone Builder for `@villesoftware/villeui-demos`
 *
 * Seeds and bundles the 3 Flagship Ville UI Web Showcase Applications:
 *   1. `wtm/` — West Texas Mountains Explorer (`villeuiapp.Application`)
 *   2. `sixman/` — Texas 6-Man Football Stats + DuckDB-WASM + Plotly.js (`villeuiapp.ApplicationSixMan`)
 *   3. `widgetbrowser/` — 7-Theme Chameleon Widget Browser (`villeuiapp.ApplicationWidgetBrowser`)
 */

const fs = require("fs");
const path = require("path");
const { runModernWebGuidanceCheck } = require(path.resolve(
  __dirname,
  "../../ville/tools/check-modern-web-guidance.js"
));
const { resolvePlotlyOptimization } = require(path.resolve(
  __dirname,
  "../../ville/tools/optimize-plotly.js"
));

const ROOT = path.resolve(__dirname, "..");
const VILLE_REPO = path.resolve(ROOT, "../ville");
const DIST_DIR = path.join(ROOT, "dist");
const VENDORS = ["ville", "fluent", "carbon", "mui", "mantine", "obsidian", "shadcn", "clean"];

function copyDirRecursive(srcDir, destDir, filterFn) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  for (const ent of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (ent.name === ".DS_Store") continue;
    const srcFull = path.join(srcDir, ent.name);
    const destFull = path.join(destDir, ent.name);
    if (filterFn && !filterFn(srcFull, ent)) continue;
    if (ent.isDirectory()) {
      copyDirRecursive(srcFull, destFull, filterFn);
    } else {
      fs.copyFileSync(srcFull, destFull);
    }
  }
}

function walkJsFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      walkJsFiles(full, out);
    } else if (ent.name.endsWith(".js")) {
      out.push(full);
    }
  }
  return out;
}

function replaceBalancedSuperCalls(src, patternRe, buildReplacement) {
  let out = "";
  let lastIdx = 0;
  patternRe.lastIndex = 0;
  let match;
  while ((match = patternRe.exec(src)) !== null) {
    const openParenIdx = patternRe.lastIndex - 1;
    let depth = 1;
    let i = openParenIdx + 1;
    let inStr = null;
    while (i < src.length && depth > 0) {
      const ch = src[i];
      if (inStr) {
        if (ch === "\\") i++;
        else if (ch === inStr) inStr = null;
      } else {
        if (ch === '"' || ch === "'" || ch === "`") inStr = ch;
        else if (ch === "(") depth++;
        else if (ch === ")") depth--;
      }
      i++;
    }
    if (depth === 0) {
      const innerArgs = src.slice(openParenIdx + 1, i - 1).trim();
      out += src.slice(lastIdx, match.index) + buildReplacement(match, innerArgs);
      lastIdx = i;
      patternRe.lastIndex = i;
    }
  }
  out += src.slice(lastIdx);
  return out;
}

function transpileClassFile(srcText) {
  const stripped = srcText
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
  const extMatch = stripped.match(/\bextend\s*:\s*([a-zA-Z0-9_.]+)/);
  const superClass = extMatch ? extMatch[1] : "qx.core.Object";

  let res = replaceBalancedSuperCalls(
    srcText,
    /\bsuper\.([a-zA-Z0-9_$]+)\s*\(/g,
    (m, innerArgs) =>
      innerArgs.length > 0
        ? `${superClass}.prototype.${m[1]}.call(this, ${innerArgs})`
        : `${superClass}.prototype.${m[1]}.call(this)`
  );
  res = replaceBalancedSuperCalls(
    res,
    /\bsuper\s*\(/g,
    (_m, innerArgs) =>
      innerArgs.length > 0
        ? `${superClass}.call(this, ${innerArgs})`
        : `${superClass}.call(this)`
  );
  return res;
}

function parseClassEdges(srcText) {
  const stripped = srcText
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
  const deps = [];
  const extMatch = stripped.match(/\bextend\s*:\s*([a-zA-Z0-9_.]+)/);
  if (extMatch) deps.push(extMatch[1]);
  const incMatch = stripped.match(/\binclude\s*:\s*(?:\[([^\]]*)\]|([a-zA-Z0-9_.]+))/);
  if (incMatch) {
    const raw = incMatch[1] !== undefined ? incMatch[1] : incMatch[2];
    raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((d) => deps.push(d));
  }
  const appMatch = stripped.match(/\bappearance\s*:\s*(villeuiapp\.[a-zA-Z0-9_.]+)/);
  if (appMatch) deps.push(appMatch[1]);
  return deps;
}

function buildDemos() {
  console.log("======================================================================");
  console.log("🏗️  BUILDING VILLE UI FLAGSHIP WEB DEMOS (WTM, SIXMAN, WIDGETBROWSER)");
  console.log("======================================================================");

  // 1. Scan standalone source/class/villeuiapp
  const cleanClassDir = path.join(ROOT, "source/class/villeuiapp");
  const allAppJsFiles = walkJsFiles(cleanClassDir);
  console.log(
    `✅ [1/4] Loaded ${allAppJsFiles.length} pure ES2025 .js classes in source/class/villeuiapp.`
  );

  // 2. Copy standalone source/resource/villeuiapp -> dist/resource/villeuiapp (datasets, images, CSS)
  const cleanResDir = path.join(ROOT, "source/resource/villeuiapp");
  const distResDir = path.join(DIST_DIR, "resource/villeuiapp");

  for (const sub of ["css", "data", "images"]) {
    const cleanSub = path.join(cleanResDir, sub);
    if (fs.existsSync(cleanSub)) {
      copyDirRecursive(cleanSub, path.join(distResDir, sub));
    }
  }

  // Remove any legacy symlink at dist/resource/villeuiapp/js so static hosting (GitHub Pages) uses clean CDN fallbacks
  const distJsDir = path.join(distResDir, "js");
  try {
    if (fs.lstatSync(distJsDir).isSymbolicLink()) {
      fs.unlinkSync(distJsDir);
    }
  } catch (_) {}

  // Ensure ../ville/dist exists and stays in sync with core updates
  const villeIndexCjs = path.join(VILLE_REPO, "dist/index.cjs");
  const duckSrc = path.join(VILLE_REPO, "source/class/ville/data/DuckDBService.js");
  const imgSrc = path.join(VILLE_REPO, "source/class/ville/ui/basic/Image.js");
  if (
    !fs.existsSync(villeIndexCjs) ||
    (fs.existsSync(duckSrc) &&
      fs.statSync(duckSrc).mtimeMs > fs.statSync(villeIndexCjs).mtimeMs) ||
    (fs.existsSync(imgSrc) &&
      fs.statSync(imgSrc).mtimeMs > fs.statSync(villeIndexCjs).mtimeMs)
  ) {
    const { buildCorePackage } = require(path.join(
      VILLE_REPO,
      "tools/build-core-package.js"
    ));
    const prev = process.cwd();
    try {
      process.chdir(VILLE_REPO);
      buildCorePackage();
    } finally {
      process.chdir(prev);
    }
  }

  const appCssPath = path.join(cleanResDir, "css/app.css");
  const appCssText = fs.existsSync(appCssPath)
    ? fs.readFileSync(appCssPath, "utf8")
    : "";
  fs.mkdirSync(path.join(distResDir, "css"), { recursive: true });

  for (const vendor of VENDORS) {
    const vendorThemeCss = path.join(VILLE_REPO, `dist/themes/${vendor}.css`);
    if (fs.existsSync(vendorThemeCss)) {
      const coreCss = fs.readFileSync(vendorThemeCss, "utf8");
      const combined = `${coreCss}\n\n/* === villeuiapp/css/app.css === */\n${appCssText}\n`;
      fs.writeFileSync(
        path.join(distResDir, `css/bundle.${vendor}.min.css`),
        combined,
        "utf8"
      );
    }
  }
  if (fs.existsSync(path.join(distResDir, "css/bundle.ville.min.css"))) {
    fs.copyFileSync(
      path.join(distResDir, "css/bundle.ville.min.css"),
      path.join(distResDir, "css/bundle.min.css")
    );
  }
  console.log(
    "✅ [2/4] Built 8 Chameleon theme stylesheets (bundle.{ville,fluent,carbon,mui,mantine,obsidian,shadcn,clean}.min.css) & seeded WTM + SixMan datasets."
  );

  // 3. Topologically order and transpile all villeuiapp.* classes
  const classMap = {};
  for (const file of allAppJsFiles) {
    const raw = fs.readFileSync(file, "utf8");
    const defMatch = raw.match(
      /\b(?:qx|ville)\.(?:Class|Mixin|Interface|Theme)\.define\s*\(\s*["']([^"']+)["']/
    );
    if (!defMatch) continue;
    const clsName = defMatch[1];
    classMap[clsName] = {
      name: clsName,
      file,
      raw,
      deps: parseClassEdges(raw)
    };
  }

  const visited = new Set();
  const visiting = new Set();
  const orderedNames = [];

  function visit(name) {
    if (visited.has(name) || !classMap[name]) return;
    if (visiting.has(name)) return;
    visiting.add(name);
    for (const d of classMap[name].deps) {
      if (classMap[d]) visit(d);
    }
    visiting.delete(name);
    visited.add(name);
    orderedNames.push(name);
  }

  const prioritySort = Object.keys(classMap).sort((a, b) => {
    const rank = (n) =>
      n.startsWith("villeuiapp.theme.")
        ? 0
        : n.startsWith("villeuiapp.data.")
        ? 1
        : n === "villeuiapp.pages.MPage"
        ? 2
        : n.startsWith("villeuiapp.components.")
        ? 3
        : n.startsWith("villeuiapp.pages.")
        ? 4
        : 5;
    return rank(a) - rank(b) || a.localeCompare(b);
  });

  for (const name of prioritySort) {
    visit(name);
  }

  const coreCjsRaw = fs.readFileSync(villeIndexCjs, "utf8");
  const coreBrowserBody = coreCjsRaw.replace(
    /\nmodule\.exports\s*=\s*\{[\s\S]*?\};\s*$/,
    "\n"
  );

  const transpiledChunks = {};
  for (const name of orderedNames) {
    transpiledChunks[name] = `/* === ${name} === */\n${transpileClassFile(
      classMap[name].raw
    )}`;
  }

  // 4. Emit the 3 standalone demo bundles (`wtm`, `sixman`, `widgetbrowser`) + index launcher
  const demoTargets = [
    {
      slug: "wtm",
      appClass: "villeuiapp.Application",
      title: "West Texas Mountains Explorer (30 Ranges) — Ville UI v1.0.0",
      subtitle: "30 Trans-Pecos Ranges · IndexedDB · WTM Enthusiast & WTM Admin · 2FA PinInput · WebTransport"
    },
    {
      slug: "sixman",
      appClass: "villeuiapp.ApplicationSixMan",
      title: "Texas 6-Man Football Stats (2022–2026) — Ville UI v1.0.0",
      subtitle: "DuckDB-WASM SQL & Parquet VFS · Plotly.js Analytics · 4-Table Relational Join · Program Drill-Down Modal"
    },
    {
      slug: "widgetbrowser",
      appClass: "villeuiapp.ApplicationWidgetBrowser",
      title: "Ville UI - Widget Browser",
      subtitle: "Live Hot-Swapping Across Ville, Fluent 2, IBM Carbon, Material UI, Mantine, Obsidian, shadcn/ui & Clean (Default / Raised / Classic)"
    }
  ];

  const allAppChunksJoined = orderedNames.map((n) => transpiledChunks[n]).join("\n\n");

  const plotlyOpt = resolvePlotlyOptimization({
    projectRoot: ROOT,
    jsFiles: allAppJsFiles,
    localResourcePrefix: "../resource/villeuiapp/js"
  });
  console.log(
    `📊 [Plotly.js Tier 1] Selected "${plotlyOpt.bundle}" (${plotlyOpt.npmPackage}) · traces: [${plotlyOpt.traces.join(", ")}] · source: ${plotlyOpt.source} · CDN: ${plotlyOpt.cdnUrl}`
  );
  for (const w of plotlyOpt.warnings) {
    console.warn(`⚠️  [Plotly.js Tier 1] ${w}`);
  }
  const plotlyEnvLines = Object.entries(plotlyOpt.environment).map(
    ([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)},`
  );

  for (const target of demoTargets) {
    const targetDir = path.join(DIST_DIR, target.slug);
    fs.mkdirSync(targetDir, { recursive: true });

    const bundleJs = [
      `/* @villesoftware/villeui-demos v1.0.0 — ${target.title} (${target.appClass}) */`,
      `(function () {`,
      `  var g = typeof globalThis !== "undefined" ? globalThis : window;`,
      `  g.qx = g.qx || {};`,
      `  g.qx.$$libraries = Object.assign({ villeui: { resourceUri: "../resource" }, villeuiapp: { resourceUri: "../resource" } }, g.qx.$$libraries || {});`,
      `  g.qx.$$environment = Object.assign({`,
      `    "qx.application": "${target.appClass}",`,
      `    "qx.theme": "villeuiapp.theme.Theme",`,
      `    "ville.cssLayout": true,`,
      `    "ville.cssEngine": "ville",`,
      `    "ville.css.bundleAllThemes": true,`,
      ...plotlyEnvLines,
      `    "ville.kernel.qxAliases": true`,
      `  }, g.qx.$$environment || {});`,
      `})();`,
      coreBrowserBody,
      allAppChunksJoined,
      `(function () {`,
      `  if (typeof document !== "undefined" && typeof window !== "undefined") {`,
      `    const boot = () => {`,
      `      const AppClazz = globalThis.ville.Class.getByName("${target.appClass}");`,
      `      const app = new AppClazz();`,
      `      if (globalThis.qx?.core?.Init) {`,
      `        globalThis.qx.core.Init.__application = app;`,
      `        if (typeof globalThis.qx.core.Init.setApplication === "function") {`,
      `          globalThis.qx.core.Init.setApplication(app);`,
      `        }`,
      `      }`,
      `      app.main();`,
      `      const rootEl = app.getRoot()?.getContentElement()?.getDomElement?.();`,
      `      const mount = document.getElementById("ville-demo-root") || document.body;`,
      `      if (rootEl && mount && !mount.contains(rootEl)) {`,
      `        mount.appendChild(rootEl);`,
      `      }`,
      `    };`,
      `    if (document.readyState === "loading") {`,
      `      document.addEventListener("DOMContentLoaded", boot, { once: true });`,
      `    } else {`,
      `      boot();`,
      `    }`,
      `  }`,
      `})();`,
      `if (typeof module !== "undefined" && module.exports) {`,
      `  module.exports = { ville: globalThis.ville, qx: globalThis.qx, villeuiapp: globalThis.villeuiapp };`,
      `}`,
      ``
    ].join("\n\n");

    fs.writeFileSync(path.join(targetDir, "bundle.js"), bundleJs, "utf8");

    const html = [
      `<!DOCTYPE html>`,
      `<html lang="en" data-ville-theme="ville" data-mantine-color-scheme="light">`,
      `<head>`,
      `  <meta charset="utf-8">`,
      `  <meta name="viewport" content="width=device-width, initial-scale=1.0">`,
      `  <title>${target.title}</title>`,
      `  <link rel="stylesheet" href="../resource/villeuiapp/css/bundle.ville.min.css">`,
      `</head>`,
      `<body>`,
      `  <div id="ville-demo-root"></div>`,
      `  <script src="bundle.js"></script>`,
      `</body>`,
      `</html>`,
      ``
    ].join("\n");

    fs.writeFileSync(path.join(targetDir, "index.html"), html, "utf8");
  }

  // Emit root launcher page `dist/index.html`
  const renderLauncherCard = (t) => {
    const isWidgetBrowser = t.slug === "widgetbrowser";
    const themePills = isWidgetBrowser
      ? [
          `          <span class="theme-pill theme-pill--ville"><span class="dot dot--ville"></span>All 8 Themes (+3 Clean)</span>`,
          `          <span class="theme-pill theme-pill--fluent"><span class="dot dot--fluent"></span>Light / Dark</span>`
        ]
      : [
          `          <span class="theme-pill theme-pill--ville"><span class="dot dot--ville"></span>ville</span>`,
          `          <span class="theme-pill theme-pill--fluent"><span class="dot dot--fluent"></span>Fluent</span>`
        ];

    return [
      `      <a class="card" href="${t.slug}/index.html">`,
      `        <div class="card-top">`,
      `          <span class="badge">${t.appClass}</span>`,
      `        </div>`,
      `        <h2>${t.title}</h2>`,
      `        <p>${t.subtitle}</p>`,
      `        <div class="card-footer">`,
      `          <span class="theme-label">Themes:</span>`,
      ...themePills,
      `        </div>`,
      `      </a>`
    ].join("\n");
  };

  const launcherHtml = [
    `<!DOCTYPE html>`,
    `<html lang="en" data-ville-theme="ville" data-mantine-color-scheme="light" data-theme="light" class="light">`,
    `<head>`,
    `  <meta charset="utf-8">`,
    `  <meta name="viewport" content="width=device-width, initial-scale=1.0">`,
    `  <title>Ville UI v1.0.0 (Guadalupe) — Flagship Web Demos</title>`,
    `  <script>`,
    `    (function () {`,
    `      try {`,
    `        var saved = localStorage.getItem("wtx_appearance_mode");`,
    `        var dark = saved === "dark" || (saved === "system" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);`,
    `        var scheme = dark ? "dark" : "light";`,
    `        var root = document.documentElement;`,
    `        root.setAttribute("data-mantine-color-scheme", scheme);`,
    `        root.setAttribute("data-theme", scheme);`,
    `        root.classList.toggle("dark", dark);`,
    `        root.classList.toggle("light", !dark);`,
    `      } catch (_) {}`,
    `    })();`,
    `  </script>`,
    `  <link rel="stylesheet" href="resource/villeuiapp/css/bundle.ville.min.css">`,
    `  <style>`,
    `    :root {`,
    `      --l-bg: #fafafa;`,
    `      --l-surface: #ffffff;`,
    `      --l-surface-muted: #f4f4f5;`,
    `      --l-border: #e4e4e7;`,
    `      --l-border-dashed: #d4d4d8;`,
    `      --l-text: #18181b;`,
    `      --l-text-body: #3f3f46;`,
    `      --l-text-muted: #71717a;`,
    `      --l-text-disabled: #52525b;`,
    `      --l-accent: #2b932e;`,
    `      --l-accent-soft: rgba(43, 147, 46, 0.10);`,
    `      --l-accent-text: #1f7a23;`,
    `      --l-accent-border: rgba(43, 147, 46, 0.24);`,
    `      --l-fluent-bg: rgba(15, 108, 189, 0.10);`,
    `      --l-fluent-text: #0f6cbd;`,
    `      --l-fluent-border: rgba(15, 108, 189, 0.24);`,
    `      --l-wip-bg: rgba(217, 119, 6, 0.12);`,
    `      --l-wip-text: #b45309;`,
    `      --l-wip-border: rgba(217, 119, 6, 0.28);`,
    `      --l-card-shadow: 0 2px 10px rgba(0,0,0,0.03);`,
    `      --l-card-hover-shadow: 0 8px 24px rgba(43, 147, 46, 0.10);`,
    `    }`,
    `    html.dark,`,
    `    html[data-mantine-color-scheme="dark"] {`,
    `      --l-bg: #0a0a0b;`,
    `      --l-surface: #121214;`,
    `      --l-surface-muted: #18181b;`,
    `      --l-border: #27272a;`,
    `      --l-border-dashed: #3f3f46;`,
    `      --l-text: #f4f4f5;`,
    `      --l-text-body: #a1a1aa;`,
    `      --l-text-muted: #71717a;`,
    `      --l-text-disabled: #a1a1aa;`,
    `      --l-accent: #48cd4a;`,
    `      --l-accent-soft: rgba(72, 205, 74, 0.15);`,
    `      --l-accent-text: #69d66c;`,
    `      --l-accent-border: rgba(72, 205, 74, 0.30);`,
    `      --l-fluent-bg: rgba(56, 189, 248, 0.14);`,
    `      --l-fluent-text: #60a5fa;`,
    `      --l-fluent-border: rgba(96, 165, 250, 0.30);`,
    `      --l-wip-bg: rgba(251, 191, 36, 0.14);`,
    `      --l-wip-text: #fbbf24;`,
    `      --l-wip-border: rgba(251, 191, 36, 0.30);`,
    `      --l-card-shadow: 0 2px 12px rgba(0,0,0,0.35);`,
    `      --l-card-hover-shadow: 0 10px 28px rgba(72, 205, 74, 0.14);`,
    `    }`,
    `    html, body { margin: 0; padding: 0; height: auto !important; overflow: auto !important; }`,
    `    body { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", "Inter", sans-serif; background: var(--l-bg); color: var(--l-text); padding: 3rem 1.5rem; transition: background-color 150ms ease, color 150ms ease; }`,
    `    .container { max-width: 1080px; margin: 0 auto; }`,
    `    .launcher-topbar { display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; margin-bottom: 0.9rem; }`,
    `    .scheme-toggle { display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.36rem 0.8rem; border-radius: 999px; border: 1px solid var(--l-border); background: var(--l-surface); color: var(--l-text); font-size: 0.8rem; font-weight: 600; cursor: pointer; transition: border-color 140ms ease, background-color 140ms ease, color 140ms ease; }`,
    `    .scheme-toggle:hover { border-color: var(--l-accent); color: var(--l-accent-text); }`,
    `    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.25rem; margin-top: 2rem; }`,
    `    .card { background: var(--l-surface); border: 1px solid var(--l-border); border-radius: 14px; padding: 1.5rem; text-decoration: none; color: inherit; display: flex; flex-direction: column; box-shadow: var(--l-card-shadow); transition: border-color 140ms ease, box-shadow 140ms ease, transform 140ms ease, background-color 150ms ease; }`,
    `    a.card:hover { border-color: var(--l-accent); box-shadow: var(--l-card-hover-shadow); transform: translateY(-2px); }`,
    `    .card--disabled { background: var(--l-surface-muted); border-style: dashed; border-color: var(--l-border-dashed); opacity: 0.78; cursor: not-allowed; user-select: none; box-shadow: none; }`,
    `    .card--disabled h2 { color: var(--l-text-disabled); }`,
    `    .card--disabled p { color: var(--l-text-muted); }`,
    `    .card-top { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.75rem; }`,
    `    .badge { display: inline-block; background: var(--l-accent-soft); color: var(--l-accent-text); font-weight: 600; font-size: 0.78rem; padding: 0.25rem 0.65rem; border-radius: 999px; }`,
    `    .badge--muted { background: rgba(113, 113, 122, 0.14); color: var(--l-text-disabled); }`,
    `    .status-pill { display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; font-weight: 600; padding: 0.22rem 0.6rem; border-radius: 999px; }`,
    `    .status-pill--wip { background: var(--l-wip-bg); color: var(--l-wip-text); border: 1px solid var(--l-wip-border); }`,
    `    .card h2 { margin: 0 0 0.6rem 0; font-size: 1.3rem; line-height: 1.3; color: var(--l-text); }`,
    `    .card p { margin: 0 0 1.25rem 0; font-size: 0.92rem; line-height: 1.55; color: var(--l-text-body); flex: 1; }`,
    `    .subtitle-lead { color: var(--l-text-body); margin-top: 0.4rem; }`,
    `    .card-footer { display: flex; align-items: center; flex-wrap: wrap; gap: 0.45rem; padding-top: 0.85rem; border-top: 1px solid var(--l-border); margin-top: auto; }`,
    `    .theme-label { font-size: 0.75rem; font-weight: 600; color: var(--l-text-muted); margin-right: 0.1rem; }`,
    `    .theme-pill { display: inline-flex; align-items: center; gap: 0.35rem; font-size: 0.76rem; font-weight: 600; padding: 0.2rem 0.6rem; border-radius: 999px; border: 1px solid transparent; }`,
    `    .theme-pill--ville { background: var(--l-accent-soft); color: var(--l-accent-text); border-color: var(--l-accent-border); }`,
    `    .theme-pill--fluent { background: var(--l-fluent-bg); color: var(--l-fluent-text); border-color: var(--l-fluent-border); }`,
    `    .theme-pill--wip { background: rgba(113, 113, 122, 0.12); color: var(--l-text-disabled); border-color: rgba(113, 113, 122, 0.22); }`,
    `    .dot { width: 0.45rem; height: 0.45rem; border-radius: 999px; display: inline-block; }`,
    `    .dot--ville { background: var(--l-accent); }`,
    `    .dot--fluent { background: var(--l-fluent-text); }`,
    `    .dot--wip { background: var(--l-wip-text); }`,
    `  </style>`,
    `</head>`,
    `<body>`,
    `  <div class="container">`,
    `    <div class="launcher-topbar">`,
    `      <span class="badge">Ville Software · @villesoftware/villeui-demos v1.0.0 (Guadalupe)</span>`,
    `      <button type="button" id="launcher-scheme-toggle" class="scheme-toggle" aria-label="Toggle Light and Dark mode"></button>`,
    `    </div>`,
    `    <h1 style="margin:0;">Ville UI Flagship Web Showcase Applications</h1>`,
    `    <p class="subtitle-lead">Pure ES2025 .js + JSDoc, standalone browser-native runtime with familiar qx.* compatibility, and live theme hot-swapping.</p>`,
    `    <div class="grid">`,
    ...demoTargets.map(renderLauncherCard),
    `    </div>`,
    `  </div>`,
    `  <script>`,
    `    (function () {`,
    `      var STORAGE_KEY = "wtx_appearance_mode";`,
    `      var SUN_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';`,
    `      var MOON_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';`,
    `      var btn = document.getElementById("launcher-scheme-toggle");`,
    `      function readEffectiveScheme() {`,
    `        try {`,
    `          var saved = localStorage.getItem(STORAGE_KEY);`,
    `          if (saved === "dark") return "dark";`,
    `          if (saved === "light") return "light";`,
    `          if (saved === "system" && window.matchMedia) {`,
    `            return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";`,
    `          }`,
    `        } catch (_) {}`,
    `        return "light";`,
    `      }`,
    `      function applyScheme(scheme) {`,
    `        var dark = scheme === "dark";`,
    `        var root = document.documentElement;`,
    `        root.setAttribute("data-mantine-color-scheme", scheme);`,
    `        root.setAttribute("data-theme", scheme);`,
    `        root.classList.toggle("dark", dark);`,
    `        root.classList.toggle("light", !dark);`,
    `        if (btn) {`,
    `          btn.innerHTML = (dark ? MOON_SVG : SUN_SVG) + '<span>' + (dark ? "Dark" : "Light") + '</span>';`,
    `          btn.setAttribute("aria-pressed", String(dark));`,
    `        }`,
    `      }`,
    `      applyScheme(readEffectiveScheme());`,
    `      if (btn) {`,
    `        btn.addEventListener("click", function () {`,
    `          var next = readEffectiveScheme() === "dark" ? "light" : "dark";`,
    `          try { localStorage.setItem(STORAGE_KEY, next); } catch (_) {}`,
    `          applyScheme(next);`,
    `        });`,
    `      }`,
    `      window.addEventListener("storage", function (e) {`,
    `        if (!e || e.key === STORAGE_KEY) applyScheme(readEffectiveScheme());`,
    `      });`,
    `      window.addEventListener("pageshow", function () {`,
    `        applyScheme(readEffectiveScheme());`,
    `      });`,
    `    })();`,
    `  </script>`,
    `</body>`,
    `</html>`,
    ``
  ].join("\n");

  fs.writeFileSync(path.join(DIST_DIR, "index.html"), launcherHtml, "utf8");
  fs.writeFileSync(path.join(DIST_DIR, ".nojekyll"), "", "utf8");

  console.log(
    "✅ [3/4] Emitted dist/wtm/{bundle.js,index.html}, dist/sixman/{bundle.js,index.html}, and dist/widgetbrowser/{bundle.js,index.html}."
  );
  console.log(
    "✅ [4/4] Emitted dist/index.html showcase launcher."
  );

  return {
    totalClasses: orderedNames.length,
    targets: demoTargets.map((t) => t.slug),
    plotly: plotlyOpt
  };
}

if (require.main === module) {
  buildDemos();
  runModernWebGuidanceCheck(ROOT, { label: "@villesoftware/villeui-demos" });
}

module.exports = { buildDemos };
