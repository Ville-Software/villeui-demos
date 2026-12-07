/**
 * All Ranges Search & Discovery Page (`villeuiapp.pages.RangeSearch`).
 *
 * Composes `villeuiapp.components.search.SearchToolbar` and
 * `villeuiapp.components.search.RangeResultView`.
 */
qx.Class.define("villeuiapp.pages.RangeSearch", {
  extend: ville.ui.layout.VStack,
  include: [villeuiapp.pages.MPage],

  construct() {
    super("stretch");
    this.setGap("md");
    this.setPageTitle("All Ranges");
    this.setPageBreadcrumbs([
      { label: "Ranges", value: "all-ranges" },
      { label: "All Ranges", current: true }
    ]);

    const store = villeuiapp.data.LocalData.getInstance();

    const pageH1 = new ville.ui.typography.Title(
      1,
      "All West Texas (Trans-Pecos) Mountain Ranges"
    );
    pageH1.setStyles({
      fontSize: "1.25rem",
      fontWeight: "600",
      margin: "0"
    });

    this.__toolbar = new villeuiapp.components.search.SearchToolbar();
    this.__resultView = new villeuiapp.components.search.RangeResultView();
    this.setStyles({
      flex: "1 1 0%",
      minHeight: "0"
    });

    this.__toolbar.addListener("changeFilter", () => {
      this.refresh();
    });

    this.__resultView.addListener("openRangeDetails", (e) => {
      this.requestNavigation("range-detail", e.getData());
    });

    store.addListener("changeData", this.refresh, this);

    this.add(pageH1, this.__toolbar, this.__resultView);
    this.refresh();
  },

  members: {
    __toolbar: null,
    __resultView: null,

    setSearchQuery(query) {
      this.__toolbar.setSearchQuery(query);
    },

    refresh() {
      const store = villeuiapp.data.LocalData.getInstance();
      const allRanges = store.getRanges();
      const filterState = this.__toolbar.getFilterState();
      const q = (filterState.query || "").toLowerCase();

      const filtered = allRanges.filter((r) => {
        if (filterState.onlyFavorites && !store.isFavorite(r.id)) return false;
        if (filterState.onlyVisited && !store.isVisited(r.id)) return false;
        if (!q) return true;
        const haystack = [
          r.name,
          r.highest_peak && r.highest_peak.name,
          r.highest_peak && r.highest_peak.elevation_ft,
          ...(r.counties || []),
          ...(r.nearest_towns || []),
          r.geology,
          r.summary,
          ...(r.ecological_zones || []),
          ...(r.notable_wildlife || []),
          r.public_access
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      });

      this.__toolbar.setCountText(
        `Showing ${filtered.length} of ${allRanges.length} Ranges${
          filterState.onlyFavorites ? " (♥ Favorites)" : ""
        }`
      );
      this.__resultView.renderResults(filtered, filterState);
    }
  }
});
