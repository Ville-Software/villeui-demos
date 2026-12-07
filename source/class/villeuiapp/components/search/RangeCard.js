/**
 * Semantic Mountain Range Summary Card (`villeuiapp.components.search.RangeCard`).
 *
 * Uses the active theme's main color (`var(--ville-brand-primary)` / `var(--accent)`)
 * for both the favorite card border and peak elevation subtitle.
 * Favoriting is performed on the Range Detail page; if a range is favorited,
 * the card header displays a read-only red filled heart icon.
 */
qx.Class.define("villeuiapp.components.search.RangeCard", {
  extend: ville.ui.core.Box,

  /**
   * @param {Object} range Mountain range record from `west_texas_mountain_ranges_v4.json`.
   */
  construct(range) {
    super("article");
    this.addClass("wtx-range-card");

    const store = villeuiapp.data.LocalData.getInstance();
    const isVisited = store.isVisited(range.id);
    const isFavorite = store.isFavorite(range.id);
    const noteCount = store.getNotesForRange(range.id).length;

    this.setAttribute("data-favorite", isFavorite ? "true" : "false");

    const cardTop = new ville.ui.layout.VStack("stretch");
    cardTop.setGap("xs");

    const headerRow = new ville.ui.core.Box("div");
    headerRow.addClass("wtx-range-card-header");

    const titleBlock = new ville.ui.layout.VStack("flex-start");
    titleBlock.setGap("xs");

    const rangeNameTitle = new ville.ui.typography.Title(4, range.name);
    rangeNameTitle.addClass("wtx-range-title-link");
    rangeNameTitle.setStyles({ fontSize: "1.02rem", fontWeight: "600", margin: "0" });
    rangeNameTitle.getContentElement().addListener("click", () => {
      this.fireDataEvent("openRangeDetails", range.id);
    });

    const peakText = range.highest_peak
      ? `Peak: ${range.highest_peak.name} · ${range.highest_peak.elevation_ft.toLocaleString()} ft (${range.highest_peak.elevation_m.toLocaleString()} m)`
      : "Trans-Pecos Range";
    const peakLabel = new ville.ui.basic.Label(peakText);
    peakLabel.addClass("wtx-theme-accent-text");

    titleBlock.add(rangeNameTitle, peakLabel);
    headerRow.add(titleBlock);

    if (isFavorite) {
      const favBadge = new ville.ui.core.Box("span");
      favBadge.addClass("wtx-card-fav-heart");
      favBadge.setToolTipText("Favorite range");
      const heartSvg = ville.ui.icon.Default.createElement("HEART_FILLED", {
        size: 18
      });
      if (heartSvg) {
        favBadge.getContentElement().add(heartSvg);
      } else {
        favBadge.add(new ville.ui.basic.Label("♥"));
      }
      headerRow.add(favBadge);
    }

    const metaRow = new ville.ui.core.Box("div");
    metaRow.addClass("wtx-range-meta-badges");

    const countyTag = new ville.ui.basic.Label(
      `Counties: ${(range.counties || []).join(", ")}`
    );
    countyTag.addClass("wtx-meta-tag");

    const townTag = new ville.ui.basic.Label(
      `Near: ${(range.nearest_towns || []).slice(0, 2).join(", ")}`
    );
    townTag.addClass("wtx-meta-tag");

    metaRow.add(countyTag, townTag);

    const summaryText = new ville.ui.typography.Text(range.summary || "");
    summaryText.setStyles({
      fontSize: "0.82rem",
      color: "var(--wtx-text-secondary)",
      lineHeight: "1.45"
    });

    cardTop.add(headerRow, metaRow, summaryText);

    const actionRow = new ville.ui.core.Box("div");
    actionRow.addClass("wtx-range-card-actions");

    const btnVisited = new ville.ui.form.Button(
      isVisited ? "✓ Visited" : "Mark Visited"
    );
    btnVisited.setSize("xs");
    btnVisited.setVariant(isVisited ? "filled" : "default");
    btnVisited.addListener("execute", () => {
      store.toggleVisited(range.id);
    });

    const btnViewDetails = new ville.ui.form.Button(
      noteCount > 0
        ? `View Details (${noteCount} note${noteCount > 1 ? "s" : ""}) →`
        : "View Details →"
    );
    btnViewDetails.setSize("xs");
    btnViewDetails.setVariant("subtle");
    btnViewDetails.addListener("execute", () => {
      this.fireDataEvent("openRangeDetails", range.id);
    });

    actionRow.add(btnVisited, btnViewDetails);

    this.add(cardTop, actionRow);
  },

  events: {
    /** Fired when the user clicks the range title or 'View Details →'. Data: `rangeId` */
    openRangeDetails: "qx.event.type.Data"
  }
});
