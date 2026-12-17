#!/usr/bin/env node
"use strict";
/**
 * tools/build-demos.js — Vite + `@villeui/core/vite` Builder for `@villesoftware/villeui-demos`
 *
 * Builds the 3 Flagship Vite Tree-Shakeable Showcase Applications + 1 Gear 1 Zero-Build Showcase:
 *   1. `wtm/` — West Texas Mountains Explorer (`villeuiapp.Application`)
 *   2. `sixman/` — Texas 6-Man Football Stats + DuckDB-WASM + Plotly.js (`villeuiapp.ApplicationSixMan`)
 *   3. `widgetbrowser/` — 8-Theme Chameleon Widget Browser (`villeuiapp.ApplicationWidgetBrowser`)
 *   4. `zero-build/` — Gear 1 Zero-Build Drop-In HTML Showcase (`villeui.min.mjs`, no bundler!)
 */

const fs = require("fs");
const os = require("os");
const path = require("path");
const zlib = require("zlib");
const { runModernWebGuidanceCheck } = require(path.resolve(
  __dirname,
  "../../ville/tools/check-modern-web-guidance.js"
));
const { resolvePlotlyOptimization } = require(path.resolve(
  __dirname,
  "../../ville/tools/optimize-plotly.js"
));
const villeuiPlugin = require(path.resolve(
  __dirname,
  "../../ville/tools/vite-plugin-villeui.js"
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

function gzipKb(filePath) {
  const buf = fs.readFileSync(filePath);
  const gz = zlib.gzipSync(buf, { level: 9 }).length;
  return { rawKb: (buf.length / 1024).toFixed(1), gzKb: (gz / 1024).toFixed(1), gzBytes: gz };
}

async function buildDemos() {
  console.log("======================================================================");
  console.log("🏗️  BUILDING VILLE UI FLAGSHIP WEB DEMOS (VITE + GEAR 1 ZERO-BUILD)");
  console.log("======================================================================");

  const { build: viteBuild } = await import("vite");

  // 1. Scan standalone source/class/villeuiapp
  const cleanClassDir = path.join(ROOT, "source/class/villeuiapp");
  const allAppJsFiles = walkJsFiles(cleanClassDir);
  console.log(
    `✅ [1/4] Discovered ${allAppJsFiles.length} pure ES2025 .js classes in source/class/villeuiapp.`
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

  // Ensure ../ville/dist/esm exists and stays in sync
  const villeEsmManifest = path.join(VILLE_REPO, "dist/esm/manifest.json");
  const villeMinBundle = path.join(VILLE_REPO, "dist/index.min.mjs");
  if (!fs.existsSync(villeEsmManifest) || !fs.existsSync(villeMinBundle)) {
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

  // Copy Gear 1 minified bundle directly into dist/zero-build/ so GitHub Pages serves it cleanly (not gitignored)
  const zeroBuildDir = path.join(DIST_DIR, "zero-build");
  fs.mkdirSync(zeroBuildDir, { recursive: true });
  fs.copyFileSync(villeMinBundle, path.join(zeroBuildDir, "villeui.min.mjs"));
  if (fs.existsSync(villeMinBundle + ".map")) {
    fs.copyFileSync(villeMinBundle + ".map", path.join(zeroBuildDir, "villeui.min.mjs.map"));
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
    "✅ [2/4] Built 8 Chameleon theme stylesheets, Gear 1 villeui.min.mjs & seeded WTM + SixMan datasets."
  );

  // 3. Resolve Plotly Tier 1 optimization metadata
  const plotlyOpt = resolvePlotlyOptimization({
    projectRoot: ROOT,
    jsFiles: allAppJsFiles,
    localResourcePrefix: "../resource/villeuiapp/js"
  });
  console.log(
    `📊 [Plotly.js Tier 1] Selected "${plotlyOpt.bundle}" (${plotlyOpt.npmPackage}) · traces: [${plotlyOpt.traces.join(", ")}] · source: ${plotlyOpt.source}`
  );

  // 4. Build each flagship demo via Vite + @villeui/core/vite (tree-shaken, minified, source-mapped)
  const demoTargets = [
    {
      slug: "wtm",
      appClass: "villeuiapp.Application",
      entryClassFile: "source/class/villeuiapp/Application.js",
      themes: ["ville", "fluent"],
      extraImports: [
        "source/class/villeuiapp/theme/Theme.js",
        "source/class/villeuiapp/pages/app/AppShell.js",
        "source/class/villeuiapp/pages/Dashboard.js",
        "source/class/villeuiapp/pages/RangeSearch.js",
        "source/class/villeuiapp/pages/RangeDetails.js",
        "source/class/villeuiapp/pages/app/SettingsView.js",
        "source/class/villeuiapp/pages/app/AdminView.js",
        "source/class/villeuiapp/pages/auth/Login.js",
        "source/class/villeuiapp/pages/auth/Register.js",
        "source/class/villeuiapp/pages/auth/ForgotPassword.js",
        "source/class/villeuiapp/pages/settings/Appearance.js",
        "source/class/villeuiapp/pages/settings/Profile.js",
        "source/class/villeuiapp/pages/settings/Security.js"
      ],
      title: "West Texas Mountains Explorer (30 Ranges) — Ville UI v1.0.0",
      subtitle: "30 Trans-Pecos Ranges · IndexedDB · WTM Enthusiast & WTM Admin · 2FA PinInput · Vite Tree-Shaken ESM"
    },
    {
      slug: "sixman",
      appClass: "villeuiapp.ApplicationSixMan",
      entryClassFile: "source/class/villeuiapp/ApplicationSixMan.js",
      themes: ["ville", "fluent"],
      extraImports: ["source/class/villeuiapp/theme/Theme.js"],
      title: "Texas 6-Man Football Stats (2022–2026) — Ville UI v1.0.0",
      subtitle: "DuckDB-WASM SQL & Parquet VFS · Plotly.js Analytics · 4-Table Relational Join · Vite Tree-Shaken ESM"
    },
    {
      slug: "widgetbrowser",
      appClass: "villeuiapp.ApplicationWidgetBrowser",
      entryClassFile: "source/class/villeuiapp/ApplicationWidgetBrowser.js",
      themes: VENDORS,
      extraImports: ["source/class/villeuiapp/theme/Theme.js"],
      title: "Ville UI - Widget Browser",
      subtitle: "Live Hot-Swapping Across All 8 Themes (+ Clean Raised/Classic) · LightBox · AlertDialog · Vite ESM"
    }
  ];

  const tmpEntryDir = fs.mkdtempSync(path.join(os.tmpdir(), "ville-demos-vite-"));
  const sizeReport = {};

  try {
    for (const target of demoTargets) {
      const targetDir = path.join(DIST_DIR, target.slug);
      fs.mkdirSync(targetDir, { recursive: true });

      const kernelEsm = path.join(VILLE_REPO, "dist/esm/kernel.js").replace(/\\/g, "/");
      const metaEsm = path.join(VILLE_REPO, "dist/esm/ui/theme/manager/Meta.js").replace(/\\/g, "/");
      const themeImportLines = [];
      const themeKeepIdents = [];
      target.themes.forEach((v, idx) => {
        const themeFile = path.join(VILLE_REPO, `dist/esm/themes/${v}.js`).replace(/\\/g, "/");
        if (v === "clean") {
          themeImportLines.push(
            `import __th_${idx}, { Classic as __th_cl_${idx}, Raised as __th_ra_${idx} } from "${themeFile}";`
          );
          themeKeepIdents.push(`__th_${idx}`, `__th_cl_${idx}`, `__th_ra_${idx}`);
        } else {
          themeImportLines.push(`import __th_${idx} from "${themeFile}";`);
          themeKeepIdents.push(`__th_${idx}`);
        }
      });

      const appImports = [
        ...target.extraImports.map((rel) => path.join(ROOT, rel).replace(/\\/g, "/")),
        path.join(ROOT, target.entryClassFile).replace(/\\/g, "/")
      ];

      const envObj = Object.assign(
        {
          "qx.application": target.appClass,
          "qx.theme": "villeuiapp.theme.Theme",
          "ville.cssLayout": true,
          "ville.cssEngine": "ville",
          "ville.css.bundleAllThemes": target.slug === "widgetbrowser",
          "ville.kernel.qxAliases": true
        },
        plotlyOpt.environment
      );

      const entryCode = [
        `import { ville, qx } from "${kernelEsm}";`,
        `import __Meta from "${metaEsm}";`,
        `qx.$$libraries = Object.assign({ villeui: { resourceUri: "../resource" }, villeuiapp: { resourceUri: "../resource" } }, qx.$$libraries || {});`,
        `qx.$$environment = Object.assign(${JSON.stringify(envObj)}, qx.$$environment || {});`,
        ...themeImportLines,
        `qx.$$keep(__Meta, ${themeKeepIdents.join(", ")});`,
        ...appImports.map((absPath) => `import "${absPath}";`),
        `if (typeof document !== "undefined" && typeof window !== "undefined") {`,
        `  const boot = () => {`,
        `    const AppClazz = globalThis.ville.Class.getByName("${target.appClass}");`,
        `    const app = new AppClazz();`,
        `    if (globalThis.qx?.core?.Init) {`,
        `      globalThis.qx.core.Init.__application = app;`,
        `      if (typeof globalThis.qx.core.Init.setApplication === "function") {`,
        `        globalThis.qx.core.Init.setApplication(app);`,
        `      }`,
        `    }`,
        `    app.main();`,
        `    const rootEl = app.getRoot()?.getContentElement()?.getDomElement?.();`,
        `    const mount = document.getElementById("ville-demo-root") || document.body;`,
        `    if (rootEl && mount && !mount.contains(rootEl)) {`,
        `      mount.appendChild(rootEl);`,
        `    }`,
        `  };`,
        `  if (document.readyState === "loading") {`,
        `    document.addEventListener("DOMContentLoaded", boot, { once: true });`,
        `  } else {`,
        `    boot();`,
        `  }`,
        `}`,
        `export { ville, qx };`,
        `export const villeuiapp = globalThis.villeuiapp;`,
        ``
      ].join("\n");

      const entryFile = path.join(tmpEntryDir, `${target.slug}.entry.js`);
      fs.writeFileSync(entryFile, entryCode, "utf8");

      await viteBuild({
        root: ROOT,
        configFile: false,
        logLevel: "silent",
        plugins: [
          villeuiPlugin({
            theme: null,
            classRoots: ["source/class"],
            compatQx7Super: true
          })
        ],
        build: {
          outDir: targetDir,
          emptyOutDir: false,
          sourcemap: true,
          minify: "esbuild",
          rollupOptions: {
            input: entryFile,
            preserveEntrySignatures: "exports-only",
            output: {
              format: "es",
              entryFileNames: "bundle.js",
              inlineDynamicImports: true
            }
          }
        }
      });

      sizeReport[target.slug] = gzipKb(path.join(targetDir, "bundle.js"));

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
        `  <script type="module" src="bundle.js"></script>`,
        `</body>`,
        `</html>`,
        ``
      ].join("\n");

      fs.writeFileSync(path.join(targetDir, "index.html"), html, "utf8");
    }
  } finally {
    fs.rmSync(tmpEntryDir, { recursive: true, force: true });
  }

  // 5. Emit Gear 1 Zero-Build Drop-In Showcase (`dist/zero-build/index.html`) — 0 bundler required!
  const zeroBuildHtml = [
    `<!DOCTYPE html>`,
    `<html lang="en" data-ville-theme="ville" data-mantine-color-scheme="light">`,
    `<head>`,
    `  <meta charset="utf-8">`,
    `  <meta name="viewport" content="width=device-width, initial-scale=1.0">`,
    `  <title>Gear 1: Zero-Build Drop-In HTML — Ville UI v1.0.0</title>`,
    `  <link rel="stylesheet" href="../resource/villeuiapp/css/bundle.ville.min.css">`,
    `  <style>`,
    `    body { margin: 0; padding: 2.5rem 1.25rem; font-family: system-ui, -apple-system, sans-serif; background: var(--background, #f8fafc); color: var(--foreground, #18181b); }`,
    `    #zero-build-mount { max-width: 720px; margin: 0 auto; }`,
    `  </style>`,
    `</head>`,
    `<body>`,
    `  <div id="zero-build-mount"></div>`,
    `  <script type="module">`,
    `    import { ville, InlineRoot, VStack, HGroup, Card, Title, Text, TextField, Button, Alert, Modal, Badge, ThemeMeta } from "./villeui.min.mjs";`,
    `    ThemeMeta.getInstance().setTheme(ville.theme.ville.Theme);`,
    `    const root = new InlineRoot("#zero-build-mount");`,
    `    const stack = new VStack({ gap: "md" });`,
    `    const card = new Card();`,
    `    const body = new VStack({ gap: "sm" });`,
    `    body.add(`,
    `      new Badge("Gear 1 · Zero-Build Drop-In ESM"),`,
    `      new Title(2, "Plain HTML + <script type=module> — Zero Bundler"),`,
    `      new Text("This page imports villeui.min.mjs directly in the browser with no Vite, no Node.js, and no build step. Ideal for prototypes, CDN embeds, and Strangler-Fig widgets via ville.ui.root.Inline."),`,
    `      new Alert("Live Zero-Build Mount", "Mounted cleanly via ville.ui.root.Inline onto #zero-build-mount.", "success")`,
    `    );`,
    `    const nameField = new TextField("Guadalupe Peak");`,
    `    const modal = new Modal("Zero-Build Native <dialog>");`,
    `    const modalMsg = new Text("Hello from a native #top-layer dialog running with zero build step!");`,
    `    modal.add(modalMsg);`,
    `    const openBtn = new Button("Open Native Dialog", null, "filled");`,
    `    openBtn.addListener("execute", () => {`,
    `      modalMsg.setValue("Hello, " + (nameField.getValue() || "Explorer") + "! Rendered with zero build tools.");`,
    `      modal.open();`,
    `    });`,
    `    const row = new HGroup({ gap: "sm", align: "center" });`,
    `    row.add(nameField, openBtn);`,
    `    body.add(row, modal);`,
    `    card.add(body);`,
    `    stack.add(card);`,
    `    root.add(stack);`,
    `  </script>`,
    `</body>`,
    `</html>`,
    ``
  ].join("\n");
  fs.writeFileSync(path.join(zeroBuildDir, "index.html"), zeroBuildHtml, "utf8");

  const launcherTargets = [
    ...demoTargets,
    {
      slug: "zero-build",
      appClass: "ville.ui.root.Inline (Gear 1)",
      title: "Zero-Build Drop-In HTML Showcase",
      subtitle: "Plain HTML file importing villeui.min.mjs directly via <script type=\"module\"> with zero bundler or Node.js build step."
    }
  ];

  // Emit root launcher page `dist/index.html`
  const renderLauncherCard = (t) => {
    const isWidgetBrowser = t.slug === "widgetbrowser";
    const isZeroBuild = t.slug === "zero-build";
    const sizeBadge = sizeReport[t.slug]
      ? `<span class="status-pill status-pill--wip">${sizeReport[t.slug].gzKb} KB gzip</span>`
      : `<span class="status-pill status-pill--wip">Zero Build</span>`;
    const themePills = isWidgetBrowser
      ? [
          `          <span class="theme-pill theme-pill--ville"><span class="dot dot--ville"></span>All 8 Themes (+3 Clean)</span>`,
          `          <span class="theme-pill theme-pill--fluent"><span class="dot dot--fluent"></span>Light / Dark</span>`
        ]
      : isZeroBuild
      ? [
          `          <span class="theme-pill theme-pill--ville"><span class="dot dot--ville"></span>Gear 1 Drop-In ESM</span>`
        ]
      : [
          `          <span class="theme-pill theme-pill--ville"><span class="dot dot--ville"></span>ville</span>`,
          `          <span class="theme-pill theme-pill--fluent"><span class="dot dot--fluent"></span>Fluent</span>`
        ];

    return [
      `      <a class="card" href="${t.slug}/index.html">`,
      `        <div class="card-top">`,
      `          <span class="badge">${t.appClass}</span>`,
      `          ${sizeBadge}`,
      `        </div>`,
      `        <h2>${t.title}</h2>`,
      `        <p>${t.subtitle}</p>`,
      `        <div class="card-footer">`,
      `          <span class="theme-label">Mode:</span>`,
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
    `    :root { --l-bg:#fafafa; --l-surface:#ffffff; --l-border:#e4e4e7; --l-text:#18181b; --l-text-body:#3f3f46; --l-text-muted:#71717a; --l-accent:#2b932e; --l-accent-soft:rgba(43,147,46,0.10); --l-accent-text:#1f7a23; --l-accent-border:rgba(43,147,46,0.24); --l-fluent-bg:rgba(15,108,189,0.10); --l-fluent-text:#0f6cbd; --l-fluent-border:rgba(15,108,189,0.24); --l-wip-bg:rgba(43,147,46,0.08); --l-wip-text:#1f7a23; --l-wip-border:rgba(43,147,46,0.22); --l-card-shadow:0 2px 10px rgba(0,0,0,0.03); --l-card-hover-shadow:0 8px 24px rgba(43,147,46,0.10); }`,
    `    html.dark, html[data-mantine-color-scheme="dark"] { --l-bg:#0a0a0b; --l-surface:#121214; --l-border:#27272a; --l-text:#f4f4f5; --l-text-body:#a1a1aa; --l-text-muted:#71717a; --l-accent:#48cd4a; --l-accent-soft:rgba(72,205,74,0.15); --l-accent-text:#69d66c; --l-accent-border:rgba(72,205,74,0.30); --l-fluent-bg:rgba(56,189,248,0.14); --l-fluent-text:#60a5fa; --l-fluent-border:rgba(96,165,250,0.30); --l-wip-bg:rgba(72,205,74,0.14); --l-wip-text:#69d66c; --l-wip-border:rgba(72,205,74,0.30); --l-card-shadow:0 2px 12px rgba(0,0,0,0.35); --l-card-hover-shadow:0 10px 28px rgba(72,205,74,0.14); }`,
    `    html, body { margin:0; padding:0; height:auto !important; overflow:auto !important; }`,
    `    body { font-family:system-ui,-apple-system,BlinkMacSystemFont,"Plus Jakarta Sans","Inter",sans-serif; background:var(--l-bg); color:var(--l-text); padding:3rem 1.5rem; }`,
    `    .container { max-width:1080px; margin:0 auto; }`,
    `    .launcher-topbar { display:flex; align-items:center; justify-content:space-between; gap:1rem; flex-wrap:wrap; margin-bottom:0.9rem; }`,
    `    .scheme-toggle { display:inline-flex; align-items:center; gap:0.45rem; padding:0.36rem 0.8rem; border-radius:999px; border:1px solid var(--l-border); background:var(--l-surface); color:var(--l-text); font-size:0.8rem; font-weight:600; cursor:pointer; }`,
    `    .grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(300px, 1fr)); gap:1.25rem; margin-top:2rem; }`,
    `    .card { background:var(--l-surface); border:1px solid var(--l-border); border-radius:14px; padding:1.5rem; text-decoration:none; color:inherit; display:flex; flex-direction:column; box-shadow:var(--l-card-shadow); transition:border-color 140ms ease, box-shadow 140ms ease, transform 140ms ease; }`,
    `    a.card:hover { border-color:var(--l-accent); box-shadow:var(--l-card-hover-shadow); transform:translateY(-2px); }`,
    `    .card-top { display:flex; align-items:center; justify-content:space-between; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.75rem; }`,
    `    .badge { display:inline-block; background:var(--l-accent-soft); color:var(--l-accent-text); font-weight:600; font-size:0.78rem; padding:0.25rem 0.65rem; border-radius:999px; }`,
    `    .status-pill { display:inline-flex; align-items:center; gap:0.35rem; font-size:0.74rem; font-weight:600; padding:0.2rem 0.58rem; border-radius:999px; }`,
    `    .status-pill--wip { background:var(--l-wip-bg); color:var(--l-wip-text); border:1px solid var(--l-wip-border); }`,
    `    .card h2 { margin:0 0 0.6rem 0; font-size:1.25rem; line-height:1.3; color:var(--l-text); }`,
    `    .card p { margin:0 0 1.25rem 0; font-size:0.92rem; line-height:1.55; color:var(--l-text-body); flex:1; }`,
    `    .subtitle-lead { color:var(--l-text-body); margin-top:0.4rem; }`,
    `    .card-footer { display:flex; align-items:center; flex-wrap:wrap; gap:0.45rem; padding-top:0.85rem; border-top:1px solid var(--l-border); margin-top:auto; }`,
    `    .theme-label { font-size:0.75rem; font-weight:600; color:var(--l-text-muted); margin-right:0.1rem; }`,
    `    .theme-pill { display:inline-flex; align-items:center; gap:0.35rem; font-size:0.76rem; font-weight:600; padding:0.2rem 0.6rem; border-radius:999px; border:1px solid transparent; }`,
    `    .theme-pill--ville { background:var(--l-accent-soft); color:var(--l-accent-text); border-color:var(--l-accent-border); }`,
    `    .theme-pill--fluent { background:var(--l-fluent-bg); color:var(--l-fluent-text); border-color:var(--l-fluent-border); }`,
    `    .dot { width:0.45rem; height:0.45rem; border-radius:999px; display:inline-block; }`,
    `    .dot--ville { background:var(--l-accent); }`,
    `    .dot--fluent { background:var(--l-fluent-text); }`,
    `  </style>`,
    `</head>`,
    `<body>`,
    `  <div class="container">`,
    `    <div class="launcher-topbar">`,
    `      <span class="badge">Ville Software · @villesoftware/villeui-demos v1.0.0 (Guadalupe)</span>`,
    `      <button type="button" id="launcher-scheme-toggle" class="scheme-toggle" aria-label="Toggle Light and Dark mode"></button>`,
    `    </div>`,
    `    <h1 style="margin:0;">Ville UI Flagship Web Showcase Applications</h1>`,
    `    <p class="subtitle-lead">Zero-Compiler ES2025 .js + JSDoc: Gear 2 Vite tree-shaken ESM apps alongside a Gear 1 zero-build drop-in HTML showcase.</p>`,
    `    <div class="grid">`,
    ...launcherTargets.map(renderLauncherCard),
    `    </div>`,
    `  </div>`,
    `  <script>`,
    `    (function () {`,
    `      var STORAGE_KEY = "wtx_appearance_mode";`,
    `      var btn = document.getElementById("launcher-scheme-toggle");`,
    `      function readScheme() { try { return localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light"; } catch (_) { return "light"; } }`,
    `      function apply(scheme) {`,
    `        var dark = scheme === "dark";`,
    `        var r = document.documentElement;`,
    `        r.setAttribute("data-mantine-color-scheme", scheme);`,
    `        r.setAttribute("data-theme", scheme);`,
    `        r.classList.toggle("dark", dark);`,
    `        r.classList.toggle("light", !dark);`,
    `        if (btn) btn.textContent = dark ? "Dark" : "Light";`,
    `      }`,
    `      apply(readScheme());`,
    `      if (btn) btn.addEventListener("click", function () { var next = readScheme() === "dark" ? "light" : "dark"; try { localStorage.setItem(STORAGE_KEY, next); } catch (_) {} apply(next); });`,
    `    })();`,
    `  </script>`,
    `</body>`,
    `</html>`,
    ``
  ].join("\n");

  fs.writeFileSync(path.join(DIST_DIR, "index.html"), launcherHtml, "utf8");
  fs.writeFileSync(path.join(DIST_DIR, ".nojekyll"), "", "utf8");

  console.log(
    `✅ [3/4] Built Vite ESM bundles: wtm=${sizeReport.wtm.rawKb} KB (${sizeReport.wtm.gzKb} KB gz), sixman=${sizeReport.sixman.rawKb} KB (${sizeReport.sixman.gzKb} KB gz), widgetbrowser=${sizeReport.widgetbrowser.rawKb} KB (${sizeReport.widgetbrowser.gzKb} KB gz).`
  );
  console.log(
    "✅ [4/4] Emitted dist/zero-build/index.html (Gear 1 showcase) & dist/index.html launcher."
  );

  return {
    totalClasses: allAppJsFiles.length,
    targets: launcherTargets.map((t) => t.slug),
    sizes: sizeReport,
    plotly: plotlyOpt
  };
}

if (require.main === module) {
  buildDemos()
    .then(() => {
      runModernWebGuidanceCheck(ROOT, { label: "@villesoftware/villeui-demos" });
    })
    .catch((err) => {
      console.error("❌ build-demos failed:", err);
      process.exit(1);
    });
}

module.exports = { buildDemos };
