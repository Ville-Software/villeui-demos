/**
 * Appearance Settings Tab Page (`villeuiapp.pages.settings.Appearance`).
 *
 * Includes `Light | Dark | System` segmented pill switcher, live 7-Theme selector,
 * `TabView` Variant switcher (`default` [Hero Primary] vs. `secondary` [Hero Secondary]),
 * `animateSelection` toggle (`true` vs. `false`), and an interactive horizontal
 * `TabView` Overflow + `ScrollShadow` showcase matching `2026-12-03.md`.
 */
qx.Class.define("villeuiapp.pages.settings.Appearance", {
  extend: ville.ui.tabview.Page,
  include: [villeuiapp.pages.MPage],

  construct(parentTabView = null) {
    super("Appearance");
    this.setLayout(new ville.ui.layout.VBox(14));
    this.setPageTitle("Appearance settings");

    const store = villeuiapp.data.LocalData.getInstance();

    const title = new ville.ui.typography.Title(3, "Appearance settings");
    title.setStyles({ fontSize: "1rem", fontWeight: "600", margin: "0" });
    const sub = new ville.ui.typography.Text(
      "Update the appearance settings for your account"
    );
    sub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.84rem" });

    const segmentedBar = new ville.ui.core.Box("div");
    segmentedBar.addClass("wtx-segmented-group");

    const btnLight = new ville.ui.form.Button("Light", "SUN");
    btnLight.setSize("sm");
    const btnDark = new ville.ui.form.Button("Dark", "MOON");
    btnDark.setSize("sm");
    const btnSystem = new ville.ui.form.Button("System", "MONITOR");
    btnSystem.setSize("sm");

    const syncModeButtons = () => {
      const mode = store.getAppearanceMode();
      btnLight.setVariant(mode === "light" ? "filled" : "subtle");
      btnDark.setVariant(mode === "dark" ? "filled" : "subtle");
      btnSystem.setVariant(mode === "system" ? "filled" : "subtle");
    };

    btnLight.addListener("execute", () => {
      store.setAppearanceMode("light");
      syncModeButtons();
    });
    btnDark.addListener("execute", () => {
      store.setAppearanceMode("dark");
      syncModeButtons();
    });
    btnSystem.addListener("execute", () => {
      store.setAppearanceMode("system");
      syncModeButtons();
    });
    syncModeButtons();

    segmentedBar.add(btnLight, btnDark, btnSystem);

    // Theme Selector (Ville Default, Microsoft Fluent 2, and Clean variants)
    const vendorTitle = new ville.ui.typography.Title(
      4,
      "Ville UI CSS Theme Engine"
    );
    vendorTitle.setStyles({
      fontSize: "0.95rem",
      fontWeight: "600",
      margin: "1rem 0 0"
    });
    const vendorSub = new ville.ui.typography.Text(
      "Switch live between Ville Default, Microsoft Fluent 2, and Clean (saved to localStorage)"
    );
    vendorSub.setStyles({
      color: "var(--wtx-text-secondary)",
      fontSize: "0.82rem"
    });

    const vendorSelect = new ville.ui.form.NativeSelect([
      {
        group: "Available Themes",
        items: [
          {
            label: "Ville Default (Flagship Green)",
            value: "ville"
          },
          {
            label: "Microsoft Fluent 2",
            value: "fluent"
          },
          {
            label: "Clean - Default (Semantic UI)",
            value: "clean"
          },
          {
            label: "Clean - Classic (Semantic UI)",
            value: "clean-classic"
          },
          {
            label: "Clean - Raised (Semantic UI)",
            value: "clean-raised"
          }
        ]
      }
    ]);
    const availableVendors = ["ville", "fluent", "clean", "clean-classic", "clean-raised"];
    const savedVendor = store.getVendorTheme();
    vendorSelect.setValue(availableVendors.includes(savedVendor) ? savedVendor : "ville");
    vendorSelect.addListener("changeValue", (e) => {
      const val = e.getData();
      if (val) {
        store.setVendorTheme(val);
      }
    });

    // TabView Variant & Selection Animation Controls (`default` [Hero Primary] vs. `secondary` [Hero Secondary])
    const tabVariantTitle = new ville.ui.typography.Title(
      4,
      "TabView Variant & Selection Animation (`default` [Hero Primary] · `secondary` [Hero Secondary])"
    );
    tabVariantTitle.setStyles({
      fontSize: "0.95rem",
      fontWeight: "600",
      margin: "1rem 0 0"
    });
    const tabVariantSub = new ville.ui.typography.Text(
      "Test Hero UI's Primary pill-track (`default`) and Secondary indicator-line (`secondary`) variants and toggle the `animateSelection` property on both this vertical Settings TabView and the horizontal ScrollShadow preview below"
    );
    tabVariantSub.setStyles({
      color: "var(--wtx-text-secondary)",
      fontSize: "0.82rem"
    });

    const controlsRow = new ville.ui.layout.HGroup();
    controlsRow.setGap("sm");
    controlsRow.setStyles({ flexWrap: "wrap", alignItems: "center" });

    const variantBar = new ville.ui.core.Box("div");
    variantBar.addClass("wtx-segmented-group");

    const btnVarPrimary = new ville.ui.form.Button("Default (Hero Primary)");
    btnVarPrimary.setSize("xs");
    btnVarPrimary.setVariant("filled");

    const btnVarSecondary = new ville.ui.form.Button("Secondary (Indicator Line)");
    btnVarSecondary.setSize("xs");
    btnVarSecondary.setVariant("subtle");

    const animToggle = new ville.ui.form.ToggleButton(
      "Selection Animation: ON",
      "CHECK",
      true
    );
    animToggle.setSize("xs");

    // Horizontal Overflow + ScrollShadow Preview TabView (`Pasted image 20261203125202.png`)
    const overflowPreviewTitle = new ville.ui.typography.Title(
      4,
      "Horizontal TabView Overflow & Hero UI ScrollShadow Preview"
    );
    overflowPreviewTitle.setStyles({
      fontSize: "0.92rem",
      fontWeight: "600",
      margin: "0.75rem 0 0"
    });

    const previewTabView = new ville.ui.tabview.TabView("top", "default");
    previewTabView.setStyles({
      maxWidth: "27rem",
      width: "100%"
    });

    const sampleTabs = [
      ["Overview", "View your project overview and recent activity."],
      ["Analytics", "Real-time telemetry and conversion metrics."],
      ["Reports", "Download scheduled executive PDF & Parquet reports."],
      ["Performance", "Performance panel content."],
      ["Engagement", "Active session duration and user retention."],
      ["Audience", "Geographic and device segment breakdown."],
      ["Acquisition", "Referral channels and organic search growth."]
    ];

    for (const [tabLabel, tabDesc] of sampleTabs) {
      const pg = new ville.ui.tabview.Page(tabLabel);
      const txt = new ville.ui.typography.Text(tabDesc);
      txt.setStyles({
        color: "var(--wtx-text-primary)",
        fontSize: "0.88rem",
        padding: "0.35rem 0.15rem"
      });
      pg.add(txt);
      previewTabView.add(pg);
    }

    const setTabVariant = (v) => {
      if (parentTabView && typeof parentTabView.setVariant === "function") {
        parentTabView.setVariant(v);
      }
      previewTabView.setVariant(v);
      btnVarPrimary.setVariant(v === "default" ? "filled" : "subtle");
      btnVarSecondary.setVariant(v === "secondary" ? "filled" : "subtle");
    };

    btnVarPrimary.addListener("execute", () => setTabVariant("default"));
    btnVarSecondary.addListener("execute", () => setTabVariant("secondary"));

    animToggle.addListener("changeValue", (e) => {
      const enabled = Boolean(e.getData());
      animToggle.setLabel(
        enabled ? "Selection Animation: ON" : "Selection Animation: OFF"
      );
      if (
        parentTabView &&
        typeof parentTabView.setAnimateSelection === "function"
      ) {
        parentTabView.setAnimateSelection(enabled);
      }
      previewTabView.setAnimateSelection(enabled);
    });

    variantBar.add(btnVarPrimary, btnVarSecondary);
    controlsRow.add(variantBar, animToggle);

    this.add(
      title,
      sub,
      segmentedBar,
      vendorTitle,
      vendorSub,
      vendorSelect,
      tabVariantTitle,
      tabVariantSub,
      controlsRow,
      overflowPreviewTitle,
      previewTabView
    );
  }
});
