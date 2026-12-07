/**
 * Mountain Range Details Page (`villeuiapp.pages.RangeDetails`).
 *
 * View-only header (`<h1>` Range Name + `♥` Favorite `ToggleButton`, no Edit/Delete buttons)
 * and an 80% / 20% side-by-side split:
 *  - Left (~80% `<section>`): All available range data from `west_texas_mountain_ranges_v4.json`
 *  - Right (~20% fixed-width `<aside aria-label="Range field notes">`): Inline NoteForm
 *    (`ville.ui.form.Form` + `villeuiapp.components.form.renderer.NoteForm`) and per-range notes feed.
 */
qx.Class.define("villeuiapp.pages.RangeDetails", {
  extend: ville.ui.core.Box,
  include: [villeuiapp.pages.MPage, ville.ui.core.MScrollShadow],

  construct() {
    super("div");
    this.addClass("wtx-detail-view");
    this.__activeRangeId = "guadalupe_mountains";

    const store = villeuiapp.data.LocalData.getInstance();

    // 1. View-Only Hero Header (Range initials badge + Range Name <h1> + Heart ToggleButton)
    const hero = new ville.ui.core.Box("div");
    hero.addClass("wtx-detail-hero");

    const heroLeft = new ville.ui.core.Box("div");
    heroLeft.addClass("wtx-detail-hero-left");

    this.__avatarBadge = new ville.ui.basic.Label("GM");
    this.__avatarBadge.addClass("wtx-detail-avatar");

    const titleStack = new ville.ui.core.Box("div");
    titleStack.addClass("wtx-detail-title-stack");

    const titleRow = new ville.ui.core.Box("div");
    titleRow.addClass("wtx-detail-title-row");

    this.__rangeTitle = new ville.ui.typography.Title(1, "Guadalupe Mountains");
    this.__rangeTitle.setStyles({ fontSize: "1.55rem", fontWeight: "700", margin: "0" });

    this.__favToggle = new ville.ui.form.ToggleButton(null, "HEART");
    this.__favToggle.addClass("wtx-detail-heart-btn");
    this.__favToggle.setSize("xs");
    this.__favToggle.setVariant("default");
    this.__favToggle.setToolTipText("Add or remove this mountain range from Favorites");

    this.__favToggle.addListener("changeValue", (e) => {
      if (this.__syncingFav) return;
      const wantFav = Boolean(e.getData());
      if (wantFav !== store.isFavorite(this.__activeRangeId)) {
        store.toggleFavorite(this.__activeRangeId);
      }
      this.__favToggle.setIcon(wantFav ? "HEART_FILLED" : "HEART");
      this.__favToggle.setVariant("default");
    });

    titleRow.add(this.__rangeTitle, this.__favToggle);

    this.__subtitlePill = new ville.ui.basic.Label("");
    this.__subtitlePill.addClass("wtx-detail-sub-pill");

    titleStack.add(titleRow, this.__subtitlePill);
    heroLeft.add(this.__avatarBadge, titleStack);
    hero.add(heroLeft);

    // 2. 80% Range Data Details (<section>) / 20% Fixed-Width Notes (<aside>) Split
    const splitRow = new ville.ui.core.Box("div");
    splitRow.addClass("wtx-detail-split");

    this.__dataCard = new ville.ui.core.Box("section");
    this.__dataCard.addClass("wtx-detail-data-card");

    const notesAside = new ville.ui.core.Box("aside");
    notesAside.addClass("wtx-detail-notes-card");
    notesAside.setAttribute("aria-label", "Range field notes");

    const notesHeader = new ville.ui.layout.VStack("flex-start");
    notesHeader.setGap("xs");
    const notesTitle = new ville.ui.typography.Title(3, "Notes");
    notesTitle.setStyles({ fontSize: "1.02rem", fontWeight: "600", margin: "0" });
    const notesSub = new ville.ui.typography.Text(
      "Add and view notes for this range"
    );
    notesSub.setStyles({ fontSize: "0.78rem", color: "var(--wtx-text-secondary)" });
    notesHeader.add(notesTitle, notesSub);

    // Use ville.ui.form.Form + villeuiapp.components.form.renderer.NoteForm
    const noteForm = new ville.ui.form.Form();
    this.__noteInput = new ville.ui.form.TextArea();
    this.__noteInput.setPlaceholder("Add a note...");
    this.__noteInput.setRows(4);
    noteForm.add(
      this.__noteInput,
      "Note",
      ville.ui.form.Validator.string().required(),
      "noteText",
      null,
      { hideLabel: true }
    );

    const btnAddNote = new ville.ui.form.Button("Add Note");
    btnAddNote.setVariant("filled");
    btnAddNote.setSize("sm");
    btnAddNote.addListener("execute", () => {
      noteForm.submit();
    });
    noteForm.addButton(btnAddNote, { type: "submit" });

    noteForm.addListener("submit", (e) => {
      const data = e.getData() || {};
      const txt = (data.noteText || "").trim();
      if (!txt) return;
      store.addNote(this.__activeRangeId, txt);
      this.__noteInput.setValue("");
      this._refreshNotesList();
    });

    const renderedNoteForm = new villeuiapp.components.form.renderer.NoteForm(noteForm);

    this.__notesListBox = new ville.ui.core.Box("div");
    this.__notesListBox.addClass("wtx-detail-notes-list");
    this.setScrollShadowOrientation("vertical");
    this._bindScrollShadowTarget(this.__notesListBox);

    notesAside.add(notesHeader, renderedNoteForm, this.__notesListBox);

    splitRow.add(this.__dataCard, notesAside);
    this.add(hero, splitRow);

    store.addListener("changeData", () => {
      this._syncFavoriteToggle();
      this._refreshNotesList();
    });
  },

  members: {
    __activeRangeId: null,
    __syncingFav: false,
    __avatarBadge: null,
    __rangeTitle: null,
    __favToggle: null,
    __subtitlePill: null,
    __dataCard: null,
    __noteInput: null,
    __notesListBox: null,

    _syncFavoriteToggle() {
      const store = villeuiapp.data.LocalData.getInstance();
      const isFav = store.isFavorite(this.__activeRangeId);
      this.__syncingFav = true;
      this.__favToggle.setValue(isFav);
      this.__favToggle.setIcon(isFav ? "HEART_FILLED" : "HEART");
      this.__favToggle.setVariant("default");
      this.__syncingFav = false;
    },

    _makeKvItem(label, value) {
      const item = new ville.ui.core.Box("div");
      item.addClass("wtx-detail-kv-item");
      const l = new ville.ui.basic.Label(label);
      l.addClass("wtx-detail-kv-label");
      const v = new ville.ui.basic.Label(String(value ?? "—"));
      v.addClass("wtx-detail-kv-value");
      item.add(l, v);
      return item;
    },

    _makeBadgeSection(heading, itemsArray, emptyText) {
      const sec = new ville.ui.core.Box("div");
      sec.addClass("wtx-detail-section");
      const title = new ville.ui.basic.Label(heading);
      title.addClass("wtx-detail-section-title");
      sec.add(title);

      const row = new ville.ui.core.Box("div");
      row.addClass("wtx-range-meta-badges");
      if (Array.isArray(itemsArray) && itemsArray.length > 0) {
        for (const val of itemsArray) {
          const tag = new ville.ui.basic.Label(String(val));
          tag.addClass("wtx-meta-tag");
          row.add(tag);
        }
      } else {
        const noneLbl = new ville.ui.basic.Label(emptyText || "None listed");
        noneLbl.addClass("wtx-detail-prose");
        row.add(noneLbl);
      }
      sec.add(row);
      return sec;
    },

    _makeProseSection(heading, textContent) {
      const sec = new ville.ui.core.Box("div");
      sec.addClass("wtx-detail-section");
      const title = new ville.ui.basic.Label(heading);
      title.addClass("wtx-detail-section-title");
      const body = new ville.ui.typography.Text(String(textContent || "—"));
      body.addClass("wtx-detail-prose");
      sec.add(title, body);
      return sec;
    },

    _refreshNotesList() {
      this.__notesListBox.removeAll();
      const store = villeuiapp.data.LocalData.getInstance();
      const notes = store.getNotesForRange(this.__activeRangeId);
      if (notes.length === 0) {
        const emptyLbl = new ville.ui.basic.Label("No notes yet.");
        emptyLbl.setStyles({ fontSize: "0.82rem", color: "var(--wtx-text-muted)" });
        this.__notesListBox.add(emptyLbl);
        return;
      }

      for (const note of notes) {
        const item = new ville.ui.core.Box("div");
        item.addClass("wtx-detail-note-item");

        const metaRow = new ville.ui.core.Box("div");
        metaRow.addClass("wtx-detail-note-meta");
        const authorLbl = new ville.ui.basic.Label(
          note.authorName || store.getUserName()
        );
        authorLbl.setStyles({ fontWeight: "600", color: "var(--wtx-text-secondary)" });
        const dateLbl = new ville.ui.basic.Label(note.date || "12/1/2026");
        metaRow.add(authorLbl, dateLbl);

        const bodyLbl = new ville.ui.typography.Text(note.text || "");
        bodyLbl.addClass("wtx-detail-note-body");

        item.add(metaRow, bodyLbl);
        this.__notesListBox.add(item);
      }
    },

    /**
     * Populates the Range Details view with all fields for the given `rangeId`.
     *
     * @param {string} rangeId
     */
    loadRange(rangeId) {
      const store = villeuiapp.data.LocalData.getInstance();
      const range = store.getRangeById(rangeId);
      if (!range) return;

      this.__activeRangeId = range.id;
      store.markVisited(range.id);

      this.setPageTitle(range.name);
      this.setPageBreadcrumbs([
        { label: "Ranges", value: "all-ranges" },
        { label: "All Ranges", value: "all-ranges" },
        { label: range.name, current: true }
      ]);

      this.__avatarBadge.setValue(
        villeuiapp.data.LocalData.computeRangeInitials(range.name)
      );
      this.__rangeTitle.setText(range.name);
      this._syncFavoriteToggle();

      const peak = range.highest_peak || {};
      const peakSummary = peak.name
        ? `⛰ ${peak.name} (${(peak.elevation_ft || 0).toLocaleString()} ft / ${(peak.elevation_m || 0).toLocaleString()} m) · ${(range.counties || []).join(", ")} County`
        : `${(range.counties || []).join(", ")} County`;
      this.__subtitlePill.setValue(peakSummary);

      this.__dataCard.removeAll();

      const dataHeading = new ville.ui.typography.Title(
        3,
        "Range Information & Complete Field Data"
      );
      dataHeading.setStyles({ fontSize: "1.02rem", fontWeight: "600", margin: "0" });
      this.__dataCard.add(dataHeading);

      const summaryProse = new ville.ui.typography.Text(range.summary || "");
      summaryProse.addClass("wtx-detail-prose");
      this.__dataCard.add(summaryProse);

      const kvGrid = new ville.ui.core.Box("div");
      kvGrid.addClass("wtx-detail-kv-grid");
      kvGrid.add(
        this._makeKvItem("Range Identifier", range.id),
        this._makeKvItem("Highest Peak", peak.name || "—"),
        this._makeKvItem(
          "Peak Elevation",
          peak.elevation_ft
            ? `${peak.elevation_ft.toLocaleString()} ft (${(peak.elevation_m || 0).toLocaleString()} m)`
            : "—"
        ),
        this._makeKvItem(
          "Summit Coordinates",
          peak.lat !== undefined && peak.lon !== undefined
            ? `${peak.lat}° N, ${peak.lon}° W`
            : "—"
        ),
        this._makeKvItem("Counties", (range.counties || []).join(", ") || "—"),
        this._makeKvItem("Nearest Towns", (range.nearest_towns || []).join(", ") || "—"),
        this._makeKvItem("Public Access", range.public_access || "—"),
        this._makeKvItem(
          "Protected Areas",
          Array.isArray(range.protected_areas) && range.protected_areas.length > 0
            ? range.protected_areas.join(", ")
            : "None (Private Ranchland / Unprotected)"
        )
      );
      this.__dataCard.add(kvGrid);

      // Native HTML5 <details> / <summary> DisclosureGroup (ville.ui.disclosure.Accordion)
      const rangeAccordion = new ville.ui.disclosure.Accordion("splitted", true);

      const makeTagBadgeBox = (itemsArray, emptyText) => {
        const row = new ville.ui.core.Box("div");
        row.addClass("wtx-range-meta-badges");
        if (Array.isArray(itemsArray) && itemsArray.length > 0) {
          for (const val of itemsArray) {
            const tag = new ville.ui.basic.Label(String(val));
            tag.addClass("wtx-meta-tag");
            row.add(tag);
          }
        } else {
          const noneLbl = new ville.ui.basic.Label(emptyText || "None listed");
          noneLbl.addClass("wtx-detail-prose");
          row.add(noneLbl);
        }
        return row;
      };

      const escapeHtml = (str) =>
        String(str || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;");

      const discPeaks = new ville.ui.disclosure.Disclosure(
        "Notable Secondary Peaks",
        `${(range.notable_secondary_peaks || []).length} documented summits`,
        true
      );
      discPeaks.add(
        makeTagBadgeBox(range.notable_secondary_peaks, "No secondary peaks listed")
      );

      // Rich HTML prose rendered with a single ville.ui.typography.Typography widget (no nested .add() tree!)
      const discGeology = new ville.ui.disclosure.Disclosure(
        "Geology & Tectonic Structure",
        "Permian / Tertiary stratigraphy & structural uplift",
        true
      );
      discGeology.add(
        new ville.ui.typography.Typography(`
          <p>${escapeHtml(range.geology || "—")}</p>
          <blockquote>
            <strong>Field Summary:</strong> ${escapeHtml(range.summary || "Trans-Pecos geologic province")}
          </blockquote>
        `)
      );

      const discEcology = new ville.ui.disclosure.Disclosure(
        "Ecological Zones",
        `${(range.ecological_zones || []).length} elevation life zones`,
        true
      );
      const ecoItemsHtml =
        Array.isArray(range.ecological_zones) && range.ecological_zones.length > 0
          ? `<ul>${range.ecological_zones
              .map((z) => `<li>${escapeHtml(z)}</li>`)
              .join("")}</ul>`
          : `<p>Chihuahuan Desert</p>`;
      discEcology.add(new ville.ui.typography.Typography(ecoItemsHtml));

      const discWildlife = new ville.ui.disclosure.Disclosure(
        "Notable Wildlife",
        `${(range.notable_wildlife || []).length} key Trans-Pecos species`,
        false
      );
      discWildlife.add(
        makeTagBadgeBox(range.notable_wildlife, "Trans-Pecos Desert Fauna")
      );

      const discHistory = new ville.ui.disclosure.Disclosure(
        "Historical & Cultural Notes",
        "Indigenous heritage, frontier history & conservation",
        false
      );
      const protectedHtml =
        Array.isArray(range.protected_areas) && range.protected_areas.length > 0
          ? `<p><strong>Protected Areas:</strong> <code>${escapeHtml(
              range.protected_areas.join(" · ")
            )}</code></p>`
          : `<p><strong>Access Status:</strong> <code>${escapeHtml(
              range.public_access || "Private ranchland"
            )}</code></p>`;
      discHistory.add(
        new ville.ui.typography.Typography(`
          <p>${escapeHtml(range.historical_notes || "—")}</p>
          ${protectedHtml}
        `)
      );

      rangeAccordion.addDisclosure(discPeaks);
      rangeAccordion.addDisclosure(discGeology);
      rangeAccordion.addDisclosure(discEcology);
      rangeAccordion.addDisclosure(discWildlife);
      rangeAccordion.addDisclosure(discHistory);

      this.__dataCard.add(rangeAccordion);

      this.__noteInput.setValue("");
      this._refreshNotesList();
    }
  }
});
