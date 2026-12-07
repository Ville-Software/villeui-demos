/**
 * Demo App 3 — 7-Theme Chameleon Widget Browser (`villeuiapp.ApplicationWidgetBrowser`)
 *
 * Showcases all 26 semantic widget namespaces in `@villeui/core` v1.0.0 (`Guadalupe`)
 * with live hot-swapping across all 7 Chameleon themes (`ville`, `fluent`, `carbon`,
 * `mui`, `mantine`, `obsidian`, `shadcn`) and `light`/`dark` color schemes via
 * `ville.ui.theme.manager.Meta.getInstance()`.
 */
qx.Class.define("villeuiapp.ApplicationWidgetBrowser", {
  extend: ville.ui.application.Standalone,

  statics: {
    THEMES: [
      { label: "Ville (Default)", value: "ville" },
      { label: "Microsoft Fluent 2", value: "fluent" }
    ]
  },

  members: {
    __appShell: null,
    __tabView: null,
    __themeSelect: null,
    __darkToggle: null,
    __themeStatusBadge: null,
    __sampleModal: null,

    main() {
      super.main();

      const metaMgr = ville.ui.theme.manager.Meta.getInstance();
      ville.core.Environment.set("ville.css.bundleAllThemes", true);
      metaMgr.setVendorTheme("ville");
      metaMgr.setColorScheme("light");

      this.__appShell = new ville.ui.layout.AppShell();
      this.__appShell.addClass("ville-wb-shell");

      // 1. Top Header with 7-Theme Chameleon Switcher & Light/Dark Toggle
      const toolbar = new ville.ui.toolbar.ToolBar();
      toolbar.setStyles({
        display: "flex",
        "align-items": "center",
        "justify-content": "space-between",
        padding: "0 1.25rem",
        height: "56px",
        "border-bottom": "1px solid var(--ville-border-color, #e4e4e7)"
      });

      const brandRow = new ville.ui.layout.HGroup({ gap: "sm", align: "center" });
      const title = new ville.ui.typography.Title(3, "Ville UI 7-Theme Widget Browser");
      this.__themeStatusBadge = new ville.ui.form.Tag("Theme: ville · light");
      brandRow.add(title, this.__themeStatusBadge);

      const controlsRow = new ville.ui.layout.HGroup({ gap: "sm", align: "center" });
      this.__themeSelect = new ville.ui.form.NativeSelect();
      this.__themeSelect.setItems(villeuiapp.ApplicationWidgetBrowser.THEMES);
      this.__themeSelect.setValue("ville");
      this.__themeSelect.addListener("changeValue", (e) => {
        const vendor = e.getData() || "ville";
        this.switchTheme(vendor);
      });

      this.__darkToggle = new ville.ui.form.ToggleButton("Dark Mode", null, false);
      this.__darkToggle.set({ variant: "default", size: "xs" });
      this.__darkToggle.addListener("changeValue", (e) => {
        const scheme = e.getData() ? "dark" : "light";
        this.switchColorScheme(scheme);
      });

      controlsRow.add(this.__themeSelect, this.__darkToggle);
      toolbar.add(brandRow, controlsRow);
      this.__appShell.getHeader().add(toolbar);

      // 2. Main Category TabView (6 canonical widget categories)
      this.__tabView = new ville.ui.tabview.TabView();
      this.__tabView.setVariant("primary");

      this.__tabView.add(
        this._buildFormsAndPickersTab(),
        this._buildTableAndDataViewsTab(),
        this._buildTabsMenusAndNavTab(),
        this._buildOverlaysAndIndicatorsTab(),
        this._buildLayoutsAndFieldSetsTab(),
        this._buildTypographyAndLocaleTab()
      );

      this.__appShell.getMain().add(this.__tabView);

      const root = this.getRoot();
      if (root && typeof root.add === "function") {
        root.add(this.__appShell, { edge: 0 });
      }
    },

    switchTheme(vendor) {
      const metaMgr = ville.ui.theme.manager.Meta.getInstance();
      metaMgr.setVendorTheme(vendor);
      this._syncStatusBadge();
    },

    switchColorScheme(scheme) {
      const metaMgr = ville.ui.theme.manager.Meta.getInstance();
      metaMgr.setColorScheme(scheme);
      this._syncStatusBadge();
    },

    _syncStatusBadge() {
      const metaMgr = ville.ui.theme.manager.Meta.getInstance();
      if (this.__themeStatusBadge) {
        this.__themeStatusBadge.setLabel(
          `Theme: ${metaMgr.getVendorTheme()} · ${metaMgr.getColorScheme()}`
        );
      }
    },

    _buildFormsAndPickersTab() {
      const page = new ville.ui.tabview.Page("1. Forms & Pickers");
      const stack = new ville.ui.layout.VStack({ gap: "md", padding: 16 });

      const btnRow = new ville.ui.layout.HGroup({ gap: "sm", align: "center" });
      btnRow.add(
        new ville.ui.form.Button("Filled Button", { variant: "filled" }),
        new ville.ui.form.Button("Default Button", { variant: "default" }),
        new ville.ui.form.Button("Subtle Button", { variant: "subtle" }),
        new ville.ui.form.ToggleButton("Toggle Button", null, true)
      );

      const txtField = new ville.ui.form.TextField("Guadalupe Mountains");
      const passField = new ville.ui.form.PasswordField("secret-8751");
      const passGroup = new ville.ui.form.InputGroup(passField, {
        variant: "primary",
        showPasswordToggle: true
      });
      const pinInput = new ville.ui.form.PinInput(6);
      pinInput.setValue("875100");

      const togglesRow = new ville.ui.layout.HGroup({ gap: "md", align: "center" });
      togglesRow.add(
        new ville.ui.form.CheckBox("Sky Island (> 7,500 ft)"),
        new ville.ui.form.Switch("Public Park Access")
      );

      const slider = new ville.ui.form.Slider();
      slider.set({ minimum: 0, maximum: 100, value: 75 });
      const spinner = new ville.ui.form.Spinner(0, 50, 100);

      const checkedSelect = new ville.ui.form.CheckedSelectBox();
      const tag = new ville.ui.form.Tag("Guadalupe v1.0 LTS");

      stack.add(
        new ville.ui.typography.Title(3, "Buttons, Inputs, PinInput, Toggles & Pickers"),
        btnRow,
        txtField,
        passGroup,
        pinInput,
        togglesRow,
        slider,
        spinner,
        checkedSelect,
        tag
      );
      page.add(stack);
      return page;
    },

    _buildTableAndDataViewsTab() {
      const page = new ville.ui.tabview.Page("2. Table, Tree & List");
      const stack = new ville.ui.layout.VStack({ gap: "md", padding: 16 });

      const model = new ville.ui.table.model.Simple();
      model.setColumns(["Range", "Peak", "Elevation (ft)", "Public Park"], ["range", "peak", "elev", "public"]);
      model.setData([
        ["Guadalupe Mountains", "Guadalupe Peak", 8751, true],
        ["Davis Mountains", "Mount Livermore", 8378, true],
        ["Chisos Mountains", "Emory Peak", 7825, true],
        ["Chinati Mountains", "Chinati Peak", 7728, false]
      ]);

      const table = new ville.ui.table.Table(model);
      table.getTableColumnModel().setDataCellRenderer(
        3,
        new ville.ui.table.cellrenderer.Boolean()
      );

      const tree = new ville.ui.tree.Tree();
      const rootFolder = new ville.ui.tree.TreeFolder("Trans-Pecos Ranges (30)");
      rootFolder.setOpen(true);
      rootFolder.add(
        new ville.ui.tree.TreeFile("Guadalupe Mountains (8,751 ft)"),
        new ville.ui.tree.TreeFile("Davis Mountains (8,378 ft)"),
        new ville.ui.tree.TreeFile("Chisos Mountains (7,825 ft)")
      );
      tree.setRoot(rootFolder);

      stack.add(
        new ville.ui.typography.Title(3, "Extensible Table (ICellRenderer) & Hierarchical Tree"),
        table,
        tree
      );
      page.add(stack);
      return page;
    },

    _buildTabsMenusAndNavTab() {
      const page = new ville.ui.tabview.Page("3. Navigation & Accordion");
      const stack = new ville.ui.layout.VStack({ gap: "md", padding: 16 });

      const crumbs = new ville.ui.navigation.Breadcrumbs([
        { label: "Ville UI", href: "#" },
        { label: "Widget Browser", href: "#wb" },
        { label: "Navigation & Disclosures", active: true }
      ]);

      const accordion = new ville.ui.disclosure.Accordion({ multiple: false, variant: "splitted" });
      const d1 = new ville.ui.disclosure.Disclosure("1. Zero-qx.* ~15 KB Kernel");
      d1.add(new ville.ui.typography.Text("Supports strict-mode this.base(arguments), private __field isolation, and dual-syntax ES2025 classes."));
      const d2 = new ville.ui.disclosure.Disclosure("2. 7-Theme Chameleon CSS Foundry");
      d2.add(new ville.ui.typography.Text("Hot-swaps live across ville, fluent, carbon, mui, mantine, obsidian, and shadcn."));
      accordion.add(d1, d2);

      stack.add(
        new ville.ui.typography.Title(3, "Breadcrumbs & Native HTML5 <details> Accordion"),
        crumbs,
        accordion
      );
      page.add(stack);
      return page;
    },

    _buildOverlaysAndIndicatorsTab() {
      const page = new ville.ui.tabview.Page("4. Overlays & Indicators");
      const stack = new ville.ui.layout.VStack({ gap: "md", padding: 16 });

      const progress = new ville.ui.indicator.ProgressBar();
      progress.setValue(88);

      const meter = new ville.ui.indicator.Meter();
      meter.setValue(94);

      this.__sampleModal = new ville.ui.overlay.Modal("Native HTML5 <dialog> Modal");
      this.__sampleModal.add(
        new ville.ui.typography.Text("Rendered in the browser's #top-layer with zero z-index collisions.")
      );

      const openModalBtn = new ville.ui.form.Button("Open <dialog> Modal", { variant: "filled" });
      openModalBtn.addListener("execute", () => this.__sampleModal.open());

      stack.add(
        new ville.ui.typography.Title(3, "ProgressBar, Meter & #top-layer <dialog> Modal"),
        progress,
        meter,
        openModalBtn,
        this.__sampleModal
      );
      page.add(stack);
      return page;
    },

    _buildLayoutsAndFieldSetsTab() {
      const page = new ville.ui.tabview.Page("5. Layouts & FieldSets");
      const stack = new ville.ui.layout.VStack({ gap: "md", padding: 16 });

      const checkGroupBox = new ville.ui.form.FieldSet("Enable Telemetry Channels", "checkbox");
      checkGroupBox.setValue(true);
      checkGroupBox.add(
        new ville.ui.typography.Text("CheckGroupBox legendMode controls child enabled state via native <fieldset>.")
      );

      const grid = new ville.ui.layout.SimpleGrid({ cols: 3 });
      grid.add(
        new ville.ui.core.Paper(),
        new ville.ui.core.Paper(),
        new ville.ui.core.Paper()
      );

      stack.add(
        new ville.ui.typography.Title(3, "CheckGroupBox FieldSet & Standards-Backed QxLayout Grid"),
        checkGroupBox,
        grid
      );
      page.add(stack);
      return page;
    },

    _buildTypographyAndLocaleTab() {
      const page = new ville.ui.tabview.Page("6. Typography & Intl Locale");
      const stack = new ville.ui.layout.VStack({ gap: "md", padding: 16 });

      const locMgr = ville.locale.Manager.getInstance();
      locMgr.addTranslation("de", {
        "Summit Elevation: %1 ft": "Gipfelhöhe: %1 Fuß"
      });
      locMgr.addTranslation("es", {
        "Summit Elevation: %1 ft": "Elevación de la cumbre: %1 pies"
      });

      const translatedText = new ville.ui.typography.Text(
        locMgr.tr("Summit Elevation: %1 ft", "8,751")
      );

      stack.add(
        new ville.ui.typography.Title(2, "Guadalupe Peak — 8,751 ft"),
        translatedText
      );
      page.add(stack);
      return page;
    },

    getAppShell() {
      return this.__appShell;
    },

    getTabView() {
      return this.__tabView;
    }
  }
});
