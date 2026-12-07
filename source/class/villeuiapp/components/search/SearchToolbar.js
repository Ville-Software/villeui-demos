/**
 * Reusable Range Search & Filter Toolbar (`villeuiapp.components.search.SearchToolbar`).
 *
 * Contains the live search `TextField`, `♥ Favorites` filter toggle, `✓ Visited`
 * filter toggle, `Stage 7B Table` view-mode switcher, `Compact` single-line ellipsis
 * toggle for the Stage 7B Table, and match counter.
 */
qx.Class.define("villeuiapp.components.search.SearchToolbar", {
  extend: ville.ui.core.Box,

  construct() {
    super("div");
    this.addClass("wtx-ranges-toolbar");

    const leftRow = new ville.ui.layout.HGroup();
    leftRow.setGap("sm");
    leftRow.setStyles({
      flex: "1 1 24rem",
      alignItems: "center",
      flexWrap: "wrap"
    });

    this.__searchInput = new ville.ui.form.TextField("");
    this.__searchInput.setName("search-ranges");
    this.__searchInput.setAutoComplete("off");
    this.__searchInput.setPlaceholder(
      "Search all 30 West Texas ranges by name, peak, county, geology, or wildlife..."
    );
    this.__searchInput.setStyles({ minWidth: "18rem", flex: "1 1 18rem" });

    this.__btnFavorites = new ville.ui.form.ToggleButton("Favorites", "HEART");
    this.__btnFavorites.setSize("sm");

    this.__btnVisited = new ville.ui.form.ToggleButton("Visited", "CHECK");
    this.__btnVisited.setSize("sm");

    this.__btnTableMode = new ville.ui.form.ToggleButton(
      "Stage 7B Table",
      "DASHBOARD"
    );
    this.__btnTableMode.setSize("sm");

    this.__btnCompactTable = new ville.ui.form.ToggleButton(
      "Compact",
      "CHECK",
      true
    );
    this.__btnCompactTable.setSize("sm");
    this.__btnCompactTable.setToolTipText(
      "Toggle compact single-line ellipsis cells vs. multi-line wrapped cells"
    );
    this.__btnCompactTable.exclude();

    this.__btnReset = new ville.ui.form.Button("Reset", "CLOSE");
    this.__btnReset.setSize("sm");
    this.__btnReset.setVariant("subtle");

    leftRow.add(
      this.__searchInput,
      this.__btnFavorites,
      this.__btnVisited,
      this.__btnTableMode,
      this.__btnCompactTable,
      this.__btnReset
    );

    this.__countLabel = new ville.ui.basic.Label("Showing 30 of 30 Ranges");
    this.__countLabel.setStyles({
      fontSize: "0.82rem",
      color: "var(--wtx-text-secondary)",
      fontWeight: "500"
    });

    this.add(leftRow);
    this.add(this.__countLabel);

    const emitFilterChange = () => {
      if (this.__btnTableMode.getValue()) {
        this.__btnCompactTable.show();
      } else {
        this.__btnCompactTable.exclude();
      }
      this.fireDataEvent("changeFilter", this.getFilterState());
    };

    this.__searchInput.addListener("input", emitFilterChange);
    this.__btnFavorites.addListener("changeValue", emitFilterChange);
    this.__btnVisited.addListener("changeValue", emitFilterChange);
    this.__btnTableMode.addListener("changeValue", emitFilterChange);
    this.__btnCompactTable.addListener("changeValue", emitFilterChange);

    this.__btnReset.addListener("execute", () => {
      this.__searchInput.setValue("");
      this.__btnFavorites.setValue(false);
      this.__btnVisited.setValue(false);
      emitFilterChange();
    });
  },

  events: {
    /** Fired when search query, favorites filter, visited filter, view mode, or compact mode changes. */
    changeFilter: "qx.event.type.Data"
  },

  members: {
    __searchInput: null,
    __btnFavorites: null,
    __btnVisited: null,
    __btnTableMode: null,
    __btnCompactTable: null,
    __btnReset: null,
    __countLabel: null,

    getFilterState() {
      return {
        query: (this.__searchInput.getValue() || "").trim(),
        onlyFavorites: Boolean(this.__btnFavorites.getValue()),
        onlyVisited: Boolean(this.__btnVisited.getValue()),
        viewMode: this.__btnTableMode.getValue() ? "table" : "cards",
        compactTable: Boolean(this.__btnCompactTable.getValue())
      };
    },

    setSearchQuery(q) {
      this.__searchInput.setValue(q || "");
      this.fireDataEvent("changeFilter", this.getFilterState());
    },

    setCountText(text) {
      this.__countLabel.setValue(text);
    }
  }
});
