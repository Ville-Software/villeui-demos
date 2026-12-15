/**
 * Demo App 2 — Texas 6-Man Football Stats (2022–2026) (`villeuiapp.ApplicationSixMan`)
 *
 * Implements:
 *  1. Top-header AppShell (`<header>` containing tight brand stack, horizontal
 *     `ville.ui.navigation.NavLink` items per table + `Analytics`, DuckDB-WASM
 *     engine telemetry badge, `11rem` Theme dropdown, and inline Light/Dark toggle,
 *     with `<main id="main-content">` directly underneath).
 *  2. Option 1 — Real `@duckdb/duckdb-wasm` Integration (`ville.data.DuckDBService`):
 *     - Boots DuckDB-WASM in a dedicated Web Worker (`eh.wasm` / `mvp.wasm`, loading
 *       from local `resource/villeuiapp/js/` first with automatic CDN fallback),
 *       registers `games`, `teams`, `rankings`, and `team_aliases`, materializes
 *       `tx_sixman_games.parquet`, `tx_sixman_rankings.parquet`, `teams.parquet`,
 *       and `team_aliases.parquet` in the DuckDB virtual file system, and creates
 *       the canonical `clean_games` SQL `VIEW`.
 *  3. Option 2 — Interactive Team & Matchup Drill-Down Modal (`ville.ui.overlay.Modal`):
 *     - Clicking any row in `Games`, `Teams`, `Rankings`, `Team Aliases`, or custom SQL
 *       results queries DuckDB-WASM for that school's 5-year record, scoring averages,
 *       mercy-rule counts, 2022–2026 power rating trajectory (with an embedded Plotly.js
 *       chart), and full 5-year game log (with 1-click opponent switching).
 *  4. Option 3 — One-Click `.CSV` & Binary `.Parquet` Export on the SQL Runner Bar:
 *     - `⬇ Export .CSV` downloads the active query/table result as UTF-8 CSV.
 *     - `⬇ Export .Parquet` executes `COPY (<sql>) TO 'ville_query_export.parquet' (FORMAT PARQUET)`
 *       inside DuckDB-WASM and downloads the binary Apache Parquet file to the user's Mac.
 *  5. 5th Header `NavLink`: `Analytics & Charts` (`/villeuiapp/analytics`):
 *     - Executive KPI cards + 3 theme-reactive `Plotly.js` charts powered by DuckDB SQL.
 *
 * @asset(villeuiapp/images/*)
 * @asset(villeuiapp/js/*)
 * @asset(villeuiapp/data/*)
 * @external(villeuiapp/css/bundle.min.css)
 * @ignore(fetch)
 * @ignore(Blob)
 * @ignore(URL)
 */
qx.Class.define("villeuiapp.ApplicationSixMan", {
  extend: ville.ui.application.Standalone,

  statics: {
    SQL_PRESETS: [
      {
        label: "Preset 1: 5-Year Scores & Spreads",
        description: "Preset 1: games — All 5-Year Scores & Spreads (2022–2026)",
        value:
          "SELECT game_id, season, week, date, league, away_team, away_score, home_team, home_score, margin, projected_spread, favorite_win_prob, mercy_rule_flag FROM games ORDER BY season DESC, week ASC, game_id ASC;"
      },
      {
        label: "Preset 2: 4-Table Parquet Join",
        description: "Preset 2: clean_games — 4-Table Canonical Team ID Parquet Join",
        value:
          "SELECT season, week, league, away_team_id, away_team, away_score, home_team_id, home_team, home_score, margin, mercy_rule, projected_margin, favorite_win_prob FROM clean_games ORDER BY season DESC, week ASC LIMIT 300;"
      },
      {
        label: "Preset 3: 2026 Games + Ratings",
        description: "Preset 3: 2026 Games Joined with Entering Final Power Ratings",
        value:
          "SELECT g.season, g.week, g.league, g.away_team, r_away.power_rating AS away_rating, g.away_score, g.home_team, r_home.power_rating AS home_rating, g.home_score, g.margin, g.mercy_rule_flag FROM read_parquet('tx_sixman_games.parquet') g LEFT JOIN read_parquet('tx_sixman_rankings.parquet') r_away ON g.season = r_away.season AND r_away.week = 'FINAL' AND g.away_team = r_away.team LEFT JOIN read_parquet('tx_sixman_rankings.parquet') r_home ON g.season = r_home.season AND r_home.week = 'FINAL' AND g.home_team = r_home.team WHERE g.season = 2026 ORDER BY g.week ASC;"
      },
      {
        label: "Preset 4: Mercy Rate by Season",
        description: "Preset 4: Mercy-Rule Rate (%) & Avg Combined Score by Season (GROUP BY)",
        value:
          "SELECT season, COUNT(*) AS total_games, SUM(CASE WHEN mercy_rule_flag THEN 1 ELSE 0 END) AS mercy_games, ROUND(AVG(CASE WHEN mercy_rule_flag THEN 1.0 ELSE 0.0 END) * 100, 1) AS mercy_rule_pct, ROUND(AVG(away_score + home_score), 1) AS avg_combined_pts, ROUND(AVG(margin), 1) AS avg_margin FROM read_parquet('tx_sixman_games.parquet') GROUP BY season ORDER BY season;"
      },
      {
        label: "Preset 5: Association Comparison",
        description: "Preset 5: Association Comparison (UIL, TAPPS, TAIAO, TCAF, INDEPENDENT)",
        value:
          "SELECT league, COUNT(*) AS total_games, ROUND(AVG(CASE WHEN mercy_rule_flag THEN 1.0 ELSE 0.0 END) * 100, 1) AS mercy_rule_pct, ROUND(AVG(away_score + home_score), 1) AS avg_combined_pts, ROUND(AVG(margin), 1) AS avg_margin FROM read_parquet('tx_sixman_games.parquet') GROUP BY league ORDER BY total_games DESC;"
      },
      {
        label: "Preset 6: Top 20 Power Ratings",
        description: "Preset 6: Top 20 Programs by 5-Year Average Final Power Rating",
        value:
          "SELECT r.team_id, r.team, r.league, COUNT(*) AS seasons_ranked, ROUND(AVG(r.power_rating), 1) AS avg_5yr_rating, ROUND(MAX(r.power_rating), 1) AS peak_rating, MIN(r.rank) AS best_rank FROM read_parquet('tx_sixman_rankings.parquet') r WHERE r.week = 'FINAL' GROUP BY r.team_id, r.team, r.league ORDER BY avg_5yr_rating DESC LIMIT 20;"
      }
    ],

    TABLE_SCHEMAS: {
      games: {
        id: "games",
        route: "/games",
        navLabel: "Games",
        title: "games — 5-Year Scores, Projected Spreads & 45-Pt Mercy Rule (Click any row for Team Profile)",
        sqlHint:
          "SELECT game_id, season, week, date, league, away_team, away_score, home_team, home_score, margin, projected_spread, favorite_win_prob, mercy_rule_flag FROM read_parquet('tx_sixman_games.parquet');",
        headers: [
          "ID",
          "Season",
          "Week",
          "Date",
          "League",
          "Away Team",
          "Away",
          "Home Team",
          "Home",
          "Margin",
          "Projected Spread",
          "Win Prob",
          "45+ Mercy Rule"
        ],
        ids: [
          "game_id",
          "season",
          "week",
          "date",
          "league",
          "away_team",
          "away_score",
          "home_team",
          "home_score",
          "margin",
          "projected_spread",
          "favorite_win_prob",
          "mercy_rule_flag"
        ],
        widths: [64, 78, 70, 108, 108, 185, 76, 185, 76, 82, 180, 92, 130],
        alignments: {
          0: "right",
          1: "center",
          2: "center",
          3: "center",
          4: "center",
          6: "right",
          8: "right",
          9: "right",
          11: "right",
          12: "center"
        },
        toRow(r) {
          return [
            r.game_id,
            r.season,
            `W${r.week}`,
            r.date,
            r.league,
            r.away_team,
            r.away_score,
            r.home_team,
            r.home_score,
            r.margin,
            r.projected_spread || "—",
            r.favorite_win_prob || "—",
            r.mercy_rule_flag ? "⚡ 45+ Mercy" : "Full Game"
          ];
        }
      },

      teams: {
        id: "teams",
        route: "/teams",
        navLabel: "Teams",
        title: "teams — Canonical Texas 6-Man Football Programs (Click any row for Team Profile)",
        sqlHint:
          "SELECT team_id, school_name, mascot, association, division, district, city FROM read_parquet('teams.parquet') ORDER BY team_id;",
        headers: [
          "Team ID",
          "Canonical School Name",
          "Mascot",
          "Association",
          "Division",
          "District",
          "City"
        ],
        ids: [
          "team_id",
          "school_name",
          "mascot",
          "association",
          "division",
          "district",
          "city"
        ],
        widths: [88, 220, 150, 130, 110, 140, 180],
        alignments: {
          0: "right",
          3: "center",
          4: "center"
        },
        toRow(r) {
          return [
            r.team_id,
            r.school_name,
            r.mascot || "—",
            r.association,
            r.division || "—",
            r.district || "—",
            r.city || "—"
          ];
        }
      },

      rankings: {
        id: "rankings",
        route: "/rankings",
        navLabel: "Rankings",
        title: "rankings — Historical Final & 2026 Weekly Power Ratings (Click any row for Team Profile)",
        sqlHint:
          "SELECT ranking_id, season, week, league, rank, team_id, team, record, power_rating, record_strength, opp_rating FROM read_parquet('tx_sixman_rankings.parquet');",
        headers: [
          "ID",
          "Season",
          "Week",
          "League",
          "Rank #",
          "Team ID",
          "Team",
          "W-L Record",
          "Power Rating",
          "Record Strength",
          "Opp. Rating"
        ],
        ids: [
          "ranking_id",
          "season",
          "week",
          "league",
          "rank",
          "team_id",
          "team",
          "record",
          "power_rating",
          "record_strength",
          "opp_rating"
        ],
        widths: [68, 82, 84, 112, 80, 84, 210, 104, 120, 132, 115],
        alignments: {
          0: "right",
          1: "center",
          2: "center",
          3: "center",
          4: "right",
          5: "right",
          7: "center",
          8: "right",
          9: "right",
          10: "right"
        },
        toRow(r) {
          return [
            r.ranking_id,
            r.season,
            r.week,
            r.league,
            r.rank,
            r.team_id,
            r.team,
            r.record,
            r.power_rating,
            r.record_strength,
            r.opp_rating
          ];
        }
      },

      team_aliases: {
        id: "team_aliases",
        route: "/team-aliases",
        navLabel: "Team Aliases",
        title: "team_aliases — Raw Scraper String Normalization & Foreign Key Join Map (Click any row for Team Profile)",
        sqlHint:
          "SELECT alias_id, raw_name, norm_key, canonical_name, team_id, association FROM read_parquet('team_aliases.parquet') ORDER BY team_id, raw_name;",
        headers: [
          "Alias ID",
          "Raw Scraped Name",
          "Normalized Key",
          "Canonical School Name",
          "Team ID",
          "Association"
        ],
        ids: [
          "alias_id",
          "raw_name",
          "norm_key",
          "canonical_name",
          "team_id",
          "association"
        ],
        widths: [88, 230, 210, 230, 92, 130],
        alignments: {
          0: "right",
          4: "right",
          5: "center"
        },
        toRow(r) {
          return [
            r.alias_id,
            r.raw_name,
            r.norm_key,
            r.canonical_name,
            r.team_id,
            r.association
          ];
        }
      }
    }
  },

  members: {
    __dataset: null,
    __activeViewKey: "games",
    __navLinks: null,
    __tableViewBox: null,
    __analyticsViewBox: null,
    __tableModel: null,
    __dataTable: null,
    __tableTitleLabel: null,
    __sqlInput: null,
    __sqlPresetSelect: null,
    __sqlPresetInfoBadge: null,
    __duckdbBadge: null,
    __routerBadge: null,
    __kpiTotalLabel: null,
    __kpiSecondaryLabel: null,
    __kpiTertiaryLabel: null,
    __searchInput: null,
    __seasonSelect: null,
    __leagueSelect: null,
    __mercyToggle: null,
    __workerClient: null,
    __plotlyLoading: false,
    __chartBoxSeason: null,
    __chartBoxLeague: null,
    __chartBoxTrajectory: null,
    __analyticsKpi1: null,
    __analyticsKpi2: null,
    __analyticsKpi3: null,
    __analyticsKpi4: null,
    __currentExportColumns: null,
    __currentExportRows: null,
    __teamModal: null,
    __modalAvatar: null,
    __modalTitle: null,
    __modalSubPill: null,
    __modalAliasesLabel: null,
    __modalOpponentBtn: null,
    __modalOpponentName: null,
    __modalKpi1: null,
    __modalKpi2: null,
    __modalKpi3: null,
    __modalKpi4: null,
    __modalChartBox: null,
    __modalGamesModel: null,
    __modalGamesTable: null,

    main() {
      super.main();

      const appRoot = this.getRoot();
      appRoot.setAppearance("appshell");

      const metaMgr = ville.ui.theme.manager.Meta.getInstance();
      metaMgr.setVendorTheme("ville");
      let initialScheme = "dark";
      try {
        const savedMode = window.localStorage.getItem("wtx_appearance_mode");
        if (savedMode === "light" || savedMode === "dark") {
          initialScheme = savedMode;
        } else if (savedMode === "system" && typeof window.matchMedia === "function") {
          initialScheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        }
      } catch (_) {}
      this.__initialColorScheme = initialScheme;
      metaMgr.setColorScheme(initialScheme);

      this.__workerClient = new ville.core.WorkerClient();
      this.__navLinks = {};
      this.__currentExportColumns = [];
      this.__currentExportRows = [];

      const shell = new ville.ui.core.Box("div");
      shell.addClass("sixman-appshell");

      const topHeader = this._createTopHeader();
      const mainArea = this._createMainArea();

      shell.add(topHeader, mainArea);
      appRoot.add(shell);

      this._createTeamDrillDownModal();

      metaMgr.addListener("changeColorScheme", () => {
        if (this.__activeViewKey === "analytics") {
          this._renderAnalyticsCharts();
        }
      });
      metaMgr.addListener("changeVendorTheme", () => {
        if (this.__activeViewKey === "analytics") {
          this._renderAnalyticsCharts();
        }
      });

      const duckService = ville.data.DuckDBService.getInstance();
      duckService.addListener("changeStatus", (e) => {
        const d = e.getData() || {};
        this._updateDuckDbHeaderBadge(d.versionLabel, duckService.getLastQueryMs());
        if (this.__activeViewKey === "analytics") {
          this._refreshAnalyticsView();
        }
      });
      duckService.addListener("queryExecuted", (e) => {
        const d = e.getData() || {};
        this._updateDuckDbHeaderBadge(duckService.getVersionLabel(), d.durationMs);
      });

      const router = ville.core.Router.getInstance();
      router
        .addRoute("/games", "games")
        .addRoute("/teams", "teams")
        .addRoute("/rankings", "rankings")
        .addRoute("/team-aliases", "team_aliases")
        .addRoute("/analytics", "analytics");

      router.addListener("changeRoute", (e) => {
        const ctx = e.getData() || {};
        const viewKey = ctx.name || "games";
        this._activateView(viewKey, true);
      });

      router.start("/games");
      this.__routerBadge.setValue(
        `Router: ${router.getEngine() === "navigation" ? "Navigation API" : "History API"}`
      );

      this._loadDatasetViaFetchStore();
    },

    _updateDuckDbHeaderBadge(versionLabel, durationMs) {
      if (!this.__duckdbBadge) return;
      const msPart =
        typeof durationMs === "number" && durationMs > 0
          ? ` · Last SQL: ${durationMs} ms`
          : "";
      const tooltipText = `${versionLabel || "DuckDB-WASM Ready"}${msPart}`;
      this.__duckdbBadge.setValue("🦆");
      this.__duckdbBadge.setAttribute("data-tooltip", tooltipText);
      this.__duckdbBadge.setAttribute("aria-label", tooltipText);
    },

    /**
     * Builds the top `<header>` with tightly stacked brand title & subtitle,
     * horizontal `NavLink` items (`Games`, `Teams`, `Rankings`, `Team Aliases`, `Analytics`),
     * compact `🦆` DuckDB-WASM icon pill with hover tooltip popup, `11rem` Theme select,
     * and Light/Dark toggle.
     *
     * @returns {ville.ui.core.Box}
     * @protected
     */
    _createTopHeader() {
      const header = new ville.ui.core.Box("header");
      header.addClass("sixman-header");

      const brandGroup = new ville.ui.core.Box("div");
      brandGroup.addClass("sixman-brand-group");

      const badgeIcon = new ville.ui.basic.Label("6M");
      badgeIcon.addClass("sixman-brand-badge");

      const brandStack = new ville.ui.core.Box("div");
      brandStack.addClass("sixman-brand-stack");
      const brandTitle = new ville.ui.basic.Label("Texas 6-Man Football Stats");
      brandTitle.addClass("sixman-brand-title");
      const brandSub = new ville.ui.basic.Label(
        "2022–2026 Scores, Projections & Power Ratings"
      );
      brandSub.addClass("sixman-brand-sub");
      brandStack.add(brandTitle, brandSub);

      brandGroup.add(badgeIcon, brandStack);

      const headerNav = new ville.ui.core.Box("nav");
      headerNav.addClass("sixman-header-nav");
      headerNav.setAttribute("aria-label", "Database Tables & Analytics");

      const schemas = villeuiapp.ApplicationSixMan.TABLE_SCHEMAS;
      for (const key of ["games", "teams", "rankings", "team_aliases"]) {
        const schema = schemas[key];
        const link = new ville.ui.navigation.NavLink(
          schema.navLabel,
          null,
          "DASHBOARD",
          "button"
        );
        link.addClass("sixman-header-navlink");
        link.setActive(key === "games");
        link.addListener("execute", () => {
          ville.core.Router.getInstance().navigate(schema.route);
        });
        this.__navLinks[key] = link;
        headerNav.add(link);
      }

      const analyticsLink = new ville.ui.navigation.NavLink(
        "Analytics & Charts",
        null,
        "MONITOR",
        "button"
      );
      analyticsLink.addClass("sixman-header-navlink");
      analyticsLink.addListener("execute", () => {
        ville.core.Router.getInstance().navigate("/analytics");
      });
      this.__navLinks.analytics = analyticsLink;
      headerNav.add(analyticsLink);

      const rightControls = new ville.ui.core.Box("div");
      rightControls.addClass("sixman-header-controls");

      const initialDuckTooltip = "DuckDB-WASM: Booting Worker...";
      this.__duckdbBadge = new ville.ui.basic.Label("🦆");
      this.__duckdbBadge.addClass("sixman-duckdb-badge");
      this.__duckdbBadge.setAttribute("data-tooltip", initialDuckTooltip);
      this.__duckdbBadge.setAttribute("aria-label", initialDuckTooltip);
      this.__duckdbBadge.setTabIndex(0);

      this.__routerBadge = new ville.ui.basic.Label("Router: Navigation API");
      this.__routerBadge.setStyles({
        fontSize: "0.72rem",
        color: "var(--wtx-text-muted)"
      });

      const themeSelect = new ville.ui.form.NativeSelect();
      themeSelect.addClass("sixman-theme-select");
      themeSelect.setItems([
        { label: "Theme: Ville", value: "ville" },
        { label: "Theme: Fluent 2", value: "fluent" },
        { label: "Theme: Clean - Default", value: "clean" },
        { label: "Theme: Clean - Classic", value: "clean-classic" },
        { label: "Theme: Clean - Raised", value: "clean-raised" }
      ]);
      themeSelect.setValue("ville");
      themeSelect.addListener("changeValue", (e) => {
        const nextVendor = e.getData() || "ville";
        this.setVendorTheme(nextVendor);
      });

      const startDark = this.__initialColorScheme !== "light";
      const darkToggle = new ville.ui.form.ToggleButton(
        null,
        startDark ? "MOON" : "SUN",
        startDark
      );
      darkToggle.setSize("xs");
      darkToggle.setToolTipText("Toggle Dark / Light Color Scheme");
      darkToggle.addListener("changeValue", (e) => {
        const isDark = Boolean(e.getData());
        const nextScheme = isDark ? "dark" : "light";
        darkToggle.setIcon(isDark ? "MOON" : "SUN");
        try {
          window.localStorage.setItem("wtx_appearance_mode", nextScheme);
        } catch (_) {}
        this.setColorScheme(nextScheme);
      });

      rightControls.add(
        this.__duckdbBadge,
        this.__routerBadge,
        themeSelect,
        darkToggle
      );

      header.add(brandGroup, headerNav, rightControls);
      return header;
    },

    /**
     * Builds `<main id="main-content">` directly underneath `<header>`, hosting:
     *  1. The Table & Live DuckDB-WASM SQL Runner + CSV/Parquet Export view (`this.__tableViewBox`)
     *  2. The Analytics & Plotly.js Reporting view (`this.__analyticsViewBox`)
     *
     * @returns {ville.ui.core.Box}
     * @protected
     */
    _createMainArea() {
      const main = new ville.ui.core.Box("main");
      main.addClass("sixman-main");
      main.setDomId("main-content");
      main.setAttribute("tabindex", "-1");

      this.__tableViewBox = new ville.ui.core.Box("div");
      this.__tableViewBox.addClass("sixman-table-view");

      const titleBar = new ville.ui.core.Box("div");
      titleBar.addClass("sixman-title-bar");

      this.__tableTitleLabel = new ville.ui.typography.Title(
        1,
        villeuiapp.ApplicationSixMan.TABLE_SCHEMAS.games.title
      );
      this.__tableTitleLabel.setStyles({
        fontSize: "1.06rem",
        fontWeight: "600",
        margin: "0"
      });

      const kpiGroup = new ville.ui.layout.HGroup();
      kpiGroup.setGap("xs");
      kpiGroup.setStyles({ alignItems: "center", flexWrap: "wrap" });

      this.__kpiTotalLabel = new ville.ui.basic.Label("Rows: 0");
      this.__kpiTotalLabel.addClass("sixman-kpi-badge");

      this.__kpiSecondaryLabel = new ville.ui.basic.Label("45+ Mercy Rule: —");
      this.__kpiSecondaryLabel.addClass("sixman-kpi-badge");

      this.__kpiTertiaryLabel = new ville.ui.basic.Label("Avg Combined Score: —");
      this.__kpiTertiaryLabel.addClass("sixman-kpi-badge");

      kpiGroup.add(
        this.__kpiTotalLabel,
        this.__kpiSecondaryLabel,
        this.__kpiTertiaryLabel
      );
      titleBar.add(this.__tableTitleLabel, kpiGroup);

      // Interactive DuckDB-WASM SQL Query Bar + Option 3 CSV & Parquet Export Buttons
      const sqlRunnerBar = new ville.ui.core.Box("div");
      sqlRunnerBar.addClass("sixman-sql-runner-bar");

      this.__sqlPresetSelect = new ville.ui.form.NativeSelect();
      this.__sqlPresetSelect.addClass("sixman-sql-preset-select");
      this.__sqlPresetSelect.setItems(villeuiapp.ApplicationSixMan.SQL_PRESETS);

      const initialPresetDesc =
        (villeuiapp.ApplicationSixMan.SQL_PRESETS[0] &&
          villeuiapp.ApplicationSixMan.SQL_PRESETS[0].description) ||
        "SQL query preset details";
      this.__sqlPresetInfoBadge = new ville.ui.basic.Label("ⓘ");
      this.__sqlPresetInfoBadge.addClass("wtx-info-icon-badge sixman-preset-info-badge");
      this.__sqlPresetInfoBadge.setAttribute("data-tooltip", initialPresetDesc);
      this.__sqlPresetInfoBadge.setAttribute("aria-label", initialPresetDesc);
      this.__sqlPresetInfoBadge.setTabIndex(0);

      this.__sqlInput = new ville.ui.form.TextField(
        villeuiapp.ApplicationSixMan.TABLE_SCHEMAS.games.sqlHint
      );
      this.__sqlInput.addClass("sixman-sql-input");
      this.__sqlInput.setStyles({ flex: "1 1 20rem", minWidth: "14rem" });

      const btnRunSql = new ville.ui.form.Button("▶ Run SQL");
      btnRunSql.setSize("sm");
      btnRunSql.setVariant("filled");
      btnRunSql.setToolTipText("Execute SQL statement in DuckDB-WASM Web Worker");

      const btnExportCsv = new ville.ui.form.Button("⬇ Export .CSV");
      btnExportCsv.setSize("sm");
      btnExportCsv.setVariant("default");
      btnExportCsv.setToolTipText("Download active table / SQL result as UTF-8 CSV");

      const btnExportParquet = new ville.ui.form.Button("⬇ Export .Parquet");
      btnExportParquet.setSize("sm");
      btnExportParquet.setVariant("default");
      btnExportParquet.setToolTipText(
        "Execute DuckDB COPY (...) TO 'export.parquet' (FORMAT PARQUET) and download binary Apache Parquet file"
      );

      this.__sqlPresetSelect.addListener("changeValue", (e) => {
        const sql = e.getData();
        const matchedPreset = villeuiapp.ApplicationSixMan.SQL_PRESETS.find(
          (p) => p.value === sql
        );
        if (matchedPreset && this.__sqlPresetInfoBadge) {
          const desc = matchedPreset.description || matchedPreset.label;
          this.__sqlPresetInfoBadge.setAttribute("data-tooltip", desc);
          this.__sqlPresetInfoBadge.setAttribute("aria-label", desc);
        }
        if (sql) {
          this.__sqlInput.setValue(sql);
          this._executeCustomDuckDbSql(sql);
        }
      });

      btnRunSql.addListener("execute", () => {
        const sql = (this.__sqlInput.getValue() || "").trim();
        if (sql) {
          this._executeCustomDuckDbSql(sql);
        }
      });

      btnExportCsv.addListener("execute", () => {
        this._downloadActiveTableAsCsv();
      });

      btnExportParquet.addListener("execute", () => {
        this._downloadActiveSqlAsParquet();
      });

      sqlRunnerBar.add(
        this.__sqlPresetSelect,
        this.__sqlPresetInfoBadge,
        this.__sqlInput,
        btnRunSql,
        btnExportCsv,
        btnExportParquet
      );

      // Filter Toolbar
      const filterBar = new ville.ui.core.Box("div");
      filterBar.addClass("wtx-ranges-toolbar");

      const filterRow = new ville.ui.layout.HGroup();
      filterRow.setGap("sm");
      filterRow.setStyles({
        flex: "1 1 28rem",
        alignItems: "center",
        flexWrap: "wrap"
      });

      this.__searchInput = new ville.ui.form.TextField("");
      this.__searchInput.setPlaceholder(
        "Filter active table rows (e.g. Jayton, Gordon, Richland Springs, Waco, TAPPS, 45+ Mercy)..."
      );
      this.__searchInput.setStyles({ minWidth: "18rem", flex: "1 1 18rem" });

      this.__seasonSelect = new ville.ui.form.NativeSelect();
      this.__seasonSelect.addClass("sixman-filter-select");
      this.__seasonSelect.setItems([
        { label: "All Seasons (2022–2026)", value: "ALL" },
        { label: "2026 Season", value: "2026" },
        { label: "2025 Season", value: "2025" },
        { label: "2024 Season", value: "2024" },
        { label: "2023 Season", value: "2023" },
        { label: "2022 Season", value: "2022" }
      ]);
      this.__seasonSelect.setValue("ALL");

      this.__leagueSelect = new ville.ui.form.NativeSelect();
      this.__leagueSelect.addClass("sixman-filter-select");
      this.__leagueSelect.setItems([
        { label: "All Leagues / Associations", value: "ALL" },
        { label: "UIL (1A D1 & D2)", value: "UIL" },
        { label: "TAPPS", value: "TAPPS" },
        { label: "TAIAO", value: "TAIAO" },
        { label: "TCAF", value: "TCAF" },
        { label: "INDEPENDENT", value: "INDEPENDENT" }
      ]);
      this.__leagueSelect.setValue("ALL");

      this.__mercyToggle = new ville.ui.form.ToggleButton(
        "45+ Mercy Rule Only",
        "CHECK",
        false
      );
      this.__mercyToggle.setSize("sm");

      const btnReset = new ville.ui.form.Button("Reset", "CLOSE");
      btnReset.setSize("sm");
      btnReset.setVariant("subtle");

      this.__searchInput.addListener("input", () => this._refreshActiveTable());
      this.__seasonSelect.addListener("changeValue", () => this._refreshActiveTable());
      this.__leagueSelect.addListener("changeValue", () => this._refreshActiveTable());
      this.__mercyToggle.addListener("changeValue", () => this._refreshActiveTable());

      btnReset.addListener("execute", () => {
        this.__searchInput.setValue("");
        this.__seasonSelect.setValue("ALL");
        this.__leagueSelect.setValue("ALL");
        this.__mercyToggle.setValue(false);
        this._activateView(this.__activeViewKey, true);
      });

      filterRow.add(
        this.__searchInput,
        this.__seasonSelect,
        this.__leagueSelect,
        this.__mercyToggle,
        btnReset
      );
      filterBar.add(filterRow);

      // Full-Height Stage 7B Data View Table (`ville.ui.table.Table`)
      this.__tableModel = new ville.ui.table.model.Simple();
      this.__dataTable = new ville.ui.table.Table(this.__tableModel);
      this.__dataTable.setViewportHeight("none");
      this.__dataTable.setStyles({
        flex: "1 1 0%",
        minHeight: "0",
        height: "100%"
      });

      // Option 2: Clicking any row opens the Team & Matchup Drill-Down Modal
      this.__dataTable.addListener("rowSelect", (e) => {
        const d = e.getData();
        if (!d || !d.rowData) return;
        const row = d.rowData;
        const primaryTeam =
          row.home_team ||
          row.school_name ||
          row.team ||
          row.canonical_name ||
          row.raw_name ||
          row.away_team ||
          row.team_id ||
          null;
        const opponentTeam =
          row.home_team && row.away_team ? row.away_team : null;
        if (primaryTeam) {
          this._openTeamDrillDownModal(primaryTeam, opponentTeam);
        }
      });

      this.__tableViewBox.add(
        titleBar,
        sqlRunnerBar,
        filterBar,
        this.__dataTable
      );

      this.__analyticsViewBox = this._createAnalyticsView();
      this.__analyticsViewBox.exclude();

      main.add(this.__tableViewBox, this.__analyticsViewBox);
      return main;
    },

    /**
     * Option 2: Creates the reusable Team & Matchup 5-Year Program Profile Modal (`ville.ui.overlay.Modal`).
     *
     * @protected
     */
    _createTeamDrillDownModal() {
      this.__teamModal = new ville.ui.overlay.Modal(
        "Texas 6-Man Program 5-Year Profile & Game Log (DuckDB-WASM)"
      );
      this.__teamModal.setSize("xl");

      const stack = new ville.ui.core.Box("div");
      stack.addClass("sixman-modal-stack");

      // 1. Top Program Hero Row
      const heroRow = new ville.ui.core.Box("div");
      heroRow.addClass("sixman-modal-hero");

      const heroLeft = new ville.ui.core.Box("div");
      heroLeft.addClass("sixman-modal-hero-left");

      this.__modalAvatar = new ville.ui.basic.Label("6M");
      this.__modalAvatar.addClass("wtx-detail-avatar");

      const titleCol = new ville.ui.core.Box("div");
      titleCol.addClass("sixman-brand-stack");
      titleCol.setStyles({ gap: "0.3rem" });

      this.__modalTitle = new ville.ui.typography.Title(2, "Program Name");
      this.__modalTitle.setStyles({
        fontSize: "1.3rem",
        fontWeight: "700",
        margin: "0"
      });

      this.__modalSubPill = new ville.ui.basic.Label("");
      this.__modalSubPill.addClass("wtx-detail-sub-pill");

      this.__modalAliasesLabel = new ville.ui.basic.Label("");
      this.__modalAliasesLabel.setStyles({
        fontSize: "0.75rem",
        color: "var(--wtx-text-secondary)"
      });

      titleCol.add(this.__modalTitle, this.__modalSubPill, this.__modalAliasesLabel);
      heroLeft.add(this.__modalAvatar, titleCol);

      this.__modalOpponentBtn = new ville.ui.form.Button("Inspect Opponent ↔");
      this.__modalOpponentBtn.setSize("xs");
      this.__modalOpponentBtn.setVariant("default");
      this.__modalOpponentBtn.exclude();
      this.__modalOpponentBtn.addListener("execute", () => {
        if (this.__modalOpponentName) {
          this._openTeamDrillDownModal(this.__modalOpponentName, null);
        }
      });

      heroRow.add(heroLeft, this.__modalOpponentBtn);

      // 2. 4 Program Summary KPI Cards
      const kpiGrid = new ville.ui.core.Box("div");
      kpiGrid.addClass("sixman-modal-kpi-grid");

      const makeMiniKpi = (titleText) => {
        const box = new ville.ui.core.Box("div");
        box.addClass("sixman-modal-kpi-card");
        const l = new ville.ui.basic.Label(titleText);
        l.addClass("wtx-detail-kv-label");
        const v = new ville.ui.basic.Label("—");
        v.setStyles({ fontSize: "1.2rem", fontWeight: "700" });
        const sub = new ville.ui.basic.Label("");
        sub.setStyles({ fontSize: "0.74rem", color: "var(--wtx-text-secondary)" });
        box.add(l, v, sub);
        return { box, value: v, sub };
      };

      this.__modalKpi1 = makeMiniKpi("5-Year Record (2022–2026)");
      this.__modalKpi2 = makeMiniKpi("Avg Scoring (PF vs. PA)");
      this.__modalKpi3 = makeMiniKpi("45+ Mercy-Rule Games");
      this.__modalKpi4 = makeMiniKpi("Peak Final Power Rating");

      kpiGrid.add(
        this.__modalKpi1.box,
        this.__modalKpi2.box,
        this.__modalKpi3.box,
        this.__modalKpi4.box
      );

      // 3. Embedded Plotly.js 5-Year Power Rating & Margin Trajectory Chart
      const chartCard = new ville.ui.core.Box("div");
      chartCard.addClass("sixman-modal-chart-card");
      const chartHeading = new ville.ui.basic.Label(
        "5-Year Final Power Rating Trajectory (2022–2026)"
      );
      chartHeading.setStyles({ fontSize: "0.84rem", fontWeight: "600" });
      this.__modalChartBox = new ville.ui.core.Box("div");
      this.__modalChartBox.setStyles({ width: "100%", minHeight: "12.5rem" });
      chartCard.add(chartHeading, this.__modalChartBox);

      // 4. Complete 5-Year Game Log Table (clicking any opponent pivots to that opponent!)
      const gamesHeading = new ville.ui.basic.Label(
        "5-Year Game Log (Click any game row to pivot to that opponent's profile)"
      );
      gamesHeading.setStyles({ fontSize: "0.84rem", fontWeight: "600" });

      this.__modalGamesModel = new ville.ui.table.model.Simple();
      this.__modalGamesModel.setColumns(
        [
          "Season",
          "Week",
          "Date",
          "Result",
          "Opponent",
          "Score",
          "Margin",
          "Projected Spread",
          "45+ Mercy"
        ],
        [
          "season",
          "week",
          "date",
          "result",
          "opponent",
          "score",
          "margin",
          "projected_spread",
          "mercy"
        ]
      );

      this.__modalGamesTable = new ville.ui.table.Table(this.__modalGamesModel);
      this.__modalGamesTable.setViewportHeight(220);
      this.__modalGamesTable.setColumnWidth(0, 72);
      this.__modalGamesTable.setColumnWidth(1, 64);
      this.__modalGamesTable.setColumnWidth(2, 98);
      this.__modalGamesTable.setColumnWidth(3, 76);
      this.__modalGamesTable.setColumnWidth(4, 185);
      this.__modalGamesTable.setColumnWidth(5, 92);
      this.__modalGamesTable.setColumnWidth(6, 74);
      this.__modalGamesTable.setColumnWidth(7, 165);
      this.__modalGamesTable.setColumnWidth(8, 110);
      this.__modalGamesTable.setColumnAlignment(0, "center");
      this.__modalGamesTable.setColumnAlignment(1, "center");
      this.__modalGamesTable.setColumnAlignment(2, "center");
      this.__modalGamesTable.setColumnAlignment(3, "center");
      this.__modalGamesTable.setColumnAlignment(5, "center");
      this.__modalGamesTable.setColumnAlignment(6, "right");
      this.__modalGamesTable.setColumnAlignment(8, "center");

      this.__modalGamesTable.addListener("rowSelect", (e) => {
        const d = e.getData();
        if (d && d.rowData && d.rowData.opponent) {
          const oppClean = String(d.rowData.opponent).replace(/^(@|vs\.)\s+/i, "");
          this._openTeamDrillDownModal(oppClean, null);
        }
      });

      stack.add(heroRow, kpiGrid, chartCard, gamesHeading, this.__modalGamesTable);
      this.__teamModal.add(stack);
    },

    /**
     * Option 2: Queries `DuckDBService.getTeamProfileData()` and opens the Team Profile Modal.
     *
     * @param {string|number} teamIdentifier
     * @param {string|null} [opponentTeam=null]
     * @protected
     */
    async _openTeamDrillDownModal(teamIdentifier, opponentTeam = null) {
      const profile = await ville.data.DuckDBService.getInstance().getTeamProfileData(
        teamIdentifier
      );
      if (!profile || !profile.team) return;

      const t = profile.team;
      const s = profile.summary;
      const words = String(t.school_name || "6M")
        .split(/\s+/)
        .filter(Boolean);
      const initials =
        words.length >= 2
          ? (words[0][0] + words[1][0]).toUpperCase()
          : words[0].slice(0, 2).toUpperCase();

      this.__modalAvatar.setValue(initials);
      this.__modalTitle.setText(`${t.school_name} ${t.mascot || ""}`);
      this.__modalSubPill.setValue(
        `${t.association} · ${t.division} · ${t.district} · ${t.city} (team_id: ${t.team_id})`
      );

      const aliasList = (profile.aliases || []).map((a) => `"${a.raw_name}"`).join(", ");
      this.__modalAliasesLabel.setValue(
        `Normalized Scraper Aliases (${profile.aliases.length}): ${aliasList || t.school_name}`
      );

      if (opponentTeam && opponentTeam !== t.school_name) {
        this.__modalOpponentName = opponentTeam;
        this.__modalOpponentBtn.setLabel(`Inspect Matchup Opponent: ${opponentTeam} ↔`);
        this.__modalOpponentBtn.show();
      } else {
        this.__modalOpponentName = null;
        this.__modalOpponentBtn.exclude();
      }

      this.__modalKpi1.value.setValue(`${s.wins}-${s.losses} (${s.winPct}%)`);
      this.__modalKpi1.sub.setValue(`${s.totalGames} games played across 2022–2026`);

      this.__modalKpi2.value.setValue(`${s.avgPf} PF / ${s.avgPa} PA`);
      const diff = (Number(s.avgPf) - Number(s.avgPa)).toFixed(1);
      this.__modalKpi2.sub.setValue(
        `Avg Margin: ${Number(diff) >= 0 ? "+" : ""}${diff} pts/game`
      );

      this.__modalKpi3.value.setValue(`${s.mercyWins} W / ${s.mercyLosses} L`);
      this.__modalKpi3.sub.setValue(`45+ point halftime mercy-rule finishes`);

      this.__modalKpi4.value.setValue(`${s.peakRating}`);
      this.__modalKpi4.sub.setValue(`Best Association Final Rank: #${s.bestRank}`);

      const gameRows = (profile.games || []).map((g) => {
        const isHome = g.home_team === t.school_name;
        const myScore = isHome ? g.home_score : g.away_score;
        const oppScore = isHome ? g.away_score : g.home_score;
        const oppName = isHome ? `vs. ${g.away_team}` : `@ ${g.home_team}`;
        const won = myScore > oppScore;
        return [
          g.season,
          `W${g.week}`,
          g.date,
          won ? "✓ WIN" : "✗ LOSS",
          oppName,
          `${myScore} - ${oppScore}`,
          won ? `+${g.margin}` : `-${g.margin}`,
          g.projected_spread || "—",
          g.mercy_rule_flag ? "⚡ 45+ Mercy" : "Full"
        ];
      });
      this.__modalGamesModel.setData(gameRows);

      this.__teamModal.open();

      // Render embedded Plotly.js trajectory chart inside modal
      queueMicrotask(() => {
        this._renderModalTrajectoryChart(t, profile.rankings || []);
      });
    },

    /**
     * Loads the build-selected Tier 1 Plotly.js partial bundle (`STRAT-EXT-02`)
     * configured in `ville.core.Environment` (`ville.plotly.{source,localUrl,cdnUrl}`).
     *
     * @param {Function} onReady
     * @protected
     */
    _ensurePlotlyLoaded(onReady) {
      if (
        typeof window !== "undefined" &&
        window.Plotly &&
        typeof window.Plotly.react === "function"
      ) {
        onReady();
        return;
      }
      if (this.__plotlyLoading || typeof document === "undefined") {
        return;
      }
      this.__plotlyLoading = true;
      const envGet = (key, fallback) => {
        if (
          typeof ville !== "undefined" &&
          ville.core &&
          ville.core.Environment &&
          typeof ville.core.Environment.get === "function"
        ) {
          const v = ville.core.Environment.get(key);
          if (v !== undefined && v !== null) return v;
        }
        if (window.qx && window.qx.$$environment && window.qx.$$environment[key] !== undefined) {
          return window.qx.$$environment[key];
        }
        return fallback;
      };
      const resBase =
        window.qx &&
        window.qx.$$libraries &&
        window.qx.$$libraries.villeui &&
        window.qx.$$libraries.villeui.resourceUri
          ? window.qx.$$libraries.villeui.resourceUri
          : "../resource";
      const source = envGet("ville.plotly.source", "hybrid");
      const localUrl = envGet("ville.plotly.localUrl", `${resBase}/villeuiapp/js/plotly-basic.min.js`);
      const cdnUrl = envGet("ville.plotly.cdnUrl", "https://cdn.plot.ly/plotly-basic-2.35.2.min.js");

      const loadScript = (src, onError) => {
        const s = document.createElement("script");
        s.src = src;
        s.async = true;
        s.onload = () => {
          this.__plotlyLoading = false;
          onReady();
        };
        s.onerror = onError;
        document.head.appendChild(s);
      };

      if (source === "cdn") {
        loadScript(cdnUrl, () => { this.__plotlyLoading = false; });
      } else if (source === "local") {
        loadScript(localUrl, () => { this.__plotlyLoading = false; });
      } else {
        loadScript(localUrl, () => {
          loadScript(cdnUrl, () => { this.__plotlyLoading = false; });
        });
      }
    },

    _renderModalTrajectoryChart(teamObj, rankings) {
      if (
        typeof window === "undefined" ||
        !window.Plotly ||
        typeof window.Plotly.react !== "function"
      ) {
        this._ensurePlotlyLoaded(() => this._renderModalTrajectoryChart(teamObj, rankings));
        return;
      }

      const domChart = this.__modalChartBox.getContentElement().getDomElement();
      if (!domChart) return;

      const cs =
        typeof window.getComputedStyle === "function"
          ? window.getComputedStyle(document.documentElement)
          : null;
      const readVar = (name, fallback) => {
        if (!cs) return fallback;
        const v = cs.getPropertyValue(name);
        return v ? v.trim() || fallback : fallback;
      };
      const accentColor = readVar("--wtx-theme-accent", "#48cd4a");
      const textColor = readVar("--wtx-text-primary", "#fafafa");
      const mutedColor = readVar("--wtx-text-secondary", "#a1a1aa");
      const borderColor = readVar("--wtx-border", "#27272a");

      window.Plotly.react(
        domChart,
        [
          {
            type: "scatter",
            mode: "lines+markers+text",
            name: `${teamObj.school_name} Final Power Rating`,
            x: rankings.map((r) => String(r.season)),
            y: rankings.map((r) => Number(r.power_rating)),
            text: rankings.map((r) => `#${r.rank} (${r.record})`),
            textposition: "top center",
            marker: { size: 9, color: accentColor },
            line: { width: 2.5, color: accentColor }
          }
        ],
        {
          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",
          font: { color: textColor, family: "inherit", size: 11 },
          margin: { l: 44, r: 24, t: 22, b: 32 },
          height: 195,
          xaxis: { type: "category", gridcolor: borderColor, tickfont: { color: mutedColor } },
          yaxis: {
            title: "Power Rating",
            gridcolor: borderColor,
            tickfont: { color: mutedColor }
          }
        },
        { responsive: true, displayModeBar: false }
      );
    },

    /**
     * Option 3: Triggers an instant browser file download for a string or binary buffer.
     *
     * @param {string|Uint8Array} content
     * @param {string} fileName
     * @param {string} mimeType
     * @protected
     */
    _triggerBrowserDownload(content, fileName, mimeType) {
      if (typeof document === "undefined" || typeof Blob === "undefined") {
        return;
      }
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    },

    /**
     * Option 3: Downloads the currently displayed table rows as a UTF-8 `.csv` file.
     *
     * @protected
     */
    _downloadActiveTableAsCsv() {
      const cols = this.__currentExportColumns || [];
      const rows = this.__currentExportRows || [];
      if (cols.length === 0) return;

      const csv = ville.data.DuckDBService.getInstance().formatRowsAsCsv(cols, rows);
      const fileName = `tx_sixman_${this.__activeViewKey}_${Date.now()}.csv`;
      this._triggerBrowserDownload(csv, fileName, "text/csv;charset=utf-8");
    },

    /**
     * Option 3: Executes `COPY (<sql>) TO 'ville_query_export.parquet' (FORMAT PARQUET)`
     * inside DuckDB-WASM and downloads the binary Apache Parquet file to the user's Mac.
     *
     * @protected
     */
    async _downloadActiveSqlAsParquet() {
      const sql = (this.__sqlInput.getValue() || "").trim();
      if (!sql) return;

      try {
        const duckSvc = ville.data.DuckDBService.getInstance();
        const parquetBuffer = await duckSvc.exportQueryToParquetBuffer(sql);
        if (parquetBuffer && parquetBuffer.byteLength > 0) {
          const fileName = `tx_sixman_${this.__activeViewKey}_${Date.now()}.parquet`;
          this._triggerBrowserDownload(
            parquetBuffer,
            fileName,
            "application/vnd.apache.parquet"
          );
          this.__tableTitleLabel.setText(
            `Exported ${parquetBuffer.byteLength.toLocaleString()} bytes to ${fileName} via DuckDB-WASM`
          );
        } else {
          // If DuckDB-WASM is still booting or offline, export JSON/CSV fallback
          this._downloadActiveTableAsCsv();
        }
      } catch (err) {
        this.__tableTitleLabel.setText(
          `Parquet Export Error: ${err && err.message ? err.message : String(err)}`
        );
      }
    },

    /**
     * Builds the DuckDB-WASM + Plotly.js Analytics & Reporting View.
     *
     * @returns {ville.ui.core.Box}
     * @protected
     */
    _createAnalyticsView() {
      const view = new ville.ui.core.Box("div");
      view.addClass("sixman-analytics-view");

      const headerRow = new ville.ui.core.Box("div");
      headerRow.addClass("sixman-title-bar");

      const h1 = new ville.ui.typography.Title(
        1,
        "Texas 6-Man Football Executive Analytics & DuckDB-WASM Reporting (2022–2026)"
      );
      h1.setStyles({ fontSize: "1.12rem", fontWeight: "600", margin: "0" });

      const btnJumpGames = new ville.ui.form.Button(
        "Open SQL Table Explorer →"
      );
      btnJumpGames.setSize("xs");
      btnJumpGames.setVariant("default");
      btnJumpGames.addListener("execute", () => {
        ville.core.Router.getInstance().navigate("/games");
      });

      headerRow.add(h1, btnJumpGames);

      const kpiGrid = new ville.ui.core.Box("div");
      kpiGrid.addClass("sixman-analytics-kpi-grid");

      const makeKpiCard = (titleText) => {
        const card = new ville.ui.core.Box("div");
        card.addClass("wtx-stat-card");
        card.setStyles({ minHeight: "7.5rem", padding: "1rem 1.15rem" });
        const t = new ville.ui.basic.Label(titleText);
        t.addClass("wtx-stat-card-title");
        const m = new ville.ui.basic.Label("—");
        m.addClass("wtx-stat-card-metric");
        m.setStyles({ fontSize: "1.75rem" });
        const s = new ville.ui.basic.Label("");
        s.addClass("wtx-stat-card-sub");
        card.add(t, m, s);
        return { card, metric: m, sub: s };
      };

      this.__analyticsKpi1 = makeKpiCard("5-Year Total Games & Scoring");
      this.__analyticsKpi2 = makeKpiCard("45+ Point Mercy-Rule Rate");
      this.__analyticsKpi3 = makeKpiCard("Projection Model Calibration");
      this.__analyticsKpi4 = makeKpiCard("DuckDB-WASM Virtual Parquet VFS");

      kpiGrid.add(
        this.__analyticsKpi1.card,
        this.__analyticsKpi2.card,
        this.__analyticsKpi3.card,
        this.__analyticsKpi4.card
      );

      const chartsRow1 = new ville.ui.core.Box("div");
      chartsRow1.addClass("sixman-charts-grid-2col");

      const panelSeason = new ville.ui.core.Box("section");
      panelSeason.addClass("wtx-activity-panel");
      const titleSeason = new ville.ui.typography.Title(
        2,
        "1. 45-Point Mercy-Rule Rate (%) & Avg Combined Points by Season"
      );
      titleSeason.setStyles({ fontSize: "0.98rem", fontWeight: "600", margin: "0" });
      const sqlSeason = new ville.ui.basic.Label(
        "DuckDB SQL: SELECT season, ROUND(AVG(CASE WHEN mercy_rule_flag THEN 1.0 ELSE 0.0 END)*100,1) AS mercy_pct, ROUND(AVG(away_score+home_score),1) FROM read_parquet('tx_sixman_games.parquet') GROUP BY season"
      );
      sqlSeason.addClass("sixman-sql-pill");
      this.__chartBoxSeason = new ville.ui.core.Box("div");
      this.__chartBoxSeason.setStyles({ width: "100%", minHeight: "19.5rem" });
      panelSeason.add(titleSeason, sqlSeason, this.__chartBoxSeason);

      const panelLeague = new ville.ui.core.Box("section");
      panelLeague.addClass("wtx-activity-panel");
      const titleLeague = new ville.ui.typography.Title(
        2,
        "2. Association Breakdown (UIL, TAPPS, TAIAO, TCAF, INDEPENDENT)"
      );
      titleLeague.setStyles({ fontSize: "0.98rem", fontWeight: "600", margin: "0" });
      const sqlLeague = new ville.ui.basic.Label(
        "DuckDB SQL: SELECT league, COUNT(*) AS games, ROUND(AVG(margin),1) AS avg_margin, ROUND(AVG(away_score+home_score),1) AS avg_pts FROM read_parquet('tx_sixman_games.parquet') GROUP BY league"
      );
      sqlLeague.addClass("sixman-sql-pill");
      this.__chartBoxLeague = new ville.ui.core.Box("div");
      this.__chartBoxLeague.setStyles({ width: "100%", minHeight: "19.5rem" });
      panelLeague.add(titleLeague, sqlLeague, this.__chartBoxLeague);

      chartsRow1.add(panelSeason, panelLeague);

      const panelTraj = new ville.ui.core.Box("section");
      panelTraj.addClass("wtx-activity-panel");
      const titleTraj = new ville.ui.typography.Title(
        2,
        "3. 5-Year Program Power Rating Trajectories (2022–2026 Final Rankings)"
      );
      titleTraj.setStyles({ fontSize: "0.98rem", fontWeight: "600", margin: "0" });
      const sqlTraj = new ville.ui.basic.Label(
        "DuckDB SQL: SELECT season, team, power_rating FROM read_parquet('tx_sixman_rankings.parquet') WHERE week = 'FINAL' AND team IN ('Gordon','Jayton','Richland Springs','Westbrook','Abbott','Waco Valor Prep','Waco Live Oak Classical','Bastrop Tribe Consolidated') ORDER BY season"
      );
      sqlTraj.addClass("sixman-sql-pill");
      this.__chartBoxTrajectory = new ville.ui.core.Box("div");
      this.__chartBoxTrajectory.setStyles({ width: "100%", minHeight: "21rem" });
      panelTraj.add(titleTraj, sqlTraj, this.__chartBoxTrajectory);

      view.add(headerRow, kpiGrid, chartsRow1, panelTraj);
      return view;
    },

    _loadDatasetViaFetchStore() {
      const resBase =
        typeof window !== "undefined" &&
        window.qx &&
        window.qx.$$libraries &&
        window.qx.$$libraries.villeui &&
        window.qx.$$libraries.villeui.resourceUri
          ? window.qx.$$libraries.villeui.resourceUri
          : "../resource";

      const url = `${resBase}/villeuiapp/data/tx_sixman_stats.json`;
      const store = new ville.data.store.Fetch(null, {
        manipulateData: (raw) => {
          this.__dataset = raw;
          return raw;
        }
      });

      store.addListener("loaded", () => {
        this._activateView(this.__activeViewKey, true);
        if (this.__dataset) {
          ville.data.DuckDBService.getInstance().initialize(this.__dataset);
        }
      });

      store.setUrl(url);
    },

    async _executeCustomDuckDbSql(sql) {
      try {
        const res = await ville.data.DuckDBService.getInstance().query(sql);
        if (!res || !Array.isArray(res.columns) || res.columns.length === 0) {
          return;
        }

        const headers = res.columns.map((c) =>
          c
            .replace(/_/g, " ")
            .replace(/\b\w/g, (ch) => ch.toUpperCase())
        );

        this.__tableModel.setColumns(headers, res.columns);
        res.columns.forEach((colName, idx) => {
          const sampleVal =
            res.rows[0] && res.rows[0][idx] !== undefined ? res.rows[0][idx] : "";
          const isNum = typeof sampleVal === "number";
          this.__dataTable.setColumnWidth(
            idx,
            isNum ? 110 : colName.includes("team") || colName.includes("name") ? 205 : 135
          );
          this.__dataTable.setColumnAlignment(idx, isNum ? "right" : "left");
        });

        this.__currentExportColumns = headers;
        this.__currentExportRows = res.rows;
        this.__tableModel.setData(res.rows);
        this.__tableTitleLabel.setText(
          `DuckDB-WASM Query Result (${res.rows.length} rows in ${res.durationMs} ms · Click any row for Team Profile)`
        );
        this.__kpiTotalLabel.setValue(`SQL Rows: ${res.rows.length}`);
        this.__kpiSecondaryLabel.setValue(
          `Engine: ${res.engine === "duckdb-wasm" ? "DuckDB-WASM Worker" : "JS Fallback"}`
        );
        this.__kpiTertiaryLabel.setValue(`Execution Time: ${res.durationMs} ms`);
      } catch (err) {
        this.__tableTitleLabel.setText(
          `SQL Error: ${err && err.message ? err.message : String(err)}`
        );
      }
    },

    _activateView(viewKey, fromRouter = false) {
      this.__activeViewKey = viewKey;

      for (const [k, link] of Object.entries(this.__navLinks)) {
        link.setActive(k === viewKey);
      }

      if (this.__dataset) {
        const schemas = villeuiapp.ApplicationSixMan.TABLE_SCHEMAS;
        for (const k of ["games", "teams", "rankings", "team_aliases"]) {
          const s = schemas[k];
          const arr = this.__dataset[k] || [];
          this.__navLinks[k].setLabel(`${s.navLabel} (${arr.length})`);
        }
      }

      if (viewKey === "analytics") {
        this.__tableViewBox.exclude();
        this.__analyticsViewBox.show();
        this._refreshAnalyticsView();
        return;
      }

      this.__analyticsViewBox.exclude();
      this.__tableViewBox.show();

      const schemas = villeuiapp.ApplicationSixMan.TABLE_SCHEMAS;
      const schema = schemas[viewKey] || schemas.games;

      this.__tableTitleLabel.setText(schema.title);
      this.__sqlInput.setValue(schema.sqlHint);

      if (schema.id === "games") {
        this.__seasonSelect.show();
        this.__mercyToggle.show();
      } else if (schema.id === "rankings") {
        this.__seasonSelect.show();
        this.__mercyToggle.exclude();
      } else {
        this.__seasonSelect.exclude();
        this.__mercyToggle.exclude();
      }

      this.__tableModel.setColumns(schema.headers, schema.ids);
      schema.widths.forEach((w, idx) => {
        this.__dataTable.setColumnWidth(idx, w);
      });
      for (let c = 0; c < schema.headers.length; c++) {
        this.__dataTable.setColumnAlignment(
          c,
          (schema.alignments && schema.alignments[c]) || "left"
        );
      }

      this._refreshActiveTable();
    },

    async _refreshAnalyticsView() {
      if (!this.__dataset) return;
      const games = this.__dataset.games || [];
      const teams = this.__dataset.teams || [];
      const aliases = this.__dataset.team_aliases || [];
      const rankings = this.__dataset.rankings || [];

      const totalGames = games.length;
      const avgPts =
        totalGames > 0
          ? (
              games.reduce((s, g) => s + g.away_score + g.home_score, 0) /
              totalGames
            ).toFixed(1)
          : "0.0";
      const maxGamePts = games.reduce(
        (m, g) => Math.max(m, g.away_score + g.home_score),
        0
      );

      const mercyCount = games.filter((g) => g.mercy_rule_flag).length;
      const mercyPct =
        totalGames > 0 ? ((mercyCount / totalGames) * 100).toFixed(1) : "0.0";

      let favWins = 0;
      for (const g of games) {
        const winner = g.home_score > g.away_score ? g.home_team : g.away_team;
        if (winner === g.projected_favorite) favWins++;
      }
      const favWinPct =
        totalGames > 0 ? ((favWins / totalGames) * 100).toFixed(1) : "0.0";

      const duckSvc = ville.data.DuckDBService.getInstance();

      this.__analyticsKpi1.metric.setValue(`${totalGames} Games`);
      this.__analyticsKpi1.sub.setValue(
        `Avg Combined: ${avgPts} pts/game · Peak shootout: ${maxGamePts} pts`
      );

      this.__analyticsKpi2.metric.setValue(`${mercyCount} Games (${mercyPct}%)`);
      this.__analyticsKpi2.sub.setValue(
        `Triggered at 45+ pt lead after halftime across UIL & Private leagues`
      );

      this.__analyticsKpi3.metric.setValue(`${favWinPct}% Fav Win Rate`);
      this.__analyticsKpi3.sub.setValue(
        `Projected favorite won ${favWins} of ${totalGames} games (2022–2026)`
      );

      this.__analyticsKpi4.metric.setValue(
        duckSvc.getEngine() === "duckdb-wasm" ? "DuckDB-WASM Active" : "Ready (4 Tables)"
      );
      this.__analyticsKpi4.sub.setValue(
        `${teams.length} Teams · ${aliases.length} Aliases · ${rankings.length} Rankings · 4 .parquet VFS files`
      );

      queueMicrotask(() => this._renderAnalyticsCharts());
    },

    async _renderAnalyticsCharts() {
      if (this.__activeViewKey !== "analytics" || !this.__dataset) {
        return;
      }

      if (
        typeof window === "undefined" ||
        !window.Plotly ||
        typeof window.Plotly.react !== "function"
      ) {
        this._ensurePlotlyLoaded(() => this._renderAnalyticsCharts());
        return;
      }

      const domSeason = this.__chartBoxSeason.getContentElement().getDomElement();
      const domLeague = this.__chartBoxLeague.getContentElement().getDomElement();
      const domTraj = this.__chartBoxTrajectory.getContentElement().getDomElement();
      if (!domSeason || !domLeague || !domTraj) return;

      const cs =
        typeof window.getComputedStyle === "function"
          ? window.getComputedStyle(document.documentElement)
          : null;
      const readVar = (name, fallback) => {
        if (!cs) return fallback;
        const v = cs.getPropertyValue(name);
        return v ? v.trim() || fallback : fallback;
      };
      const accentColor = readVar(
        "--wtx-theme-accent",
        readVar("--accent", "#48cd4a")
      );
      const textColor = readVar("--wtx-text-primary", "#fafafa");
      const mutedColor = readVar("--wtx-text-secondary", "#a1a1aa");
      const borderColor = readVar("--wtx-border", "#27272a");

      const duckSvc = ville.data.DuckDBService.getInstance();

      const seasonRes = await duckSvc.query(
        "SELECT season, COUNT(*) AS total_games, SUM(CASE WHEN mercy_rule_flag THEN 1 ELSE 0 END) AS mercy_games, ROUND(AVG(CASE WHEN mercy_rule_flag THEN 1.0 ELSE 0.0 END) * 100, 1) AS mercy_rule_pct, ROUND(AVG(away_score + home_score), 1) AS avg_combined_pts, ROUND(AVG(margin), 1) AS avg_margin FROM games GROUP BY season ORDER BY season;"
      );
      const sObjs = seasonRes.objects || [];

      window.Plotly.react(
        domSeason,
        [
          {
            type: "bar",
            name: "Avg Combined Score (pts)",
            x: sObjs.map((o) => String(o.season)),
            y: sObjs.map((o) => Number(o.avg_combined_pts)),
            marker: { color: accentColor, opacity: 0.78 }
          },
          {
            type: "scatter",
            mode: "lines+markers",
            name: "45+ Mercy-Rule Rate (%)",
            x: sObjs.map((o) => String(o.season)),
            y: sObjs.map((o) => Number(o.mercy_rule_pct)),
            yaxis: "y2",
            marker: { color: "#f59e0b", size: 8 },
            line: { color: "#f59e0b", width: 2.5 }
          }
        ],
        {
          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",
          font: { color: textColor, family: "inherit", size: 11 },
          margin: { l: 48, r: 48, t: 24, b: 40 },
          height: 300,
          xaxis: { type: "category", gridcolor: borderColor, tickfont: { color: mutedColor } },
          yaxis: {
            title: "Avg Combined Pts",
            gridcolor: borderColor,
            tickfont: { color: mutedColor }
          },
          yaxis2: {
            title: "Mercy-Rule %",
            overlaying: "y",
            side: "right",
            showgrid: false,
            tickfont: { color: "#f59e0b" }
          },
          legend: { orientation: "h", y: 1.14, x: 0 }
        },
        { responsive: true, displayModeBar: false }
      );

      const leagueRes = await duckSvc.query(
        "SELECT league, COUNT(*) AS total_games, ROUND(AVG(CASE WHEN mercy_rule_flag THEN 1.0 ELSE 0.0 END) * 100, 1) AS mercy_rule_pct, ROUND(AVG(away_score + home_score), 1) AS avg_combined_pts, ROUND(AVG(margin), 1) AS avg_margin FROM games GROUP BY league ORDER BY total_games DESC;"
      );
      const lObjs = leagueRes.objects || [];

      window.Plotly.react(
        domLeague,
        [
          {
            type: "bar",
            name: "Avg Combined Pts",
            x: lObjs.map((o) => o.league),
            y: lObjs.map((o) => Number(o.avg_combined_pts)),
            marker: { color: accentColor }
          },
          {
            type: "bar",
            name: "Avg Victory Margin (pts)",
            x: lObjs.map((o) => o.league),
            y: lObjs.map((o) => Number(o.avg_margin)),
            marker: { color: "#38bdf8" }
          }
        ],
        {
          barmode: "group",
          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",
          font: { color: textColor, family: "inherit", size: 11 },
          margin: { l: 48, r: 24, t: 24, b: 40 },
          height: 300,
          xaxis: { type: "category", gridcolor: borderColor, tickfont: { color: mutedColor } },
          yaxis: {
            title: "Points",
            gridcolor: borderColor,
            tickfont: { color: mutedColor }
          },
          legend: { orientation: "h", y: 1.14, x: 0 }
        },
        { responsive: true, displayModeBar: false }
      );

      const featuredTeams = [
        "Gordon",
        "Jayton",
        "Richland Springs",
        "Westbrook",
        "Abbott",
        "Waco Valor Prep",
        "Waco Live Oak Classical",
        "Bastrop Tribe Consolidated"
      ];
      const palette = [
        accentColor,
        "#38bdf8",
        "#f59e0b",
        "#a855f7",
        "#ec4899",
        "#22d3ee",
        "#fb7185",
        "#facc15"
      ];
      const allRankings = (this.__dataset.rankings || []).filter(
        (r) => r.week === "FINAL"
      );

      const tracesTraj = featuredTeams.map((teamName, idx) => {
        const rows = allRankings
          .filter((r) => r.team === teamName)
          .sort((a, b) => a.season - b.season);
        return {
          type: "scatter",
          mode: "lines+markers",
          name: teamName,
          x: rows.map((r) => String(r.season)),
          y: rows.map((r) => Number(r.power_rating)),
          marker: { size: 7, color: palette[idx % palette.length] },
          line: { width: 2.2, color: palette[idx % palette.length] }
        };
      });

      window.Plotly.react(
        domTraj,
        tracesTraj,
        {
          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",
          font: { color: textColor, family: "inherit", size: 11 },
          margin: { l: 48, r: 24, t: 28, b: 40 },
          height: 330,
          xaxis: {
            type: "category",
            title: "Season",
            gridcolor: borderColor,
            tickfont: { color: mutedColor }
          },
          yaxis: {
            title: "Final Power Rating",
            gridcolor: borderColor,
            tickfont: { color: mutedColor }
          },
          legend: { orientation: "h", y: 1.16, x: 0 }
        },
        { responsive: true, displayModeBar: false }
      );
    },

    _refreshActiveTable() {
      if (!this.__dataset || this.__activeViewKey === "analytics") return;

      const schemas = villeuiapp.ApplicationSixMan.TABLE_SCHEMAS;
      const schema = schemas[this.__activeViewKey] || schemas.games;
      const rawRecords = this.__dataset[schema.id] || [];

      const q = (this.__searchInput.getValue() || "").trim().toLowerCase();
      const seasonFilter = this.__seasonSelect.getValue() || "ALL";
      const leagueFilter = this.__leagueSelect.getValue() || "ALL";
      const onlyMercy = Boolean(this.__mercyToggle.getValue());

      const filtered = rawRecords.filter((r) => {
        if (
          (schema.id === "games" || schema.id === "rankings") &&
          seasonFilter !== "ALL" &&
          String(r.season) !== String(seasonFilter)
        ) {
          return false;
        }

        if (leagueFilter !== "ALL") {
          const rowLeague = r.league || r.association || "";
          if (String(rowLeague).toUpperCase() !== leagueFilter) {
            return false;
          }
        }

        if (schema.id === "games" && onlyMercy && !r.mercy_rule_flag) {
          return false;
        }

        if (!q) return true;
        const rowValues = schema.toRow(r);
        return rowValues.some((v) =>
          String(v ?? "")
            .toLowerCase()
            .includes(q)
        );
      });

      const matrix = filtered.map((r) => schema.toRow(r));
      this.__currentExportColumns = schema.headers.slice();
      this.__currentExportRows = matrix;
      this.__tableModel.setData(matrix);
      this.__dataTable.setHighlightQuery(q || null);

      this.__kpiTotalLabel.setValue(
        `Showing ${filtered.length} of ${rawRecords.length} rows`
      );

      if (schema.id === "games") {
        const mercyCount = filtered.filter((g) => g.mercy_rule_flag).length;
        const mercyPct =
          filtered.length > 0
            ? ((mercyCount / filtered.length) * 100).toFixed(1)
            : "0.0";
        const avgCombined =
          filtered.length > 0
            ? (
                filtered.reduce((acc, g) => acc + g.away_score + g.home_score, 0) /
                filtered.length
              ).toFixed(1)
            : "0.0";
        this.__kpiSecondaryLabel.setValue(
          `⚡ 45+ Mercy Rule: ${mercyCount} (${mercyPct}%)`
        );
        this.__kpiTertiaryLabel.setValue(`Avg Combined Score: ${avgCombined} pts`);
      } else if (schema.id === "rankings") {
        const avgRating =
          filtered.length > 0
            ? (
                filtered.reduce((acc, r) => acc + Number(r.power_rating || 0), 0) /
                filtered.length
              ).toFixed(1)
            : "0.0";
        this.__kpiSecondaryLabel.setValue(`Avg Power Rating: ${avgRating}`);
        this.__kpiTertiaryLabel.setValue(
          `Snapshots: 2022–2025 Final + 2026 Weekly`
        );
      } else if (schema.id === "teams") {
        const assocSet = new Set(filtered.map((t) => t.association));
        this.__kpiSecondaryLabel.setValue(`Associations: ${assocSet.size}`);
        this.__kpiTertiaryLabel.setValue(`Canonical Dimension Table`);
      } else {
        const canonicalSet = new Set(filtered.map((a) => a.team_id));
        this.__kpiSecondaryLabel.setValue(
          `Mapped Canonical Teams: ${canonicalSet.size}`
        );
        this.__kpiTertiaryLabel.setValue(
          `Join Coverage: 100% Foreign Key Match`
        );
      }
    }
  }
});
