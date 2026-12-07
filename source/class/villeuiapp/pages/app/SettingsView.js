/**
 * Settings Workspace View (`villeuiapp.pages.app.SettingsView`).
 *
 * Hosts the left vertical `ville.ui.tabview.TabView("left", "default")` with
 * `villeuiapp.pages.settings.Profile`, `villeuiapp.pages.settings.Security`,
 * and `villeuiapp.pages.settings.Appearance`.
 */
qx.Class.define("villeuiapp.pages.app.SettingsView", {
  extend: ville.ui.core.Box,
  include: [villeuiapp.pages.MPage],

  construct() {
    super("div");
    this.addClass("wtx-settings-container");
    this.setPageTitle("Profile settings");
    this.setPageBreadcrumbs([{ label: "Profile settings", current: true }]);

    const headerStack = new ville.ui.layout.VStack("flex-start");
    headerStack.setGap("xs");
    const mainTitle = new ville.ui.typography.Title(1, "Settings");
    mainTitle.setStyles({ fontSize: "1.35rem", fontWeight: "600", margin: "0" });
    const mainSub = new ville.ui.typography.Text(
      "Manage your profile and account settings"
    );
    mainSub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.875rem" });
    headerStack.add(mainTitle, mainSub);

    // Default variant in `ville` theme is Hero UI `primary` pill track (`"default"`),
    // with smooth selection indicator animation enabled by default (`animateSelection: true`).
    this.__tabView = new ville.ui.tabview.TabView("left", "default");
    this.__tabView.setUseViewTransition(true);
    this.__tabView.setStyles({ width: "100%", minHeight: "24rem" });

    this.__tabProfile = new villeuiapp.pages.settings.Profile();
    this.__tabProfile.addListener("navigate", (e) => {
      this.fireDataEvent("navigate", e.getData());
    });

    this.__tabSecurity = new villeuiapp.pages.settings.Security();

    this.__tabAppearance = new villeuiapp.pages.settings.Appearance(this.__tabView);

    this.__tabView.add(this.__tabProfile);
    this.__tabView.add(this.__tabSecurity);
    this.__tabView.add(this.__tabAppearance);

    this.__tabView.addListener("changeSelection", () => {
      const sel = this.__tabView.getSelection();
      const activePage = sel && sel[0];
      let bcLabel = "Profile settings";
      if (activePage === this.__tabSecurity) {
        bcLabel = "Security settings";
      } else if (activePage === this.__tabAppearance) {
        bcLabel = "Appearance settings";
      }
      this.setPageTitle(bcLabel);
      this.setPageBreadcrumbs([{ label: bcLabel, current: true }]);
      this.fireDataEvent("changeSubTab", bcLabel);
    });

    this.add(headerStack, this.__tabView);
  },

  events: {
    /** Fired when the user switches between Profile, Security, and Appearance tabs. */
    changeSubTab: "qx.event.type.Data"
  },

  members: {
    __tabView: null,
    __tabProfile: null,
    __tabSecurity: null,
    __tabAppearance: null
  }
});
