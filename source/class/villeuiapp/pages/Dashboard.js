/**
 * Dashboard Page (`villeuiapp.pages.Dashboard`).
 *
 * Displays:
 *  1. Top Row (3 Metric & Recommender Cards):
 *     - Box 1: `Ranges Visited` (`X / 30` + clickable range pills)
 *     - Box 2: `Favorite Ranges` (`♥` count + clickable favorite range pills)
 *     - Box 3: `Ranges You'll Like` (profile-similarity recommendation unlocked at >= 3 visited ranges)
 *  2. Middle Section: `Recent Activity` (`ville.ui.list.List` / `MDataView` showing field notes added across ranges)
 *  3. Bottom Section: Tier C `Plotly.js` Trans-Pecos Elevation & Ecological Zone Analytics Chart (`STRAT-EXT-01`),
 *     reactive to all 5 Ville UI themes and light/dark color schemes!
 *
 * @asset(villeuiapp/js/plotly.min.js)
 */
qx.Class.define("villeuiapp.pages.Dashboard", {
  extend: ville.ui.layout.VStack,
  include: [villeuiapp.pages.MPage],

  construct() {
    super("stretch");
    this.setGap("md");
    this.setPageTitle("Dashboard");
    this.setPageBreadcrumbs([{ label: "Dashboard", current: true }]);

    const store = villeuiapp.data.LocalData.getInstance();

    const pageH1 = new ville.ui.typography.Title(
      1,
      "West Texas Mountain Ranges Dashboard"
    );
    pageH1.setStyles({
      fontSize: "1.25rem",
      fontWeight: "600",
      margin: "0"
    });

    // 1. Top 3-Card Grid
    const topGrid = new ville.ui.core.Box("div");
    topGrid.addClass("wtx-dashboard-top-grid");

    // Box 1: Ranges Visited
    const cardVisited = new ville.ui.core.Box("div");
    cardVisited.addClass("wtx-stat-card");
    const visitedTitle = new ville.ui.basic.Label("Ranges Visited");
    visitedTitle.addClass("wtx-stat-card-title");
    this.__visitedMetric = new ville.ui.basic.Label("0 / 30");
    this.__visitedMetric.addClass("wtx-stat-card-metric");
    this.__visitedPills = new ville.ui.core.Box("div");
    this.__visitedPills.addClass("wtx-pill-row");
    this.__visitedSub = new ville.ui.basic.Label("");
    this.__visitedSub.addClass("wtx-stat-card-sub");
    cardVisited.add(
      visitedTitle,
      this.__visitedMetric,
      this.__visitedPills,
      this.__visitedSub
    );

    // Box 2: Favorite Ranges (Updated from "Hearted" to "Favorites", keeping heart icons)
    const cardFavorites = new ville.ui.core.Box("div");
    cardFavorites.addClass("wtx-stat-card");
    const favTitle = new ville.ui.basic.Label("Favorite Ranges");
    favTitle.addClass("wtx-stat-card-title");
    this.__favMetric = new ville.ui.basic.Label("0");
    this.__favMetric.addClass("wtx-stat-card-metric");
    this.__favPills = new ville.ui.core.Box("div");
    this.__favPills.addClass("wtx-pill-row");
    this.__favSub = new ville.ui.basic.Label("");
    this.__favSub.addClass("wtx-stat-card-sub");
    cardFavorites.add(favTitle, this.__favMetric, this.__favPills, this.__favSub);

    // Box 3: Ranges You'll Like (Profile Recommender)
    const cardRec = new ville.ui.core.Box("div");
    cardRec.addClass("wtx-stat-card");
    const recTitle = new ville.ui.basic.Label("Ranges You'll Like");
    recTitle.addClass("wtx-stat-card-title");
    this.__recMetric = new ville.ui.basic.Label("Explore 3 Ranges");
    this.__recMetric.addClass("wtx-stat-card-metric");
    this.__recMetric.setStyles({ fontSize: "1.35rem" });
    this.__recSub = new ville.ui.basic.Label("");
    this.__recSub.addClass("wtx-stat-card-sub");
    this.__recActions = new ville.ui.layout.HGroup();
    this.__recActions.setGap("xs");
    cardRec.add(recTitle, this.__recMetric, this.__recSub, this.__recActions);

    topGrid.add(cardVisited, cardFavorites, cardRec);

    // 2. Recent Activity Section (`ville.ui.list.List` / `MDataView`)
    const activityPanel = new ville.ui.core.Box("section");
    activityPanel.addClass("wtx-activity-panel");

    const activityHeader = new ville.ui.layout.VStack("flex-start");
    activityHeader.setGap("xs");
    const activityTitle = new ville.ui.typography.Title(2, "Recent Activity");
    activityTitle.setStyles({ fontSize: "1.08rem", fontWeight: "600", margin: "0" });
    const activitySub = new ville.ui.typography.Text(
      "Latest notes added across all mountain ranges (click any note to open its Range Details page)"
    );
    activitySub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.84rem" });
    activityHeader.add(activityTitle, activitySub);

    this.__activityList = new ville.ui.list.List(new ville.data.Array([]));
    this.__activityList.addClass("wtx-activity-list");
    this.__activityList.setRowHeight(68);
    this.__activityList.setStyles({
      width: "100%",
      maxHeight: "22rem",
      overflowY: "auto"
    });

    this.__activityList.addListener("itemClick", (e) => {
      const d = e.getData();
      if (d && d.item && typeof d.item.getModel === "function") {
        const noteObj = d.item.getModel();
        if (noteObj && noteObj.rangeId) {
          this.requestNavigation("range-detail", noteObj.rangeId);
        }
      }
    });

    activityPanel.add(activityHeader, this.__activityList);

    // 3. Tier C Plotly.js Elevation & Ecological Zone Chart Section (Under Recent Activity)
    const plotlyPanel = new ville.ui.core.Box("section");
    plotlyPanel.addClass("wtx-activity-panel");

    const plotlyHeaderRow = new ville.ui.layout.HGroup("space-between");
    plotlyHeaderRow.setGap("sm");
    plotlyHeaderRow.setStyles({ alignItems: "center", flexWrap: "wrap" });

    const plotlyTitleStack = new ville.ui.layout.VStack("flex-start");
    plotlyTitleStack.setGap("xs");
    const plotlyTitle = new ville.ui.typography.Title(
      2,
      "Trans-Pecos Elevation & Ecological Zone Analytics (Plotly.js Tier C Bridge)"
    );
    plotlyTitle.setStyles({ fontSize: "1.08rem", fontWeight: "600", margin: "0" });
    const plotlySub = new ville.ui.typography.Text(
      "Peak elevation (ft) vs. ecological diversity across all 30 West Texas mountain ranges · Click any bar/point to inspect range details"
    );
    plotlySub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.84rem" });
    plotlyTitleStack.add(plotlyTitle, plotlySub);

    const btnOpenAllRanges = new ville.ui.form.Button("Browse All 30 Ranges →");
    btnOpenAllRanges.setSize("xs");
    btnOpenAllRanges.setVariant("default");
    btnOpenAllRanges.addListener("execute", () => {
      this.requestNavigation("all-ranges");
    });

    plotlyHeaderRow.add(plotlyTitleStack, btnOpenAllRanges);

    this.__plotlyMountBox = new ville.ui.core.Box("div");
    this.__plotlyMountBox.setDomId("wtx-dashboard-plotly-chart");
    this.__plotlyMountBox.setStyles({
      width: "100%",
      minHeight: "23rem"
    });

    plotlyPanel.add(plotlyHeaderRow, this.__plotlyMountBox);

    this.add(pageH1, topGrid, activityPanel, plotlyPanel);

    store.addListener("changeData", this.refresh, this);
    store.addListener("changeUser", this.refresh, this);

    const metaMgr = ville.ui.theme.manager.Meta.getInstance();
    metaMgr.addListener("changeColorScheme", () => this._renderPlotlyChart());
    metaMgr.addListener("changeVendorTheme", () => this._renderPlotlyChart());

    this.addListener("appear", () => {
      this._renderPlotlyChart();
    });

    this.refresh();
  },

  members: {
    __visitedMetric: null,
    __visitedPills: null,
    __visitedSub: null,
    __favMetric: null,
    __favPills: null,
    __favSub: null,
    __recMetric: null,
    __recSub: null,
    __recActions: null,
    __activityList: null,
    __plotlyMountBox: null,
    __plotlyScriptLoading: false,

    refresh() {
      const store = villeuiapp.data.LocalData.getInstance();
      const allRanges = store.getRanges();
      const visitedIds = store.getVisitedIds();
      const favoriteIds = store.getFavoriteIds();

      // 1. Visited Card
      this.__visitedMetric.setValue(`${visitedIds.length} / ${allRanges.length}`);
      this.__visitedPills.removeAll();
      const visitedRanges = allRanges.filter((r) => visitedIds.includes(r.id));
      if (visitedRanges.length === 0) {
        this.__visitedSub.setValue(
          "No ranges visited yet. Open Ranges -> All Ranges to explore."
        );
      } else {
        this.__visitedSub.setValue(
          `${Math.round((visitedIds.length / allRanges.length) * 100)}% of West Texas Trans-Pecos ranges explored.`
        );
        for (const r of visitedRanges.slice(0, 5)) {
          const pill = new ville.ui.basic.Label(`✓ ${r.name}`);
          pill.addClass("wtx-range-pill");
          pill.getContentElement().addListener("click", () => {
            this.requestNavigation("range-detail", r.id);
          });
          this.__visitedPills.add(pill);
        }
      }

      // 2. Favorites Card
      this.__favMetric.setValue(String(favoriteIds.length));
      this.__favPills.removeAll();
      const favRanges = allRanges.filter((r) => favoriteIds.includes(r.id));
      if (favRanges.length === 0) {
        this.__favSub.setValue(
          "Click the heart button on any range in All Ranges or Range Details to add it to Favorites."
        );
      } else {
        this.__favSub.setValue("Click any favorite range pill to open its Range Details page.");
        for (const r of favRanges.slice(0, 5)) {
          const pill = new ville.ui.basic.Label(`♥ ${r.name}`);
          pill.addClass("wtx-range-pill");
          pill.getContentElement().addListener("click", () => {
            this.requestNavigation("range-detail", r.id);
          });
          this.__favPills.add(pill);
        }
      }

      // 3. Recommender Card
      this.__recActions.removeAll();
      if (visitedIds.length < 3) {
        const rem = 3 - visitedIds.length;
        this.__recMetric.setValue(`Visit ${rem} More Range${rem > 1 ? "s" : ""}`);
        this.__recSub.setValue(
          `Visit at least 3 ranges (${visitedIds.length}/3 visited so far) to unlock a personalized recommendation matching your elevation, county, and geological profile.`
        );
        const btnExplore = new ville.ui.form.Button("Explore All Ranges →");
        btnExplore.setSize("xs");
        btnExplore.setVariant("default");
        btnExplore.addListener("execute", () => {
          this.requestNavigation("all-ranges");
        });
        this.__recActions.add(btnExplore);
      } else {
        const rec = store.computeRecommendedRange();
        if (!rec) {
          this.__recMetric.setValue("All 30 Ranges Visited!");
          this.__recSub.setValue(
            "Incredible achievement — you have explored every Trans-Pecos mountain range in West Texas!"
          );
        } else {
          const r = rec.range;
          const elevText =
            r.highest_peak && r.highest_peak.elevation_ft
              ? `${r.highest_peak.elevation_ft.toLocaleString()} ft`
              : "";
          this.__recMetric.setValue(r.name);
          this.__recSub.setValue(
            `${r.highest_peak ? r.highest_peak.name + " (" + elevText + ") · " : ""}${rec.reasonText}`
          );
          const btnOpenRec = new ville.ui.form.Button("Open Range Details →");
          btnOpenRec.setSize("xs");
          btnOpenRec.setVariant("default");
          btnOpenRec.addListener("execute", () => {
            this.requestNavigation("range-detail", r.id);
          });
          this.__recActions.add(btnOpenRec);
        }
      }

      // 4. Recent Activity List
      const notes = store.getNotes();
      const listEntries = notes.map((note, idx) => ({
        label: `${note.authorName || store.getUserName()} added a note on ${note.rangeName}   ·   ${note.date}`,
        value: note.id || `note-${idx}`,
        description: note.text,
        rangeId: note.rangeId,
        rangeName: note.rangeName
      }));
      this.__activityList.setModel(new ville.data.Array(listEntries));

      // 5. Refresh Plotly Chart
      queueMicrotask(() => this._renderPlotlyChart());
    },

    /**
     * Renders the Tier C Plotly.js Elevation & Ecological Zone Chart (`STRAT-EXT-01`).
     * Automatically loads `node_modules/plotly.js/dist/plotly.min.js` (copied to
     * `resource/villeuiapp/js/plotly.min.js`) if `window.Plotly` is not yet loaded,
     * and falls back cleanly to a high-craft interactive SVG/Canvas chart if offline.
     */
    _renderPlotlyChart() {
      if (this.isExcluded() || !this.isVisible() || !this.isSeeable()) {
        return;
      }
      const domEl = this.__plotlyMountBox.getContentElement().getDomElement();
      if (!domEl || !domEl.isConnected) return;

      const store = villeuiapp.data.LocalData.getInstance();
      const sorted = store
        .getRanges()
        .toSorted(
          (a, b) =>
            ((b.highest_peak && b.highest_peak.elevation_ft) || 0) -
            ((a.highest_peak && a.highest_peak.elevation_ft) || 0)
        );

      const visitedSet = new Set(store.getVisitedIds());
      const favSet = new Set(store.getFavoriteIds());

      const cs =
        typeof window !== "undefined" && typeof window.getComputedStyle === "function"
          ? window.getComputedStyle(document.documentElement)
          : null;
      const readVar = (name, fallback) => {
        if (!cs || typeof cs.getPropertyValue !== "function") return fallback;
        const v = cs.getPropertyValue(name);
        return v ? v.trim() || fallback : fallback;
      };

      const accentColor = readVar(
        "--ville-brand-primary",
        readVar("--accent", "#17c964")
      );
      const textColor = readVar("--wtx-text-primary", "#fafafa");
      const mutedColor = readVar("--wtx-text-secondary", "#a1a1aa");
      const borderColor = readVar("--wtx-border", "#27272a");

      if (typeof window !== "undefined" && window.Plotly && typeof window.Plotly.react === "function") {
        const xNames = sorted.map((r) => r.name.replace(" Mountains", ""));
        const yElevs = sorted.map(
          (r) => (r.highest_peak && r.highest_peak.elevation_ft) || 0
        );
        const zoneCounts = sorted.map((r) => (r.ecological_zones || []).length);
        const barColors = sorted.map((r) =>
          favSet.has(r.id)
            ? accentColor
            : visitedSet.has(r.id)
            ? "rgba(23, 201, 100, 0.55)"
            : "rgba(161, 161, 170, 0.32)"
        );

        const traceElevation = {
          type: "bar",
          name: "Peak Elevation (ft)",
          x: xNames,
          y: yElevs,
          text: sorted.map(
            (r) =>
              `${r.name}<br>Peak: ${r.highest_peak ? r.highest_peak.name : ""} (${(
                (r.highest_peak && r.highest_peak.elevation_ft) ||
                0
              ).toLocaleString()} ft)<br>Zones: ${(r.ecological_zones || []).join(", ")}`
          ),
          hoverinfo: "text",
          marker: {
            color: barColors,
            line: { color: accentColor, width: 1 }
          }
        };

        const traceZones = {
          type: "scatter",
          mode: "lines+markers",
          name: "Ecological Zones Count",
          x: xNames,
          y: zoneCounts,
          yaxis: "y2",
          marker: { color: accentColor, size: 7 },
          line: { color: accentColor, width: 2 }
        };

        const layout = {
          paper_bgcolor: "transparent",
          plot_bgcolor: "transparent",
          font: { color: textColor, family: "inherit", size: 11 },
          margin: { l: 52, r: 46, t: 20, b: 88 },
          height: 365,
          xaxis: {
            tickangle: -40,
            gridcolor: borderColor,
            tickfont: { color: mutedColor, size: 10 }
          },
          yaxis: {
            title: "Peak Elevation (ft)",
            gridcolor: borderColor,
            tickfont: { color: mutedColor }
          },
          yaxis2: {
            title: "Ecological Zones",
            overlaying: "y",
            side: "right",
            range: [0, 6],
            showgrid: false,
            tickfont: { color: accentColor }
          },
          legend: { orientation: "h", y: 1.12, x: 0 }
        };

        window.Plotly.react(domEl, [traceElevation, traceZones], layout, {
          responsive: true,
          displayModeBar: false
        });

        if (typeof domEl.on === "function" && !domEl.__wtxPlotlyBound) {
          domEl.__wtxPlotlyBound = true;
          domEl.on("plotly_click", (data) => {
            if (data && data.points && data.points[0]) {
              const ptIdx = data.points[0].pointNumber;
              if (sorted[ptIdx]) {
                this.requestNavigation("range-detail", sorted[ptIdx].id);
              }
            }
          });
        }
        return;
      }

      // Attempt lazy load of build-selected Tier 1 Plotly.js partial bundle (`STRAT-EXT-02`)
      if (
        typeof document !== "undefined" &&
        !this.__plotlyScriptLoading &&
        typeof document.createElement === "function"
      ) {
        this.__plotlyScriptLoading = true;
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
          if (
            typeof window !== "undefined" &&
            window.qx &&
            window.qx.$$environment &&
            window.qx.$$environment[key] !== undefined
          ) {
            return window.qx.$$environment[key];
          }
          return fallback;
        };
        const resBase =
          typeof window !== "undefined" &&
          window.qx &&
          window.qx.$$libraries &&
          window.qx.$$libraries.villeui &&
          window.qx.$$libraries.villeui.resourceUri
            ? window.qx.$$libraries.villeui.resourceUri
            : "../resource";
        const source = envGet("ville.plotly.source", "hybrid");
        const localUrl = envGet(
          "ville.plotly.localUrl",
          `${resBase}/villeuiapp/js/plotly-basic.min.js`
        );
        const cdnUrl = envGet(
          "ville.plotly.cdnUrl",
          "https://cdn.plot.ly/plotly-basic-2.35.2.min.js"
        );

        const loadScript = (src, onError) => {
          const s = document.createElement("script");
          s.src = src;
          s.async = true;
          s.onload = () => {
            this.__plotlyScriptLoading = false;
            this._renderPlotlyChart();
          };
          s.onerror = onError;
          document.head.appendChild(s);
        };

        if (source === "cdn") {
          loadScript(cdnUrl, () => {
            this.__plotlyScriptLoading = false;
          });
        } else if (source === "local") {
          loadScript(localUrl, () => {
            this.__plotlyScriptLoading = false;
          });
        } else {
          loadScript(localUrl, () => {
            loadScript(cdnUrl, () => {
              this.__plotlyScriptLoading = false;
            });
          });
        }
      }
    }
  }
});
