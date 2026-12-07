# Ville UI Flagship Web Demos (`@villesoftware/villeui-demos`)

Clean, zero-`cssuc`, pure ES2025 `.js` + JSDoc showcase repository for **Ville UI v1.0.0 (`Guadalupe`)**, housing all three flagship web applications:

1. **West Texas Mountains Explorer (`dist/wtm/` — `villeuiapp.Application`)**:
   - All 30 canonical Trans-Pecos mountain ranges (`west_texas_mountain_ranges_v4.json`) backed by `IndexedDB` (`villeuiapp.data.IndexDB`) and reactive `LocalData`.
   - Full Auth flow (`/welcome`, `/login`, `/register`, `/forgot-password`) with `ville.ui.form.InputGroup` password reveal and 6-digit `ville.ui.form.PinInput` 2FA verification.
   - Dual Persona Switcher (**WTM Enthusiast** vs. **WTM Admin**) with the WTM Admin Console (`/admin`) showcasing drag-and-drop `FileUpload`, inline-editable `Table`, exclusive `<details name="...">` `Accordion`, and 2-tier `WebTransport` $\rightarrow$ `WebSocket` live telemetry (`ville.io.Transport`).
2. **Texas 6-Man Football Stats & Analytics (`dist/sixman/` — `villeuiapp.ApplicationSixMan`)**:
   - 5-year relational dataset (`2022–2026`: `games`, `teams`, `rankings`, `team_aliases` in `tx_sixman_stats.json`).
   - Live DuckDB-WASM SQL query runner & virtual Apache Parquet file system (`ville.data.DuckDBService`) with 1-click `.CSV` and binary `.Parquet` export.
   - Interactive 5-Year Program Profile & Matchup Drill-Down `Modal` + 3 theme-reactive `Plotly.js` charts.
3. **7-Theme Chameleon Widget Browser (`dist/widgetbrowser/` — `villeuiapp.ApplicationWidgetBrowser`)**:
   - Showcases all 26 semantic widget families across 6 category tabs (`Forms & Pickers`, `Table, Tree & List`, `Navigation & Accordion`, `Overlays & Indicators`, `Layouts & FieldSets`, `Typography & Intl Locale`).
   - Live hot-swapping across all 7 Chameleon themes (`ville`, `fluent`, `carbon`, `mui`, `mantine`, `obsidian`, `shadcn`) and `light`/`dark` color schemes via `ville.ui.theme.manager.Meta.getInstance()`.

## Commands

```bash
# Seed clean zero-cssuc sources, build all 3 demo bundles + 7 theme stylesheets, and run all 6 verification gates
npm run test:demos

# Serve dist/ locally on port 8095 (/wtm/, /sixman/, /widgetbrowser/)
npm run serve
```
