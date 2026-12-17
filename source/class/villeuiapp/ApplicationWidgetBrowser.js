/**
 * Demo App 3 — 7-Theme Chameleon Widget Browser (`villeuiapp.ApplicationWidgetBrowser`)
 *
 * Classic Qooxdoo-style interactive Widget Browser showcasing `@villeui/core` v1.0.0
 * (`Guadalupe`) widgets across 7 category tabs with live hot-swapping across all
 * 7 Chameleon themes (`ville`, `fluent`, `carbon`, `mui`, `mantine`, `obsidian`,
 * `shadcn`) and `light`/`dark` color schemes via `ville.ui.theme.manager.Meta`.
 */
qx.Class.define("villeuiapp.ApplicationWidgetBrowser", {
  extend: ville.ui.application.Standalone,

  statics: {
    THEME_STORAGE_KEY: "ville_wb_vendor_theme",
    SCHEME_STORAGE_KEY: "ville_wb_color_scheme",
    THEMES: [
      { label: "Ville (Flagship Green)", value: "ville" },
      { label: "Microsoft Fluent 2", value: "fluent" },
      { label: "IBM Carbon v11", value: "carbon" },
      { label: "Material UI", value: "mui" },
      { label: "Mantine", value: "mantine" },
      { label: "Obsidian", value: "obsidian" },
      { label: "shadcn/ui", value: "shadcn" },
      { label: "Clean - Default", value: "clean" },
      { label: "Clean - Raised", value: "clean-raised" },
      { label: "Clean - Classic", value: "clean-classic" }
    ]
  },

  members: {
    __appShell: null,
    __tabView: null,
    __themeSelect: null,
    __darkToggle: null,
    __themeStatusBadge: null,
    __mobileThemeBtn: null,
    __themeModal: null,
    __modalThemeSelect: null,
    __modalLightBtn: null,
    __modalDarkBtn: null,
    __sampleModal: null,
    __sampleDrawer: null,
    __sampleWindow: null,
    __sampleAlertDialog: null,

    _readSavedTheme() {
      try {
        if (typeof window !== "undefined" && window.localStorage) {
          const saved = window.localStorage.getItem(
            villeuiapp.ApplicationWidgetBrowser.THEME_STORAGE_KEY
          );
          if (
            saved &&
            villeuiapp.ApplicationWidgetBrowser.THEMES.some((t) => t.value === saved)
          ) {
            return saved;
          }
        }
      } catch (_) {}
      return "ville";
    },

    _readSavedScheme() {
      try {
        if (typeof window !== "undefined" && window.localStorage) {
          const saved = window.localStorage.getItem(
            villeuiapp.ApplicationWidgetBrowser.SCHEME_STORAGE_KEY
          );
          if (saved === "dark" || saved === "light") {
            return saved;
          }
        }
      } catch (_) {}
      return "light";
    },

    main() {
      super.main();

      const metaMgr = ville.ui.theme.manager.Meta.getInstance();
      ville.core.Environment.set("ville.css.bundleAllThemes", true);

      if (typeof document !== "undefined" && document.documentElement) {
        document.documentElement.setAttribute("data-wb-signature-colors", "true");
        document.documentElement.setAttribute("data-fluent-brand", "blue");
      }

      const initialTheme = this._readSavedTheme();
      const initialScheme = this._readSavedScheme();
      metaMgr.setVendorTheme(initialTheme);
      metaMgr.setColorScheme(initialScheme);

      this.__appShell = new ville.ui.layout.AppShell({
        mode: "static",
        withBorder: false
      });
      this.__appShell.addClass("ville-wb-shell");

      // 1. Top Header with Responsive Theme Switcher & Light/Dark Toggle
      const header = this.__appShell.getHeader();
      header.addClass("ville-wb-header");

      const brandRow = new ville.ui.core.Box("div");
      brandRow.addClass("ville-wb-brand");
      const title = new ville.ui.typography.Title(3, "Ville UI - Widget Browser");
      title.addClass("ville-wb-title");
      this.__themeStatusBadge = new ville.ui.form.Tag(
        `Theme: ${initialTheme} · ${initialScheme}`
      );
      this.__themeStatusBadge.addClass("ville-wb-status-badge");
      brandRow.add(title, this.__themeStatusBadge);

      const controlsRow = new ville.ui.core.Box("div");
      controlsRow.addClass("ville-wb-controls");

      const desktopControls = new ville.ui.core.Box("div");
      desktopControls.addClass("ville-wb-controls-desktop");

      this.__themeSelect = new ville.ui.form.NativeSelect();
      this.__themeSelect.addClass("ville-wb-theme-select");
      this.__themeSelect.setItems(villeuiapp.ApplicationWidgetBrowser.THEMES);
      this.__themeSelect.setValue(initialTheme);
      this.__themeSelect.addListener("changeValue", (e) => {
        const vendor = e.getData() || "ville";
        this.switchTheme(vendor);
      });

      const isDark = initialScheme === "dark";
      this.__darkToggle = new ville.ui.form.ToggleButton(
        isDark ? "Dark" : "Light",
        isDark ? "MOON" : "SUN",
        isDark
      );
      this.__darkToggle.set({ variant: "default", size: "xs" });
      this.__darkToggle.addListener("changeValue", (e) => {
        const darkNow = Boolean(e.getData());
        this.switchColorScheme(darkNow ? "dark" : "light");
      });

      desktopControls.add(this.__themeSelect, this.__darkToggle);

      // Mobile-only (<= 768px) single button that opens the Theme & Appearance Modal
      this.__themeModal = this._buildThemeModal(initialTheme, initialScheme);
      this.__mobileThemeBtn = new ville.ui.form.Button(
        "Theme",
        isDark ? "MOON" : "SUN",
        "default"
      );
      this.__mobileThemeBtn.setSize("xs");
      this.__mobileThemeBtn.addClass("ville-wb-mobile-theme-btn");
      this.__mobileThemeBtn.setAttribute("aria-label", "Theme and appearance settings");
      this.__mobileThemeBtn.addListener("execute", () => {
        this._syncThemeControls();
        this.__themeModal.open();
      });

      controlsRow.add(desktopControls, this.__mobileThemeBtn);
      header.add(brandRow, controlsRow);

      // 2. Main Category TabView (7 canonical Qooxdoo-style widget categories)
      const mainRegion = this.__appShell.getMain();
      mainRegion.addClass("ville-wb-main");

      this.__tabView = new ville.ui.tabview.TabView();
      this.__tabView.setVariant("primary");
      this.__tabView.setStyles({
        "max-width": "1200px",
        margin: "0 auto",
        width: "100%",
        "box-sizing": "border-box"
      });

      for (const tabPage of [
        this._buildButtonsAndControlsTab(),
        this._buildFormsAndPickersTab(),
        this._buildTableAndDataViewsTab(),
        this._buildTabsMenusAndNavTab(),
        this._buildOverlaysAndIndicatorsTab(),
        this._buildLayoutsAndFieldSetsTab(),
        this._buildTypographyAndLocaleTab(),
        this._buildV1PrimitivesTab()
      ]) {
        this.__tabView.add(tabPage);
      }

      this.__appShell.getMain().add(this.__tabView);

      const root = this.getRoot();
      if (root && typeof root.add === "function") {
        root.add(this.__appShell, { edge: 0 });
      }
    },

    _buildThemeModal(initialTheme, initialScheme) {
      const modal = new ville.ui.overlay.Modal("Theme & Appearance");
      const stack = new ville.ui.core.Box("div");
      stack.addClass("ville-wb-theme-modal-stack");

      const intro = new ville.ui.typography.Text(
        "Preview any theme (including Clean Default, Raised, and Classic) and Light/Dark mode live, then close when done."
      );
      intro.setStyles({ opacity: "0.78", "font-size": "0.86rem" });

      const themeField = new ville.ui.core.Box("div");
      themeField.addClass("ville-wb-theme-modal-field");
      const themeLabel = new ville.ui.typography.Text("Design System Theme");
      themeLabel.setStyles({ "font-weight": "600", "font-size": "0.86rem" });

      this.__modalThemeSelect = new ville.ui.form.NativeSelect();
      this.__modalThemeSelect.setItems(villeuiapp.ApplicationWidgetBrowser.THEMES);
      this.__modalThemeSelect.setValue(initialTheme);
      this.__modalThemeSelect.addListener("changeValue", (e) => {
        const vendor = e.getData() || "ville";
        this.switchTheme(vendor);
      });
      themeField.add(themeLabel, this.__modalThemeSelect);

      const schemeField = new ville.ui.core.Box("div");
      schemeField.addClass("ville-wb-theme-modal-field");
      const schemeLabel = new ville.ui.typography.Text("Color Scheme");
      schemeLabel.setStyles({ "font-weight": "600", "font-size": "0.86rem" });

      const schemeRow = new ville.ui.layout.HGroup({ gap: "sm", align: "center" });
      this.__modalLightBtn = new ville.ui.form.Button(
        "Light",
        "SUN",
        initialScheme === "light" ? "filled" : "default"
      );
      this.__modalLightBtn.setStyles({ flex: "1 1 0%" });
      this.__modalLightBtn.addListener("execute", () => {
        this.switchColorScheme("light");
      });

      this.__modalDarkBtn = new ville.ui.form.Button(
        "Dark",
        "MOON",
        initialScheme === "dark" ? "filled" : "default"
      );
      this.__modalDarkBtn.setStyles({ flex: "1 1 0%" });
      this.__modalDarkBtn.addListener("execute", () => {
        this.switchColorScheme("dark");
      });

      schemeRow.add(this.__modalLightBtn, this.__modalDarkBtn);
      schemeField.add(schemeLabel, schemeRow);

      const footerRow = new ville.ui.layout.HGroup({
        gap: "sm",
        align: "center",
        justify: "flex-end"
      });
      footerRow.setStyles({ "padding-top": "0.25rem" });
      const doneBtn = new ville.ui.form.Button("Done", null, "filled");
      doneBtn.addListener("execute", () => modal.close());
      footerRow.add(doneBtn);

      stack.add(intro, themeField, schemeField, footerRow);
      modal.add(stack);
      return modal;
    },

    switchTheme(vendor) {
      const metaMgr = ville.ui.theme.manager.Meta.getInstance();
      metaMgr.setVendorTheme(vendor);
      try {
        if (typeof window !== "undefined" && window.localStorage) {
          window.localStorage.setItem(
            villeuiapp.ApplicationWidgetBrowser.THEME_STORAGE_KEY,
            vendor
          );
        }
      } catch (_) {}
      this._syncThemeControls();
    },

    switchColorScheme(scheme) {
      const metaMgr = ville.ui.theme.manager.Meta.getInstance();
      metaMgr.setColorScheme(scheme);
      try {
        if (typeof window !== "undefined" && window.localStorage) {
          window.localStorage.setItem(
            villeuiapp.ApplicationWidgetBrowser.SCHEME_STORAGE_KEY,
            scheme
          );
        }
      } catch (_) {}
      this._syncThemeControls();
    },

    _syncThemeControls() {
      const metaMgr = ville.ui.theme.manager.Meta.getInstance();
      const vendor = metaMgr.getVendorTheme();
      const scheme = metaMgr.getColorScheme();
      const isDark = scheme === "dark";

      if (this.__themeStatusBadge) {
        this.__themeStatusBadge.setLabel(`Theme: ${vendor} · ${scheme}`);
      }
      if (this.__themeSelect && this.__themeSelect.getValue() !== vendor) {
        this.__themeSelect.setValue(vendor);
      }
      if (this.__modalThemeSelect && this.__modalThemeSelect.getValue() !== vendor) {
        this.__modalThemeSelect.setValue(vendor);
      }
      if (this.__darkToggle) {
        if (Boolean(this.__darkToggle.getValue()) !== isDark) {
          this.__darkToggle.setValue(isDark);
        }
        this.__darkToggle.setLabel(isDark ? "Dark" : "Light");
        this.__darkToggle.setIcon(isDark ? "MOON" : "SUN");
      }
      if (this.__mobileThemeBtn) {
        this.__mobileThemeBtn.setIcon(isDark ? "MOON" : "SUN");
      }
      if (this.__modalLightBtn) {
        this.__modalLightBtn.setVariant(isDark ? "default" : "filled");
      }
      if (this.__modalDarkBtn) {
        this.__modalDarkBtn.setVariant(isDark ? "filled" : "default");
      }
    },

    _createSectionCard(heading, subtitle) {
      const card = new ville.ui.core.Paper();
      card.setStyles({
        padding: "1.25rem 1.35rem",
        display: "flex",
        "flex-direction": "column",
        gap: "0.85rem"
      });
      card.add(new ville.ui.typography.Title(4, heading));
      if (subtitle) {
        const sub = new ville.ui.typography.Text(subtitle);
        sub.setStyles({ opacity: "0.78", "font-size": "0.88rem" });
        card.add(sub);
      }
      return card;
    },

    // =========================================================================
    // TAB 1: Buttons, Menus & Controls
    // =========================================================================
    _buildButtonsAndControlsTab() {
      const page = new ville.ui.tabview.Page("1. Buttons & Menus");
      const stack = new ville.ui.layout.VStack({ gap: "md", padding: 12 });

      const statusText = new ville.ui.typography.Text("Last action: Ready");

      // Card 1: Button Variants
      const variantsCard = this._createSectionCard(
        "Semantic <button> Variants",
        "Native HTML5 buttons styled purely via CSS custom properties across all 7 themes."
      );
      const btnRow = new ville.ui.layout.HGroup({ gap: "sm", align: "center" });
      btnRow.setStyles({ "flex-wrap": "wrap" });

      const filledBtn = new ville.ui.form.Button("Filled", null, "filled");
      filledBtn.addListener("execute", () => statusText.setText("Last action: Clicked Filled Button"));

      const defaultBtn = new ville.ui.form.Button("Default", null, "default");
      defaultBtn.addListener("execute", () => statusText.setText("Last action: Clicked Default Button"));

      const subtleBtn = new ville.ui.form.Button("Subtle", null, "subtle");
      subtleBtn.addListener("execute", () => statusText.setText("Last action: Clicked Subtle Button"));

      const outlineBtn = new ville.ui.form.Button("Outline", null, "outline");
      outlineBtn.addListener("execute", () => statusText.setText("Last action: Clicked Outline Button"));

      const disabledBtn = new ville.ui.form.Button("Disabled", null, "default");
      disabledBtn.setEnabled(false);

      btnRow.add(filledBtn, defaultBtn, subtleBtn, outlineBtn, disabledBtn);
      variantsCard.add(btnRow, statusText);

      // Card 2: Toggle, Repeat & Popover MenuButton (with Multi-Level Submenus)
      const interactiveCard = this._createSectionCard(
        "ToggleButton, RepeatButton & Popover MenuButton (with Submenus)",
        "MenuButton opens a native #top-layer Popover Menu with nested submenus (hover or press → / ←)."
      );
      const ctrlRow = new ville.ui.layout.HGroup({ gap: "sm", align: "center" });
      ctrlRow.setStyles({ "flex-wrap": "wrap" });

      const toggleBtn = new ville.ui.form.ToggleButton("Toggle: ON", null, true);
      toggleBtn.addListener("changeValue", (e) => {
        const on = Boolean(e.getData());
        toggleBtn.setLabel(on ? "Toggle: ON" : "Toggle: OFF");
        statusText.setText(`Last action: ToggleButton is ${on ? "ON" : "OFF"}`);
      });

      let repeatCount = 0;
      const repeatBtn = new ville.ui.form.RepeatButton("Hold / Click (0)");
      repeatBtn.addListener("execute", () => {
        repeatCount += 1;
        repeatBtn.setLabel(`Hold / Click (${repeatCount})`);
      });

      const menu = new ville.ui.menu.Menu();
      const miNew = new ville.ui.menu.Button("New Workspace");
      miNew.addListener("execute", () => statusText.setText("Last action: Menu -> New Workspace"));

      // Level 3 Submenu: Parquet Compression
      const parquetSubMenu = new ville.ui.menu.Menu();
      const miSnappy = new ville.ui.menu.Button("Snappy (Fast)");
      miSnappy.addListener("execute", () =>
        statusText.setText("Last action: Menu -> Export As -> Parquet -> Snappy")
      );
      const miZstd = new ville.ui.menu.Button("Zstd (Compact)");
      miZstd.addListener("execute", () =>
        statusText.setText("Last action: Menu -> Export As -> Parquet -> Zstd")
      );
      parquetSubMenu.add(miSnappy, miZstd);

      // Level 2 Submenu: Export As
      const exportSubMenu = new ville.ui.menu.Menu();
      const miJson = new ville.ui.menu.Button("JSON (.json)");
      miJson.addListener("execute", () =>
        statusText.setText("Last action: Menu -> Export As -> JSON")
      );
      const miCsv = new ville.ui.menu.Button("CSV (.csv)");
      miCsv.addListener("execute", () =>
        statusText.setText("Last action: Menu -> Export As -> CSV")
      );
      const miParquet = new ville.ui.menu.Button("Parquet (.parquet)", null, null, parquetSubMenu);
      exportSubMenu.add(miJson, miCsv, new ville.ui.menu.Separator(), miParquet);
      const miExport = new ville.ui.menu.Button("Export As", null, null, exportSubMenu);

      // Level 2 Submenu: Quick Theme Switch
      const themeSubMenu = new ville.ui.menu.Menu();
      for (const [label, vendor] of [
        ["Ville Green", "ville"],
        ["Fluent 2", "fluent"],
        ["Carbon v11", "carbon"],
        ["shadcn/ui", "shadcn"],
        ["Clean - Default", "clean"],
        ["Clean - Raised", "clean-raised"],
        ["Clean - Classic", "clean-classic"]
      ]) {
        const miTheme = new ville.ui.menu.Button(label);
        miTheme.addListener("execute", () => {
          this.switchTheme(vendor);
          if (this.__themeSelect) this.__themeSelect.setValue(vendor);
          statusText.setText(`Last action: Menu -> Switch Theme -> ${label}`);
        });
        themeSubMenu.add(miTheme);
      }
      const miThemes = new ville.ui.menu.Button("Switch Theme", null, null, themeSubMenu);

      const miCheck = new ville.ui.menu.CheckBox("Auto-Save Changes");
      miCheck.setValue(true);
      miCheck.addListener("changeValue", (e) =>
        statusText.setText(`Last action: Auto-Save = ${Boolean(e.getData())}`)
      );
      menu.add(miNew, miExport, miThemes, new ville.ui.menu.Separator(), miCheck);

      const menuBtn = new ville.ui.form.MenuButton("Actions Menu", null, menu);

      ctrlRow.add(toggleBtn, repeatBtn, menuBtn, menu);
      interactiveCard.add(ctrlRow);

      // Card 3: Tags
      const tagsCard = this._createSectionCard("Tags & Status Pills");
      const tagRow = new ville.ui.layout.HGroup({ gap: "sm", align: "center" });
      tagRow.setStyles({ "flex-wrap": "wrap" });
      tagRow.add(
        new ville.ui.form.Tag("Guadalupe v1.0"),
        new ville.ui.form.Tag("ES2025 Pure JS"),
        new ville.ui.form.Tag("Popover API"),
        new ville.ui.form.Tag("7 Themes")
      );
      tagsCard.add(tagRow);

      stack.add(variantsCard, interactiveCard, tagsCard);
      page.add(stack);
      return page;
    },

    // =========================================================================
    // TAB 2: Forms & Pickers
    // =========================================================================
    _buildFormsAndPickersTab() {
      const page = new ville.ui.tabview.Page("2. Forms & Pickers");
      const stack = new ville.ui.layout.VStack({ gap: "md", padding: 12 });

      // Card 1: Text & Secret Inputs
      const textCard = this._createSectionCard(
        "TextField, PasswordField, TextArea & PinInput"
      );
      const txtField = new ville.ui.form.TextField("Guadalupe Mountains");
      txtField.setPlaceholder("Enter mountain range...");

      const passField = new ville.ui.form.PasswordField("secret-8751");
      const passGroup = new ville.ui.form.InputGroup(passField, {
        variant: "primary",
        showPasswordToggle: true
      });

      const textArea = new ville.ui.form.TextArea(
        "Trans-Pecos highlands above 7,500 ft elevation in West Texas."
      );
      const pinInput = new ville.ui.form.PinInput(6);
      pinInput.setValue("875100");

      textCard.add(txtField, passGroup, textArea, pinInput);

      // Card 1B: Popover DateField & Standalone DateChooser Calendar
      const calendarCard = this._createSectionCard(
        "DateField (Popover Calendar) & Standalone DateChooser",
        "Themed Intl-powered calendar widget used both in DateField's #top-layer popover and standalone."
      );
      const calRow = new ville.ui.core.Box("div");
      calRow.addClass("ville-wb-calendar-grid");

      const dateFieldCol = new ville.ui.layout.VStack({ gap: "xs" });
      dateFieldCol.addClass("ville-wb-calendar-field-col");
      const dateFieldReadout = new ville.ui.typography.Text(
        "DateField value: 2026-12-09"
      );
      const dateField = new ville.ui.form.DateField("2026-12-09");
      dateField.addListener("changeValue", (e) => {
        dateFieldReadout.setText(`DateField value: ${e.getData() || "(empty)"}`);
      });
      dateFieldCol.add(
        new ville.ui.typography.Text("DateField (click calendar icon or press ↓)"),
        dateField,
        dateFieldReadout
      );

      const standaloneCol = new ville.ui.layout.VStack({ gap: "xs" });
      standaloneCol.addClass("ville-wb-calendar-standalone-col");
      const chooserReadout = new ville.ui.typography.Text(
        "Standalone DateChooser: 2026-12-09"
      );
      const dateChooser = new ville.ui.control.DateChooser("2026-12-09");
      dateChooser.addListener("changeValue", (e) => {
        const dt = e.getData();
        const formatted = dt instanceof Date ? dateField.formatIsoDate(dt) : "(none)";
        chooserReadout.setText(`Standalone DateChooser: ${formatted}`);
      });
      standaloneCol.add(dateChooser, chooserReadout);

      calRow.add(dateFieldCol, standaloneCol);
      calendarCard.add(calRow);

      // Card 2: SelectBox, ComboBox & CheckedSelectBox
      const pickersCard = this._createSectionCard(
        "SelectBox, ComboBox & CheckedSelectBox",
        "Popover-anchored dropdowns with keyboard navigation and clean semantic HTML."
      );
      const pickerReadout = new ville.ui.typography.Text("Selected Peak: Guadalupe Peak");

      const selectBox = new ville.ui.form.SelectBox(
        [
          { label: "Guadalupe Peak (8,751 ft)", value: "guadalupe" },
          { label: "Mount Livermore (8,378 ft)", value: "livermore" },
          { label: "Emory Peak (7,825 ft)", value: "emory" },
          { label: "Chinati Peak (7,728 ft)", value: "chinati" },
          { label: "Eagle Peak (7,484 ft)", value: "eagle" }
        ],
        "guadalupe"
      );
      selectBox.addListener("changeValue", (e) => {
        pickerReadout.setText(`Selected Peak: ${e.getData() || "none"}`);
      });

      const comboBox = new ville.ui.form.ComboBox(
        ["Alpine", "Marfa", "Fort Davis", "Van Horn", "Terlingua", "El Paso"],
        "Fort Davis"
      );
      comboBox.setPlaceholder("Type or pick a West Texas town...");

      const checkedSelect = new ville.ui.form.CheckedSelectBox();
      if (typeof checkedSelect.setItems === "function") {
        checkedSelect.setItems([
          { label: "Hiking", value: "hiking" },
          { label: "Dark Skies", value: "dark-skies" },
          { label: "Backcountry Camping", value: "camping" },
          { label: "Geology", value: "geology" }
        ]);
      }

      pickersCard.add(selectBox, comboBox, checkedSelect, pickerReadout);

      // Card 3: RadioButtonGroup, CheckBox, Switch, Slider & Spinner
      const togglesCard = this._createSectionCard(
        "RadioButtonGroup, CheckBox, Switch, Slider & Spinner"
      );

      const radioGroup = new ville.ui.form.RadioButtonGroup(
        new ville.ui.layout.HBox(16)
      );
      const r1 = new ville.ui.form.RadioButton("Day Hike");
      r1.setValue(true);
      const r2 = new ville.ui.form.RadioButton("Overnight");
      const r3 = new ville.ui.form.RadioButton("Multi-Day");
      radioGroup.add(r1, r2, r3);

      const togglesRow = new ville.ui.layout.HGroup({ gap: "md", align: "center" });
      togglesRow.setStyles({ "flex-wrap": "wrap" });
      togglesRow.add(
        new ville.ui.form.CheckBox("Sky Island (> 7,500 ft)"),
        new ville.ui.form.Switch("Public Park Access")
      );

      const sliderLabel = new ville.ui.typography.Text("Elevation Filter: 75%");
      const slider = new ville.ui.form.Slider();
      slider.set({ minimum: 0, maximum: 100, value: 75 });
      slider.addListener("changeValue", (e) => {
        sliderLabel.setText(`Elevation Filter: ${e.getData()}%`);
      });

      const spinner = new ville.ui.form.Spinner(0, 50, 100);

      togglesCard.add(radioGroup, togglesRow, sliderLabel, slider, spinner);

      stack.add(textCard, calendarCard, pickersCard, togglesCard);
      page.add(stack);
      return page;
    },

    // =========================================================================
    // TAB 3: Table, Tree & Data Views
    // =========================================================================
    _buildTableAndDataViewsTab() {
      const page = new ville.ui.tabview.Page("3. Table & Tree");
      const stack = new ville.ui.layout.VStack({ gap: "md", padding: 12 });

      // Card 1: Extensible Table
      const tableCard = this._createSectionCard(
        "Extensible Data Table (ICellRenderer & Sortable Columns)",
        "Click column headers to sort; boolean column renders with cellrenderer.Boolean."
      );

      const model = new ville.ui.table.model.Simple();
      model.setColumns(
        ["Range", "Highest Peak", "Elevation (ft)", "County", "Public Park"],
        ["range", "peak", "elev", "county", "public"]
      );
      model.setData([
        ["Guadalupe Mountains", "Guadalupe Peak", 8751, "Culberson", true],
        ["Davis Mountains", "Mount Livermore", 8378, "Jeff Davis", true],
        ["Chisos Mountains", "Emory Peak", 7825, "Brewster", true],
        ["Chinati Mountains", "Chinati Peak", 7728, "Presidio", false],
        ["Eagle Mountains", "Eagle Peak", 7484, "Hudspeth", false],
        ["Franklin Mountains", "North Franklin Peak", 7192, "El Paso", true]
      ]);

      const table = new ville.ui.table.Table(model);
      table.getTableColumnModel().setDataCellRenderer(
        4,
        new ville.ui.table.cellrenderer.Boolean()
      );
      tableCard.add(table);

      // Card 2: Hierarchical Tree with Expand/Collapse controls
      const treeCard = this._createSectionCard(
        "Hierarchical Tree (TreeFolder & TreeFile)",
        "Native keyboard navigation with programmatic expandAll() and selection events."
      );
      const treeStatus = new ville.ui.typography.Text("Selected node: (none)");

      const tree = new ville.ui.tree.Tree();
      const rootFolder = new ville.ui.tree.TreeFolder("Trans-Pecos Ranges");
      rootFolder.setOpen(true);

      const skyIslands = new ville.ui.tree.TreeFolder("Sky Islands (> 7,500 ft)");
      skyIslands.setOpen(true);
      skyIslands.add(
        new ville.ui.tree.TreeFile("Guadalupe Mountains (8,751 ft)"),
        new ville.ui.tree.TreeFile("Davis Mountains (8,378 ft)"),
        new ville.ui.tree.TreeFile("Chisos Mountains (7,825 ft)"),
        new ville.ui.tree.TreeFile("Chinati Mountains (7,728 ft)")
      );

      const desertRanges = new ville.ui.tree.TreeFolder("Desert Ranges");
      desertRanges.setOpen(false);
      desertRanges.add(
        new ville.ui.tree.TreeFile("Eagle Mountains (7,484 ft)"),
        new ville.ui.tree.TreeFile("Franklin Mountains (7,192 ft)"),
        new ville.ui.tree.TreeFile("Hueco Mountains (6,767 ft)")
      );

      rootFolder.add(skyIslands, desertRanges);
      tree.setRoot(rootFolder);

      tree.addListener("changeSelection", (e) => {
        const sel = e.getData() || [];
        const first = sel[0];
        if (first && typeof first.getLabel === "function") {
          treeStatus.setText(`Selected node: ${first.getLabel()}`);
        }
      });

      const treeActions = new ville.ui.layout.HGroup({ gap: "sm", align: "center" });
      const btnExpand = new ville.ui.form.Button("Expand All", null, "default");
      btnExpand.setSize("xs");
      btnExpand.addListener("execute", () => tree.expandAll());
      const btnCollapse = new ville.ui.form.Button("Collapse Subfolders", null, "subtle");
      btnCollapse.setSize("xs");
      btnCollapse.addListener("execute", () => {
        skyIslands.setOpen(false);
        desertRanges.setOpen(false);
      });
      treeActions.add(btnExpand, btnCollapse);

      treeCard.add(treeActions, tree, treeStatus);

      stack.add(tableCard, treeCard);
      page.add(stack);
      return page;
    },

    // =========================================================================
    // TAB 4: Navigation & Disclosures
    // =========================================================================
    _buildTabsMenusAndNavTab() {
      const page = new ville.ui.tabview.Page("4. Navigation & Accordion");
      const stack = new ville.ui.layout.VStack({ gap: "md", padding: 12 });

      // Card 1: Breadcrumbs, NavLink & Burger
      const navCard = this._createSectionCard(
        "Breadcrumbs, NavLink & Burger",
        "Semantic <nav> and <a> navigation primitives."
      );
      const crumbs = new ville.ui.navigation.Breadcrumbs([
        { label: "Ville UI", href: "#" },
        { label: "Widget Browser", href: "#wb" },
        { label: "Navigation & Disclosures", active: true }
      ]);

      const navStatus = new ville.ui.typography.Text("Active NavLink: Overview");
      const navStack = new ville.ui.layout.VStack({ gap: "xs" });
      const nl1 = new ville.ui.navigation.NavLink("Overview", "#overview");
      const nl2 = new ville.ui.navigation.NavLink("Components & Themes", "#components");
      const nl3 = new ville.ui.navigation.NavLink("Qooxdoo v7 Migration", "#migration");
      [nl1, nl2, nl3].forEach((nl) => {
        nl.addListener("click", () => {
          navStatus.setText(`Active NavLink: ${nl.getLabel()}`);
        });
      });
      navStack.add(nl1, nl2, nl3);

      const burgerRow = new ville.ui.layout.HGroup({ gap: "sm", align: "center" });
      const burger = new ville.ui.navigation.Burger();
      burgerRow.add(burger, new ville.ui.typography.Text("Interactive Burger menu icon"));

      navCard.add(crumbs, navStack, navStatus, burgerRow);

      // Card 2: Native <details> Accordion
      const accCard = this._createSectionCard(
        "Native HTML5 <details> Accordion",
        "Built on native <details>/<summary> for zero-JS keyboard accessibility."
      );
      const accordion = new ville.ui.disclosure.Accordion("splitted", false);
      const d1 = new ville.ui.disclosure.Disclosure("1. Pure ES2025 Kernel (ville-kernel.js)");
      d1.add(
        new ville.ui.typography.Text(
          "Supports strict-mode this.base(arguments), private __field isolation, single-value binding, and dual-syntax ES2025 classes."
        )
      );
      const d2 = new ville.ui.disclosure.Disclosure("2. 7-Theme Chameleon CSS Foundry");
      d2.add(
        new ville.ui.typography.Text(
          "Hot-swaps live across ville, fluent, carbon, mui, mantine, obsidian, and shadcn without recompiling."
        )
      );
      const d3 = new ville.ui.disclosure.Disclosure("3. Native Popover API & <dialog> Top-Layer");
      d3.add(
        new ville.ui.typography.Text(
          "Menus, Popups, ToolTips, Modals, Drawers, and Toasts render in the browser's #top-layer with zero z-index conflicts."
        )
      );
      accordion.add(d1, d2, d3);
      accCard.add(accordion);

      stack.add(navCard, accCard);
      page.add(stack);
      return page;
    },

    // =========================================================================
    // TAB 5: Overlays, Dialogs, Toasts & Indicators
    // =========================================================================
    _buildOverlaysAndIndicatorsTab() {
      const page = new ville.ui.tabview.Page("5. Overlays & Toasts");
      const stack = new ville.ui.layout.VStack({ gap: "md", padding: 12 });

      // Card 1: Modal, Drawer & Window
      const dialogCard = this._createSectionCard(
        "Top-Layer <dialog> Modal, Slide-Out Drawer & Window",
        "Native focus trapping, Escape dismissal, and ::backdrop styling."
      );

      this.__sampleModal = new ville.ui.overlay.Modal("Native HTML5 <dialog> Modal");
      this.__sampleModal.add(
        new ville.ui.typography.Text(
          "Rendered in the browser's #top-layer with zero z-index collisions. Press Escape or click outside to close."
        )
      );

      this.__sampleDrawer = new ville.ui.overlay.Drawer("Slide-Out Inspector Drawer", "right");
      this.__sampleDrawer.setSubtitle("Extends Modal with edge placement & sticky footer");
      this.__sampleDrawer.add(
        new ville.ui.typography.Text(
          "Drawers slide smoothly from right, left, top, or bottom using native <dialog> and CSS @starting-style."
        )
      );
      const closeDrawerBtn = new ville.ui.form.Button("Close Drawer", null, "filled");
      closeDrawerBtn.addListener("execute", () => this.__sampleDrawer.close());
      this.__sampleDrawer.addFooter(closeDrawerBtn);

      this.__sampleWindow = new ville.ui.overlay.Window("Floating Tool Window");
      this.__sampleWindow.addClass("ville-wb-window");
      this.__sampleWindow.add(
        new ville.ui.typography.Text("Classic Qooxdoo-style Window built on semantic HTML5.")
      );

      const overlayBtns = new ville.ui.layout.HGroup({ gap: "sm", align: "center" });
      overlayBtns.setStyles({ "flex-wrap": "wrap" });

      const openModalBtn = new ville.ui.form.Button("Open Modal", null, "filled");
      openModalBtn.addListener("execute", () => this.__sampleModal.open());

      const openDrawerBtn = new ville.ui.form.Button("Open Right Drawer", null, "default");
      openDrawerBtn.addListener("execute", () => this.__sampleDrawer.open());

      const openWinBtn = new ville.ui.form.Button("Open Window", null, "outline");
      openWinBtn.addListener("execute", () => {
        this.__sampleWindow.open();
        this.__sampleWindow.center();
      });

      overlayBtns.add(openModalBtn, openDrawerBtn, openWinBtn);
      dialogCard.add(overlayBtns);

      // Card 2: Top-Layer Toast Notifications
      const toastCard = this._createSectionCard(
        "Popover API Toast Notifications (ville.ui.overlay.Notification)",
        "Stacked #top-layer toasts that fan out and pause countdowns on hover."
      );
      const toastBtns = new ville.ui.layout.HGroup({ gap: "sm", align: "center" });
      toastBtns.setStyles({ "flex-wrap": "wrap" });

      const tSuccess = new ville.ui.form.Button("Success Toast", null, "filled");
      tSuccess.addListener("execute", () => {
        ville.ui.overlay.Notification.success("Saved Successfully", "All 7 themes are active.");
      });
      const tInfo = new ville.ui.form.Button("Info Toast", null, "default");
      tInfo.addListener("execute", () => {
        ville.ui.overlay.Notification.info("Guadalupe v1", "Hover any toast stack to expand.");
      });
      const tWarn = new ville.ui.form.Button("Warning Toast", null, "subtle");
      tWarn.addListener("execute", () => {
        ville.ui.overlay.Notification.warning("Weather Advisory", "High winds on Guadalupe Peak.");
      });
      const tDanger = new ville.ui.form.Button("Danger Toast", null, "outline");
      tDanger.addListener("execute", () => {
        ville.ui.overlay.Notification.danger("Connection Lost", "Retrying WebTransport channel...");
      });

      toastBtns.add(tSuccess, tInfo, tWarn, tDanger);
      toastCard.add(toastBtns);

      // Card 3: ProgressBar & Meter
      const indCard = this._createSectionCard("ProgressBar & Semantic <meter>");
      const progress = new ville.ui.indicator.ProgressBar();
      progress.setValue(75);
      const meter = new ville.ui.indicator.Meter();
      meter.setValue(92);

      const progBtns = new ville.ui.layout.HGroup({ gap: "sm", align: "center" });
      const decBtn = new ville.ui.form.Button("-15%", null, "default");
      decBtn.setSize("xs");
      decBtn.addListener("execute", () => {
        progress.setValue(Math.max(0, (progress.getValue() || 0) - 15));
      });
      const incBtn = new ville.ui.form.Button("+15%", null, "filled");
      incBtn.setSize("xs");
      incBtn.addListener("execute", () => {
        progress.setValue(Math.min(100, (progress.getValue() || 0) + 15));
      });
      progBtns.add(decBtn, incBtn);

      indCard.add(progress, progBtns, meter);

      stack.add(dialogCard, toastCard, indCard);
      page.add(stack);
      return page;
    },

    // =========================================================================
    // TAB 6: Layouts, SplitPane & FieldSets
    // =========================================================================
    _buildLayoutsAndFieldSetsTab() {
      const page = new ville.ui.tabview.Page("6. Layouts & SplitPane");
      const stack = new ville.ui.layout.VStack({ gap: "md", padding: 12 });

      // Card 1: CheckGroupBox FieldSet
      const fsCard = this._createSectionCard(
        "Native <fieldset> CheckGroupBox",
        "Unchecking the legend checkbox automatically disables child controls."
      );
      const checkGroupBox = new ville.ui.form.FieldSet("Enable Telemetry Channels", "checkbox");
      checkGroupBox.setValue(true);
      checkGroupBox.add(
        new ville.ui.form.TextField("wss://telemetry.westtexas.example/stream"),
        new ville.ui.form.CheckBox("Include Barometric Pressure")
      );
      fsCard.add(checkGroupBox);

      // Card 2: Interactive Horizontal SplitPane
      const splitCard = this._createSectionCard(
        "Draggable SplitPane (ville.ui.splitpane.Pane)",
        "Drag the center handle to resize panes dynamically."
      );
      const splitPane = new ville.ui.splitpane.Pane("horizontal");
      splitPane.setStyles({
        height: "150px",
        border: "1px solid var(--ville-border-color, #e4e4e7)",
        "border-radius": "8px",
        overflow: "hidden"
      });
      const leftPane = new ville.ui.core.Paper();
      leftPane.setStyles({ padding: "1rem" });
      leftPane.add(
        new ville.ui.typography.Title(4, "Left Pane (Flex 1)"),
        new ville.ui.typography.Text("Navigation or master list region.")
      );
      const rightPane = new ville.ui.core.Paper();
      rightPane.setStyles({ padding: "1rem" });
      rightPane.add(
        new ville.ui.typography.Title(4, "Right Pane (Flex 2)"),
        new ville.ui.typography.Text("Detail inspector or live workspace canvas.")
      );
      splitPane.add(leftPane, 1);
      splitPane.add(rightPane, 2);
      splitCard.add(splitPane);

      // Card 3: Responsive SimpleGrid
      const gridCard = this._createSectionCard(
        "Responsive CSS SimpleGrid (3 Columns)"
      );
      const grid = new ville.ui.layout.SimpleGrid();
      grid.setStyles({
        display: "grid",
        "grid-template-columns": "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "1rem"
      });
      const cards = [
        ["Hueco (v0.1)", "Core OOP Kernel & Semantic HTML5 Vessels"],
        ["Chinati (v0.4)", "7-Theme Chameleon CSS Foundry"],
        ["Guadalupe (v1.0)", "236 Classes, 33 Kernel Primitives & SSR"]
      ];
      for (const [heading, desc] of cards) {
        const p = new ville.ui.core.Paper();
        p.setStyles({ padding: "1rem" });
        p.add(
          new ville.ui.typography.Title(4, heading),
          new ville.ui.typography.Text(desc)
        );
        grid.add(p);
      }
      gridCard.add(grid);

      stack.add(fsCard, splitCard, gridCard);
      page.add(stack);
      return page;
    },

    // =========================================================================
    // TAB 7: Typography & Live Intl Localization
    // =========================================================================
    _buildTypographyAndLocaleTab() {
      const page = new ville.ui.tabview.Page("7. Typography & Locale");
      const stack = new ville.ui.layout.VStack({ gap: "md", padding: 12 });

      // Card 1: Live Intl Localization Manager
      const locCard = this._createSectionCard(
        "Zero-CLDR Intl Localization (ville.locale.Manager)",
        "Click a locale button to live-translate formatted strings."
      );

      const locMgr = ville.locale.Manager.getInstance();
      locMgr.addTranslation("de", {
        "Summit Elevation: %1 ft": "Gipfelhöhe: %1 Fuß",
        "Welcome to the Widget Browser": "Willkommen im Widget-Browser"
      });
      locMgr.addTranslation("es", {
        "Summit Elevation: %1 ft": "Elevación de la cumbre: %1 pies",
        "Welcome to the Widget Browser": "Bienvenido al Explorador de Widgets"
      });

      const headline = new ville.ui.typography.Title(
        3,
        locMgr.tr("Welcome to the Widget Browser")
      );
      const translatedText = new ville.ui.typography.Text(
        locMgr.tr("Summit Elevation: %1 ft", "8,751")
      );

      const updateTranslations = () => {
        headline.setText(locMgr.tr("Welcome to the Widget Browser"));
        translatedText.setText(locMgr.tr("Summit Elevation: %1 ft", "8,751"));
      };

      const localeBtns = new ville.ui.layout.HGroup({ gap: "sm", align: "center" });
      for (const [code, label] of [
        ["en", "English (en)"],
        ["es", "Español (es)"],
        ["de", "Deutsch (de)"]
      ]) {
        const b = new ville.ui.form.Button(label, null, "default");
        b.setSize("xs");
        b.addListener("execute", () => {
          locMgr.setLocale(code);
          updateTranslations();
        });
        localeBtns.add(b);
      }

      locCard.add(localeBtns, headline, translatedText);

      // Card 2: Heading Scale
      const typeCard = this._createSectionCard("Semantic Heading & Text Scale");
      typeCard.add(
        new ville.ui.typography.Title(1, "Heading 1 — Guadalupe Peak"),
        new ville.ui.typography.Title(2, "Heading 2 — Davis Mountains"),
        new ville.ui.typography.Title(3, "Heading 3 — Chisos Basin"),
        new ville.ui.typography.Title(4, "Heading 4 — Chinati Foothills"),
        new ville.ui.typography.Text(
          "Body text adapts automatically across all 7 themes and Light/Dark color schemes."
        )
      );

      stack.add(locCard, typeCard);
      page.add(stack);
      return page;
    },

    // =========================================================================
    // TAB 8: v1.0 Universal Primitives (Sprints 1 & 2)
    // =========================================================================
    _buildV1PrimitivesTab() {
      const page = new ville.ui.tabview.Page("8. v1.0 Primitives");
      const stack = new ville.ui.layout.VStack({ gap: "md", padding: 12 });

      // 1. Alerts (`ville.ui.feedback.Alert`)
      const alertSection = this._createSectionCard(
        "Inline Alerts (ville.ui.feedback.Alert)",
        "Semantic role=status / role=alert banners with light, filled, and outline variants."
      );
      const alertStack = new ville.ui.layout.VStack({ gap: "sm" });
      const infoAlert = new ville.ui.feedback.Alert(
        "System Update",
        "All 8 Chameleon themes hot-swap with zero page reload.",
        "info"
      );
      const successAlert = new ville.ui.feedback.Alert(
        "Build Verified",
        "0 qx.* leaks and 0 Modern Web Guidance findings.",
        "success"
      );
      const warnAlert = new ville.ui.feedback.Alert(
        "Dismissible Warning",
        "Click × to test dismissal, then use Restore below.",
        "warning"
      );
      warnAlert.setDismissible(true);
      const errAlert = new ville.ui.feedback.Alert(
        "Action Required",
        "High-contrast filled error alert banner.",
        "error"
      );
      errAlert.setVariant("filled");

      const restoreAlertBtn = new ville.ui.form.Button("Restore Warning Alert", null, "default");
      restoreAlertBtn.setSize("xs");
      restoreAlertBtn.addListener("execute", () => warnAlert.showAlert());

      alertStack.add(infoAlert, successAlert, warnAlert, errAlert, restoreAlertBtn);
      alertSection.add(alertStack);

      // 2. Avatars & Badges (`ville.ui.basic.Avatar`, `ville.ui.indicator.Badge`)
      const displaySection = this._createSectionCard(
        "Avatars & Badges (ville.ui.basic.Avatar & ville.ui.indicator.Badge)",
        "Initials fallback, presence status rings, count overflow (99+), and dot indicators."
      );
      const avatarRow = new ville.ui.layout.HGroup({ gap: "md", align: "center" });
      avatarRow.setStyles({ "flex-wrap": "wrap" });
      const av1 = new ville.ui.basic.Avatar("Chris Eskew", null, "sm");
      av1.setStatus("online");
      const av2 = new ville.ui.basic.Avatar("Ville Software", null, "md");
      av2.setStatus("away");
      const av3 = new ville.ui.basic.Avatar("Guadalupe Peak", null, "lg");
      av3.setRadius("md");
      av3.setStatus("busy");
      const av4 = new ville.ui.basic.Avatar("Path B", null, "xl");
      av4.setStatus("offline");
      avatarRow.add(av1, av2, av3, av4);

      const badgeRow = new ville.ui.layout.HGroup({ gap: "sm", align: "center" });
      badgeRow.setStyles({ "flex-wrap": "wrap" });
      const bNew = new ville.ui.indicator.Badge("v1.0 LTS", "info");
      const bCount = new ville.ui.indicator.Badge(142, "error");
      const bLight = new ville.ui.indicator.Badge("Verified", "success");
      bLight.setVariant("light");
      const bOutline = new ville.ui.indicator.Badge("Beta", "warning");
      bOutline.setVariant("outline");
      const bDot = new ville.ui.indicator.Badge(null, "success");
      bDot.setDot(true);
      badgeRow.add(bNew, bCount, bLight, bOutline, bDot);
      displaySection.add(avatarRow, badgeRow);

      // 3. Loaders & Skeletons (`ville.ui.indicator.Loader`, `ville.ui.indicator.Skeleton`)
      const loadingSection = this._createSectionCard(
        "Loaders & Skeletons (ville.ui.indicator.Loader & ville.ui.indicator.Skeleton)",
        "Pure CSS loading indicators and shimmer placeholders (prefers-reduced-motion safe)."
      );
      const loaderRow = new ville.ui.layout.HGroup({ gap: "lg", align: "center" });
      loaderRow.add(
        new ville.ui.indicator.Loader("sm", "ring", "Loading ring"),
        new ville.ui.indicator.Loader("md", "dots", "Loading dots"),
        new ville.ui.indicator.Loader("md", "bars", "Loading bars"),
        new ville.ui.indicator.Loader("lg", "ring", "Loading large")
      );
      const skelRow = new ville.ui.layout.HGroup({ gap: "md", align: "center" });
      const skelAvatar = new ville.ui.indicator.Skeleton("circle", "44px", "44px");
      const skelLines = new ville.ui.indicator.Skeleton("text", "100%", null);
      skelLines.setLines(3);
      skelLines.setStyles({ flex: "1 1 auto" });
      skelRow.add(skelAvatar, skelLines);
      loadingSection.add(loaderRow, skelRow);

      // 4. Semantic Cards (`ville.ui.container.Card`)
      const cardGrid = new ville.ui.layout.SimpleGrid();
      cardGrid.setStyles({
        display: "grid",
        "grid-template-columns": "repeat(auto-fit, minmax(240px, 1fr))",
        gap: "1rem"
      });
      for (const [title, sub, variant, body] of [
        ["Outlined Card", "Default border surface", "outlined", "Semantic <article> with header, body, and footer slots."],
        ["Elevated Card", "Subtle elevation shadow", "elevated", "Supports CSS @container queries and interactive hover feedback."],
        ["Filled Card", "Tinted accent surface", "filled", "Zero utility-class lock-in; adapts automatically to all 8 themes."]
      ]) {
        const c = new ville.ui.container.Card(title, sub, variant);
        c.setInteractive(true);
        c.add(new ville.ui.typography.Text(body));
        const footBtn = new ville.ui.form.Button("Inspect", null, "subtle");
        footBtn.setSize("xs");
        c.addToFooter(footBtn);
        cardGrid.add(c);
      }

      // 5. Pagination, Stepper & AlertDialog
      const navSection = this._createSectionCard(
        "Pagination, Stepper & AlertDialog",
        "Interactive semantic <nav>, <ol> stepper, and non-dismissible <dialog role=alertdialog>."
      );
      const pageReadout = new ville.ui.typography.Text("Active page: 5 of 12");
      const pagination = new ville.ui.navigation.Pagination(12, 5);
      pagination.setShowEdges(true);
      pagination.addListener("pageChange", (e) => {
        pageReadout.setText(`Active page: ${e.getData()} of 12`);
      });

      const stepper = new ville.ui.navigation.Stepper(
        [
          { label: "Audit", description: "761 vendor rows" },
          { label: "Build", description: "Tier A primitives" },
          { label: "Verify", description: "8 themes + SSR" }
        ],
        1
      );
      stepper.setClickable(true);
      const stepBtns = new ville.ui.layout.HGroup({ gap: "sm", align: "center" });
      const prevStepBtn = new ville.ui.form.Button("Prev Step", null, "default");
      prevStepBtn.setSize("xs");
      prevStepBtn.addListener("execute", () => stepper.prevStep());
      const nextStepBtn = new ville.ui.form.Button("Next Step", null, "filled");
      nextStepBtn.setSize("xs");
      nextStepBtn.addListener("execute", () => stepper.nextStep());
      stepBtns.add(prevStepBtn, nextStepBtn);

      const alertDialogReadout = new ville.ui.typography.Text("AlertDialog status: Idle");
      this.__sampleAlertDialog = new ville.ui.overlay.AlertDialog(
        "Archive Production Snapshot?",
        "This moves the snapshot to cold storage. You can restore it later from the vault.",
        "danger"
      );
      this.__sampleAlertDialog.setConfirmLabel("Archive Snapshot");
      this.__sampleAlertDialog.addListener("confirm", () => {
        alertDialogReadout.setText("AlertDialog status: Confirmed!");
      });
      this.__sampleAlertDialog.addListener("cancel", () => {
        alertDialogReadout.setText("AlertDialog status: Cancelled.");
      });
      const openAlertDialogBtn = new ville.ui.form.Button("Open AlertDialog", null, "outline");
      openAlertDialogBtn.addListener("execute", () => this.__sampleAlertDialog.open());

      navSection.add(
        pagination,
        pageReadout,
        stepper,
        stepBtns,
        openAlertDialogBtn,
        alertDialogReadout
      );

      // 6. ButtonGroup, SearchField & SegmentedControl (Sprint 3)
      const controlsSection = this._createSectionCard(
        "ButtonGroup, SearchField & SegmentedControl",
        "Joined role=group buttons, native <input type=search> with clear button, and role=radiogroup segmented switchers."
      );
      const controlsReadout = new ville.ui.typography.Text("View: Grid · Search: (empty)");
      const btnGroup = new ville.ui.form.ButtonGroup("horizontal", true);
      btnGroup.setAriaLabel("Alignment actions");
      for (const lbl of ["Left", "Center", "Right"]) {
        const b = new ville.ui.form.Button(lbl, null, "default");
        b.setSize("sm");
        b.addListener("execute", () => {
          controlsReadout.setText(`ButtonGroup clicked: ${lbl}`);
        });
        btnGroup.add(b);
      }

      const segCtrl = new ville.ui.form.SegmentedControl(["List", "Grid", "Board"], "Grid");
      segCtrl.addListener("changeValue", (e) => {
        controlsReadout.setText(`SegmentedControl active: ${e.getData()}`);
      });

      const searchField = new ville.ui.form.SearchField("Filter West Texas ranges...");
      searchField.setDebounceMs(150);
      searchField.addListener("search", (e) => {
        const q = e.getData() || "(empty)";
        controlsReadout.setText(`SearchField query: ${q}`);
      });

      const controlsRow = new ville.ui.layout.HGroup({ gap: "md", align: "center" });
      controlsRow.setStyles({ "flex-wrap": "wrap" });
      controlsRow.add(btnGroup, segCtrl);
      controlsSection.add(controlsRow, searchField, controlsReadout);

      // 7. EmptyState & Live Validator + FieldError (Sprints 3 & 4)
      const feedbackSection = this._createSectionCard(
        "EmptyState & Live Validator + FieldError (STRAT-FORM-01)",
        "Standardized zero-data placeholder and reactive inline validation bound via Validator.bindField()."
      );
      const emptyState = new ville.ui.feedback.EmptyState(
        "No Saved Reports Yet",
        "Create your first custom query or import a dataset to populate this workspace.",
        "SEARCH"
      );
      emptyState.setSize("sm");
      const emptyCta = new ville.ui.form.Button("Create Report", null, "filled");
      emptyCta.setSize("xs");
      emptyState.addAction(emptyCta);

      const emailBox = new ville.ui.layout.VStack({ gap: "xs" });
      const emailField = new ville.ui.form.TextField("");
      emailField.setPlaceholder("Type an email address (e.g. chris@ville.software)...");
      const emailError = new ville.ui.form.FieldError();
      const emailBinding = ville.ui.form.Validator.bindField(
        emailField,
        ville.ui.form.Validator.string().required("Email is required").email("Please enter a valid email address"),
        emailError
      );
      const validateBtn = new ville.ui.form.Button("Validate Email", null, "default");
      validateBtn.setSize("xs");
      validateBtn.addListener("execute", () => emailBinding.validate());
      emailBox.add(emailField, emailError, validateBtn);

      feedbackSection.add(emptyState, emailBox);

      // 8. Full-Screen Editorial LightBox (`ville.ui.overlay.LightBox`)
      const lightboxSection = this._createSectionCard(
        "Full-Screen LightBox (ville.ui.overlay.LightBox)",
        "Native top-layer <dialog> full-bleed hero lightbox with keyboard ← / → / Escape navigation and pill Close/CTA controls."
      );
      const makeHeroSvg = (c1, c2, ridge) =>
        `data:image/svg+xml,${encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">` +
            `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">` +
            `<stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/>` +
            `</linearGradient></defs><rect width="1600" height="900" fill="url(#g)"/>` +
            `<path d="${ridge}" fill="#0a100c" fill-opacity="0.72"/></svg>`
        )}`;
      const guadalupeSlides = [
        {
          kicker: "1 · Often Overlooked, Unmistakably Grand",
          title: "Guadalupe Mountains National Park",
          description: "Rising over 3,000 feet straight above the Chihuahuan Desert, Guadalupe Mountains is one of the quietest national parks in the continental United States.",
          img: makeHeroSvg("#1c3b29", "#0f1e15", "M0,660 L340,420 L620,510 L980,260 L1320,440 L1600,360 L1600,900 L0,900 Z"),
          alt: "Guadalupe Mountains silhouette rising above the desert",
          credit: "Ville UI LightBox · Guadalupe v1.0 Showcase"
        },
        {
          kicker: "2 · Quietly Holding the Highest Ground",
          title: "Guadalupe Peak (8,751 ft) & El Capitan",
          description: "The highest natural point in Texas, flanked by El Capitan—a sheer 1,000-foot Permian limestone cliff that has guided travelers across the Southwest for centuries.",
          img: makeHeroSvg("#243949", "#101c26", "M0,700 L280,520 L680,240 L940,390 L1260,310 L1600,500 L1600,900 L0,900 Z"),
          alt: "Guadalupe Peak and El Capitan cliff silhouette",
          credit: "Ville UI LightBox · Guadalupe v1.0 Showcase"
        },
        {
          kicker: "3 · Built on an Enduring Foundation",
          title: "260-Million-Year-Old Global Reference Standard",
          description: "Preserves the finest exposed Permian-age fossil reef on Earth—the global boundary reference standard for the Middle Permian.",
          img: makeHeroSvg("#3f2e21", "#18110c", "M0,680 L420,470 L760,330 L1120,410 L1600,290 L1600,900 L0,900 Z"),
          alt: "Permian reef limestone escarpment silhouette",
          credit: "Ville UI LightBox · Guadalupe v1.0 Showcase"
        }
      ];
      this.__sampleLightBox = new ville.ui.overlay.LightBox(guadalupeSlides, "fullscreen");
      const lbBtns = new ville.ui.layout.HGroup({ gap: "sm", align: "center" });
      lbBtns.setStyles({ "flex-wrap": "wrap" });
      const openFullLbBtn = new ville.ui.form.Button("Open Full-Screen LightBox", null, "filled");
      openFullLbBtn.addListener("execute", () => {
        this.__sampleLightBox.setMode("fullscreen");
        this.__sampleLightBox.openAt(0);
      });
      const openContainedLbBtn = new ville.ui.form.Button("Open Contained LightBox", null, "outline");
      openContainedLbBtn.addListener("execute", () => {
        this.__sampleLightBox.setMode("contained");
        this.__sampleLightBox.openAt(0);
      });
      lbBtns.add(openFullLbBtn, openContainedLbBtn);
      lightboxSection.add(lbBtns);

      stack.add(
        alertSection,
        displaySection,
        loadingSection,
        cardGrid,
        navSection,
        controlsSection,
        feedbackSection,
        lightboxSection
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
