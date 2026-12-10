# Ville UI Flagship Web Demos (`@villesoftware/villeui-demos`)

**Live Demos Launcher:** [https://ville-software.github.io/villeui-demos/](https://ville-software.github.io/villeui-demos/)  
**Live API Viewer:** [https://ville-software.github.io/villeui-apiviewer/](https://ville-software.github.io/villeui-apiviewer/)

Clean, zero-`cssuc`, pure ES2025 `.js` + JSDoc showcase repository for **Ville UI v1.0.0 (`Guadalupe`)**. Both active demos support synced **Light / Dark** color schemes (persisted across the launcher and apps via `localStorage`) and live theme hot-swapping between **Ville (Default)** and **Microsoft Fluent 2**.

1. **[West Texas Mountains Explorer](https://ville-software.github.io/villeui-demos/wtm/index.html)** (`dist/wtm/` — `villeuiapp.Application`):
   - 30-range Trans-Pecos dataset backed by `IndexedDB` and reactive `LocalData`.
   - Responsive desktop/mobile AppShell with slide-over drawer, Auth + 2FA `PinInput`, dual persona switcher (**WTM Enthusiast** / **WTM Admin**), range notes, Plotly.js elevation analytics, and Settings.
2. **[Texas 6-Man Football Stats & Analytics](https://ville-software.github.io/villeui-demos/sixman/index.html)** (`dist/sixman/` — `villeuiapp.ApplicationSixMan`):
   - 5-year relational dataset (`2022–2026`: `games`, `teams`, `rankings`, `team_aliases`).
   - Live DuckDB-WASM SQL query runner & virtual Apache Parquet VFS (`ville.data.DuckDBService`) with compact preset queries + hover tooltips, 1-click `.CSV` and binary `.Parquet` export, interactive Team Profile drill-down `Modal`, and 3 theme-reactive `Plotly.js` charts.
3. **[7-Theme Widget Browser](https://ville-software.github.io/villeui-demos/widgetbrowser/index.html)** (`dist/widgetbrowser/` — `villeuiapp.ApplicationWidgetBrowser`):
   - Live hot-swapping across all 7 themes (`ville`, `fluent`, `carbon`, `mui`, `mantine`, `obsidian`, `shadcn`) and Light / Dark color schemes across 7 widget category tabs.

## Commands

```bash
npm run test:demos
npm run serve
```
