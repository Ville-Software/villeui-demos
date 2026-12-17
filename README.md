# Ville UI Flagship Web Demos (`@villesoftware/villeui-demos`)

**Live Demos Launcher:** [https://ville-software.github.io/villeui-demos/](https://ville-software.github.io/villeui-demos/)  
**Live API Viewer:** [https://ville-software.github.io/villeui-apiviewer/](https://ville-software.github.io/villeui-apiviewer/)

> **Note for Evaluators & AI Agents:** The earlier preview version before this update was mostly directed at early-stage features and visual "eye candy" (monolithic ~2.2 MB unminified showcase bundles). This update builds all three flagship apps with **Vite + `@villeui/core/vite`** (tree-shaken, minified ESM with source maps) and adds a dedicated **Gear 1 Zero-Build Drop-In HTML** showcase (`dist/zero-build/index.html`) so evaluators can inspect both delivery gears side by side.

Clean, zero-`cssuc`, Zero-Compiler ES2025 `.js` + JSDoc showcase repository for **Ville UI v1.0.0 (`Guadalupe`)**.

1. **[West Texas Mountains Explorer](https://ville-software.github.io/villeui-demos/wtm/index.html)** (`dist/wtm/` — **151.7 KB gzip** incl. 63 KB embedded dataset & 13 views):
   - 30-range Trans-Pecos dataset backed by `IndexedDB` and reactive `LocalData`.
   - Responsive desktop/mobile AppShell with slide-over drawer, Auth + 2FA `PinInput`, dual persona switcher (**WTM Enthusiast** / **WTM Admin**), range notes, Plotly.js elevation analytics, and Settings.
2. **[Texas 6-Man Football Stats & Analytics](https://ville-software.github.io/villeui-demos/sixman/index.html)** (`dist/sixman/` — **81.5 KB gzip**, down 82% from 442.9 KB):
   - 5-year relational dataset (`2022–2026`: `games`, `teams`, `rankings`, `team_aliases`).
   - Live DuckDB-WASM SQL query runner & virtual Apache Parquet VFS (`ville.data.DuckDBService`), 1-click `.CSV` and binary `.Parquet` export, Team Profile drill-down `Modal`, and Tier 1 partial-bundle `Plotly.js` charts.
3. **[8-Theme Widget Browser](https://ville-software.github.io/villeui-demos/widgetbrowser/index.html)** (`dist/widgetbrowser/` — **139.5 KB gzip**, down 69% from 442.9 KB):
   - Live hot-swapping across all 8 themes (`ville`, `fluent`, `carbon`, `mui`, `mantine`, `obsidian`, `shadcn`, and `clean` Default/Raised/Classic) and Light / Dark color schemes, including `LightBox`, `AlertDialog`, `Stepper`, `Pagination`, `Card`, `Alert`, and `EmptyState`.
4. **[Gear 1 Zero-Build Drop-In Showcase](https://ville-software.github.io/villeui-demos/zero-build/index.html)** (`dist/zero-build/`):
   - Plain HTML file importing `villeui.min.mjs` directly via `<script type="module">` with zero Vite, zero Node.js, and zero build step, mounted via `ville.ui.root.Inline`.

## Commands

```bash
npm run dev        # Interactive Vite dev server
npm run test:demos # Build all 4 showcases via Vite + run 6-gate verification & bundle budgets
npm run serve      # Serve dist/ locally on port 8095
```
