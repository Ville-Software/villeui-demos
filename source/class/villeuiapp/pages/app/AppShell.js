/**
 * Semantic AppShell Workspace Layout (`villeuiapp.pages.app.AppShell` — `STRAT-WIDGET-01`).
 *
 * Aligns 100% with the 2026-12-01 WAI-ARIA Landmark & Scrolling Best Practices:
 *  - Flat top-level landmark siblings inside the CSS Grid AppShell root:
 *    1. `<nav aria-label="Primary">` (Collapsible left navigation sidebar on desktop;
 *       slide-out left Drawer on mobile viewports `<= 768px` toggled by the header's
 *       sidebar collapse button, matching the Laravel Starter Kits)
 *    2. `<header>` (Pinned top orientation bar containing the sidebar collapse/drawer toggle
 *       and `<nav aria-label="Breadcrumb">` `ville.ui.navigation.Breadcrumbs`)
 *    3. `<main id="main-content" tabindex="-1">` (Sole independently scrollable page body
 *       hosting `Dashboard`, `RangeSearch`, `RangeDetails`, `SettingsView`, and `AdminView`)
 *  - Uses `ville.ui.navigation.NavLink` with Inertia Kitchen Sink outline icons
 *    (`DASHBOARD`, `MOUNTAIN` with right disclosure chevron `⌄` / `›`, and indented
 *    child `NavLink` `"All Ranges"` with a subtle `1px` vertical guide line), plus
 *    a role-gated `"Administration"` section visible when logged in as `"WTM Admin"`.
 */
qx.Class.define("villeuiapp.pages.app.AppShell", {
  extend: ville.ui.core.Box,
  include: [villeuiapp.pages.MPage],

  construct() {
    super("div");
    this.addClass("wtx-appshell-grid");

    const store = villeuiapp.data.LocalData.getInstance();

    /* =====================================================================
     * 1. PRIMARY LEFT NAVIGATION LANDMARK (`<nav aria-label="Primary">`)
     * =================================================================== */
    this.__primaryNav = new ville.ui.core.Box("nav");
    this.__primaryNav.addClass("wtx-sidebar");
    this.__primaryNav.setAttribute("aria-label", "Primary");
    this.__isCollapsed = false;
    this.__mobileDrawerOpen = false;

    // Mobile Drawer Backdrop (tapping outside the drawer closes it on phones <= 768px)
    this.__mobileBackdrop = new ville.ui.core.Box("div");
    this.__mobileBackdrop.addClass("wtx-mobile-sidebar-backdrop");
    this.__mobileBackdrop.setAttribute("aria-hidden", "true");
    this.__mobileBackdrop.getContentElement().addListener("click", () => {
      this._setMobileDrawerOpen(false);
    });

    const navTop = new ville.ui.core.Box("div");
    navTop.addClass("wtx-sidebar-top");

    // Brand Logo Anchor (clicking logo returns to Welcome page)
    const brandAnchor = new villeuiapp.components.LogoAnchor(
      "West Texas Ranges",
      "sidebar"
    );
    brandAnchor.addListener("navigateWelcome", () => {
      this._setMobileDrawerOpen(false);
      this.requestNavigation("welcome");
    });

    const sectionLabel = new ville.ui.basic.Label("Platform");
    sectionLabel.addClass("wtx-sidebar-section-label");

    // Dashboard NavLink (Inertia Kitchen Sink style: left 4-square grid icon + left-aligned label)
    this.__navDashboard = new ville.ui.navigation.NavLink(
      "Dashboard",
      null,
      "DASHBOARD",
      "button"
    );
    this.__navDashboard.setActive(true);
    this.__navDashboard.addListener("execute", () => {
      this._setMobileDrawerOpen(false);
      this.showSubView("dashboard");
    });

    // Ranges Parent Disclosure NavLink (Left mountain icon + "Ranges" + right chevron)
    this.__navRangesParent = new ville.ui.navigation.NavLink(
      "Ranges",
      null,
      "MOUNTAIN",
      "button"
    );
    this.__navRangesParent.setOpened(false);

    // Collapsible Submenu Group under "Ranges" with left vertical guide line
    this.__rangesSubgroup = new ville.ui.core.Box("div");
    this.__rangesSubgroup.addClass("wtx-nav-subgroup");
    this.__rangesSubgroup.exclude();

    this.__navAllRanges = new ville.ui.navigation.NavLink(
      "All Ranges",
      null,
      null,
      "button"
    );
    this.__navAllRanges.addClass("wtx-nav-sublink");
    this.__navAllRanges.addListener("execute", () => {
      this._setMobileDrawerOpen(false);
      this.showSubView("all-ranges");
    });

    this.__rangesSubgroup.add(this.__navAllRanges);

    this.__navRangesParent.addListener("execute", () => {
      if (this.__isCollapsed && !this._isMobileViewport()) {
        this.showSubView("all-ranges");
        return;
      }
      const nextOpen = !this.__navRangesParent.getOpened();
      this.__navRangesParent.setOpened(nextOpen);
      if (nextOpen) {
        this.__rangesSubgroup.show();
      } else {
        this.__rangesSubgroup.exclude();
      }
    });

    // Role-gated "Administration" Section (only visible when logged in as WTM Admin)
    this.__adminSectionLabel = new ville.ui.basic.Label("Administration");
    this.__adminSectionLabel.addClass("wtx-sidebar-section-label");
    this.__adminSectionLabel.setStyles({ marginTop: "0.45rem" });

    this.__navAdmin = new ville.ui.navigation.NavLink(
      "WTM Admin Console",
      null,
      "SETTINGS",
      "button"
    );
    this.__navAdmin.addListener("execute", () => {
      this._setMobileDrawerOpen(false);
      this.showSubView("admin");
    });

    const syncAdminSection = () => {
      if (store.isAdminUser()) {
        this.__adminSectionLabel.show();
        this.__navAdmin.show();
      } else {
        this.__adminSectionLabel.exclude();
        this.__navAdmin.exclude();
        if (this.__activeSubView === "admin") {
          this.showSubView("dashboard");
        }
      }
    };
    syncAdminSection();

    navTop.add(
      brandAnchor,
      sectionLabel,
      this.__navDashboard,
      this.__navRangesParent,
      this.__rangesSubgroup,
      this.__adminSectionLabel,
      this.__navAdmin
    );

    // Bottom User Menu Trigger & Popover inside `<nav aria-label="Primary">`
    const navFooter = new ville.ui.core.Box("div");
    navFooter.addClass("wtx-sidebar-footer");

    this.__userPopover = new ville.ui.core.Box("div");
    this.__userPopover.addClass("wtx-user-popover");
    this.__userPopover.exclude();

    const popHeader = new ville.ui.core.Box("div");
    popHeader.addClass("wtx-user-popover-header");
    this.__popAvatar = new ville.ui.basic.Label(store.getUserInitials());
    this.__popAvatar.addClass("wtx-user-avatar");
    const popMeta = new ville.ui.core.Box("div");
    popMeta.addClass("wtx-user-popover-meta");
    this.__popName = new ville.ui.basic.Label(store.getUserName());
    this.__popName.addClass("wtx-user-popover-name");
    this.__popEmail = new ville.ui.basic.Label(store.getUserEmail());
    this.__popEmail.addClass("wtx-user-popover-email");
    popMeta.add(this.__popName, this.__popEmail);
    popHeader.add(this.__popAvatar, popMeta);

    const navPopSettings = new ville.ui.navigation.NavLink(
      "Settings",
      null,
      "SETTINGS",
      "button"
    );
    navPopSettings.addListener("execute", () => {
      this._setUserPopoverOpen(false);
      this._setMobileDrawerOpen(false);
      this.showSubView("settings");
    });

    const navPopLogout = new ville.ui.navigation.NavLink(
      "Log out",
      null,
      "LOGOUT",
      "button"
    );
    navPopLogout.addListener("execute", () => {
      this._setUserPopoverOpen(false);
      this._setMobileDrawerOpen(false);
      this.requestNavigation("welcome");
    });

    this.__userPopover.add(popHeader, navPopSettings, navPopLogout);
    this.__userPopover.getContentElement().addListener("click", (e) => {
      if (e && typeof e.stopPropagation === "function") e.stopPropagation();
    });

    this.__userTrigger = new ville.ui.core.Box("button");
    this.__userTrigger.addClass("wtx-user-trigger");
    this.__userTrigger.setAttribute("type", "button");

    const triggerLeft = new ville.ui.layout.HGroup();
    triggerLeft.setGap("xs");
    triggerLeft.setStyles({ alignItems: "center", minWidth: "0", flex: "1" });

    this.__triggerAvatar = new ville.ui.basic.Label(store.getUserInitials());
    this.__triggerAvatar.addClass("wtx-user-avatar");
    this.__triggerName = new ville.ui.basic.Label(store.getUserName());
    this.__triggerName.addClass("wtx-user-trigger-text");
    triggerLeft.add(this.__triggerAvatar, this.__triggerName);

    const upDownIconEl = ville.ui.icon.Default.createElement("CHEVRON_UP_DOWN", {
      size: 15,
      cssClass: "wtx-user-trigger-chevron"
    });
    const chevronWrap = new ville.ui.core.Box("span");
    chevronWrap.addClass("wtx-user-trigger-chevron");
    if (upDownIconEl) {
      chevronWrap.getContentElement().add(upDownIconEl);
    }

    this.__userTrigger.add(triggerLeft, chevronWrap);
    this.__userTrigger.getContentElement().addListener("click", (e) => {
      if (e && typeof e.stopPropagation === "function") e.stopPropagation();
      this._setUserPopoverOpen(!this.__popoverOpen);
    });

    // Close bottom user popover when clicking anywhere outside the popover or trigger
    if (typeof document !== "undefined") {
      this.__onDocumentOutsideClick = (evt) => {
        if (!this.__popoverOpen) return;
        const target = evt && evt.target ? evt.target : null;
        const popDom = this.__userPopover
          ? this.__userPopover.getContentElement().getDomElement()
          : null;
        const trigDom = this.__userTrigger
          ? this.__userTrigger.getContentElement().getDomElement()
          : null;
        if (
          target &&
          ((popDom && popDom.contains(target)) ||
            (trigDom && trigDom.contains(target)))
        ) {
          return;
        }
        this._setUserPopoverOpen(false);
      };
      document.addEventListener("pointerdown", this.__onDocumentOutsideClick, true);

      document.addEventListener("keydown", (evt) => {
        if (evt && evt.key === "Escape" && this.__mobileDrawerOpen) {
          this._setMobileDrawerOpen(false);
        }
      });
    }

    navFooter.add(this.__userPopover, this.__userTrigger);
    this.__primaryNav.add(navTop, navFooter);

    /* =====================================================================
     * 2. PINNED TOP HEADER LANDMARK (`<header>`) WITH `<nav aria-label="Breadcrumb">`
     * =================================================================== */
    this.__topHeader = new ville.ui.core.Box("header");
    this.__topHeader.addClass("wtx-topbar");

    const topbarLeft = new ville.ui.core.Box("div");
    topbarLeft.addClass("wtx-topbar-left");

    const btnToggleSidebar = new ville.ui.form.ActionIcon("SIDEBAR", "subtle");
    btnToggleSidebar.setAriaLabel("Toggle left navigation sidebar");
    btnToggleSidebar.setToolTipText("Collapse / Expand Primary Sidebar");
    btnToggleSidebar.addListener("execute", () => {
      if (this._isMobileViewport()) {
        const nextOpen = !this.__mobileDrawerOpen;
        if (nextOpen && this.__navRangesParent.getOpened()) {
          this.__rangesSubgroup.show();
        }
        this._setMobileDrawerOpen(nextOpen);
        return;
      }
      this.__isCollapsed = !this.__isCollapsed;
      this.__primaryNav.setAttribute(
        "data-collapsed",
        this.__isCollapsed ? "true" : "false"
      );
      this.setAttribute(
        "data-sidebar-collapsed",
        this.__isCollapsed ? "true" : "false"
      );
    });

    this.__breadcrumbs = new ville.ui.navigation.Breadcrumbs(
      [{ label: "Dashboard", current: true }],
      ">"
    );
    this.__breadcrumbs.addListener("itemClick", (e) => {
      const d = e.getData();
      if (d && d.value) {
        this.showSubView(d.value);
      }
    });

    topbarLeft.add(btnToggleSidebar, this.__breadcrumbs);

    const topbarRight = new ville.ui.layout.HGroup();
    topbarRight.addClass("wtx-topbar-right");
    topbarRight.setGap("lg");
    topbarRight.setStyles({ alignItems: "center", flexWrap: "nowrap" });

    const initialInfoText =
      "Router: Navigation API · IndexedDB: 30 Ranges Active";
    this.__idbStatusBadge = new ville.ui.core.Box("span");
    this.__idbStatusBadge.addClass("wtx-info-icon-badge");
    this.__idbStatusBadge.setAttribute("data-tooltip", initialInfoText);
    this.__idbStatusBadge.setAttribute("aria-label", initialInfoText);
    this.__idbStatusBadge.setTabIndex(0);
    const infoSvgEl = ville.ui.icon.Default.createElement("INFO", { size: 17 });
    if (infoSvgEl) {
      this.__idbStatusBadge.getContentElement().add(infoSvgEl);
    }

    const isInitialDark =
      ville.ui.theme.manager.Meta.getInstance().getColorScheme() === "dark";
    this.__topDarkToggle = new ville.ui.form.ToggleButton(
      null,
      isInitialDark ? "MOON" : "SUN",
      isInitialDark
    );
    this.__topDarkToggle.setSize("xs");
    this.__topDarkToggle.setToolTipText("Toggle Dark / Light Color Scheme");
    this.__topDarkToggle.addListener("changeValue", (e) => {
      const isDark = Boolean(e.getData());
      this.__topDarkToggle.setIcon(isDark ? "MOON" : "SUN");
      store.setAppearanceMode(isDark ? "dark" : "light");
    });

    store.addListener("changeAppearance", () => {
      const schemeDark =
        ville.ui.theme.manager.Meta.getInstance().getColorScheme() === "dark";
      if (this.__topDarkToggle.getValue() !== schemeDark) {
        this.__topDarkToggle.setValue(schemeDark);
        this.__topDarkToggle.setIcon(schemeDark ? "MOON" : "SUN");
      }
    });

    topbarRight.add(this.__idbStatusBadge, this.__topDarkToggle);

    this.__topHeader.add(topbarLeft, topbarRight);

    /* =====================================================================
     * 3. PRIMARY MAIN LANDMARK (`<main id="main-content">`) — SOLE SCROLL AREA
     * =================================================================== */
    this.__mainArea = new ville.ui.core.Box("main");
    this.__mainArea.addClass("wtx-main-content");
    this.__mainArea.setDomId("main-content");
    this.__mainArea.setAttribute("tabindex", "-1");

    // Instantiate Workspace Pages
    this.__dashboardPage = new villeuiapp.pages.Dashboard();
    this.__rangeSearchPage = new villeuiapp.pages.RangeSearch();
    this.__rangeSearchPage.exclude();
    this.__rangeDetailsPage = new villeuiapp.pages.RangeDetails();
    this.__rangeDetailsPage.exclude();
    this.__settingsPage = new villeuiapp.pages.app.SettingsView();
    this.__settingsPage.exclude();
    this.__adminPage = new villeuiapp.pages.app.AdminView();
    this.__adminPage.exclude();

    for (const pg of [
      this.__dashboardPage,
      this.__rangeSearchPage,
      this.__rangeDetailsPage,
      this.__settingsPage,
      this.__adminPage
    ]) {
      pg.addListener("navigate", (e) => {
        const d = e.getData() || {};
        if (d.route === "welcome" || d.route === "login" || d.route === "register") {
          this.requestNavigation(d.route, d.payload);
        } else {
          this.showSubView(d.route, d.payload);
        }
      });
    }

    this.__settingsPage.addListener("changeSubTab", () => {
      if (this.__activeSubView === "settings") {
        this.__breadcrumbs.setItems(this.__settingsPage.getPageBreadcrumbs());
      }
    });

    this.__mainArea.add(
      this.__dashboardPage,
      this.__rangeSearchPage,
      this.__rangeDetailsPage,
      this.__settingsPage,
      this.__adminPage
    );

    // Mount `<nav aria-label="Primary">`, mobile backdrop, `<header>`, and `<main id="main-content">` as top-level siblings!
    this.add(this.__primaryNav, this.__mobileBackdrop, this.__topHeader, this.__mainArea);

    store.addListener("changeUser", () => {
      this.__triggerAvatar.setValue(store.getUserInitials());
      this.__triggerName.setValue(store.getUserName());
      this.__popAvatar.setValue(store.getUserInitials());
      this.__popName.setValue(store.getUserName());
      this.__popEmail.setValue(store.getUserEmail());
      syncAdminSection();
    });
  },

  members: {
    __primaryNav: null,
    __mobileBackdrop: null,
    __topHeader: null,
    __mainArea: null,
    __isCollapsed: false,
    __mobileDrawerOpen: false,
    __popoverOpen: false,
    __onDocumentOutsideClick: null,
    __activeSubView: "dashboard",
    __navDashboard: null,
    __navRangesParent: null,
    __rangesSubgroup: null,
    __navAllRanges: null,
    __adminSectionLabel: null,
    __navAdmin: null,
    __userPopover: null,
    __userTrigger: null,
    __triggerAvatar: null,
    __triggerName: null,
    __popAvatar: null,
    __popName: null,
    __popEmail: null,
    __breadcrumbs: null,
    __idbStatusBadge: null,
    __topDarkToggle: null,
    __idbCount: 30,
    __routerEngine: "navigation",
    __dashboardPage: null,
    __rangeSearchPage: null,
    __rangeDetailsPage: null,
    __settingsPage: null,
    __adminPage: null,

    _isMobileViewport() {
      return (
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(max-width: 768px)").matches
      );
    },

    _setMobileDrawerOpen(open) {
      this.__mobileDrawerOpen = Boolean(open);
      this.setAttribute(
        "data-mobile-drawer-open",
        this.__mobileDrawerOpen ? "true" : "false"
      );
      this.__primaryNav.setAttribute(
        "data-mobile-open",
        this.__mobileDrawerOpen ? "true" : "false"
      );
      if (!this.__mobileDrawerOpen) {
        this._setUserPopoverOpen(false);
      }
    },

    _setUserPopoverOpen(open) {
      this.__popoverOpen = Boolean(open);
      this.__userTrigger.setAttribute("data-open", this.__popoverOpen ? "true" : "false");
      if (this.__popoverOpen) {
        this.__userPopover.show();
      } else {
        this.__userPopover.exclude();
      }
    },

    _updateStatusBadge() {
      if (!this.__idbStatusBadge) return;
      const engineLabel =
        this.__routerEngine === "navigation" ? "Navigation API" : "History API";
      const infoText = `Router: ${engineLabel} · IndexedDB: ${this.__idbCount} Ranges Active`;
      this.__idbStatusBadge.setAttribute("data-tooltip", infoText);
      this.__idbStatusBadge.setAttribute("aria-label", infoText);
    },

    setIndexedDbCount(count) {
      this.__idbCount = count;
      this._updateStatusBadge();
    },

    setRouterEngine(engine) {
      this.__routerEngine = engine || "history";
      this._updateStatusBadge();
    },

    /**
     * Switches the active view inside `<main id="main-content">`, updates the
     * semantic `<nav aria-label="Breadcrumb">` trail, and resets `<main>` scroll top.
     *
     * @param {"dashboard"|"all-ranges"|"range-detail"|"settings"|"admin"} subView
     * @param {*} [payload=null]
     * @param {boolean} [fromRouter=false] True when invoked from `ville.core.Router`
     */
    showSubView(subView, payload = null, fromRouter = false) {
      this._setMobileDrawerOpen(false);
      if (!fromRouter) {
        this.requestNavigation(subView, payload);
        return;
      }
      this.__activeSubView = subView;
      this._setUserPopoverOpen(false);

      if (subView === "dashboard") {
        this.__dashboardPage.show();
        this.__rangeSearchPage.exclude();
        this.__rangeDetailsPage.exclude();
        this.__settingsPage.exclude();
        this.__adminPage.exclude();

        this.__navDashboard.setActive(true);
        this.__navAllRanges.setActive(false);
        this.__navAdmin.setActive(false);
        this.__breadcrumbs.setItems(this.__dashboardPage.getPageBreadcrumbs());
        this.__dashboardPage.refresh();
      } else if (subView === "all-ranges") {
        this.__dashboardPage.exclude();
        this.__rangeSearchPage.show();
        this.__rangeDetailsPage.exclude();
        this.__settingsPage.exclude();
        this.__adminPage.exclude();

        this.__navDashboard.setActive(false);
        this.__navAdmin.setActive(false);
        this.__navRangesParent.setOpened(true);
        if (!this.__isCollapsed || this._isMobileViewport()) {
          this.__rangesSubgroup.show();
        }
        this.__navAllRanges.setActive(true);
        if (typeof payload === "string") {
          this.__rangeSearchPage.setSearchQuery(payload);
        } else {
          this.__rangeSearchPage.refresh();
        }
        this.__breadcrumbs.setItems(this.__rangeSearchPage.getPageBreadcrumbs());
      } else if (subView === "range-detail") {
        if (payload) {
          this.__rangeDetailsPage.loadRange(String(payload));
        }
        this.__dashboardPage.exclude();
        this.__rangeSearchPage.exclude();
        this.__rangeDetailsPage.show();
        this.__settingsPage.exclude();
        this.__adminPage.exclude();

        this.__navDashboard.setActive(false);
        this.__navAdmin.setActive(false);
        this.__navRangesParent.setOpened(true);
        if (!this.__isCollapsed || this._isMobileViewport()) {
          this.__rangesSubgroup.show();
        }
        this.__navAllRanges.setActive(true);
        this.__breadcrumbs.setItems(this.__rangeDetailsPage.getPageBreadcrumbs());
      } else if (subView === "settings") {
        this.__dashboardPage.exclude();
        this.__rangeSearchPage.exclude();
        this.__rangeDetailsPage.exclude();
        this.__settingsPage.show();
        this.__adminPage.exclude();

        this.__navDashboard.setActive(false);
        this.__navAllRanges.setActive(false);
        this.__navAdmin.setActive(false);
        this.__breadcrumbs.setItems(this.__settingsPage.getPageBreadcrumbs());
      } else if (subView === "admin") {
        this.__dashboardPage.exclude();
        this.__rangeSearchPage.exclude();
        this.__rangeDetailsPage.exclude();
        this.__settingsPage.exclude();
        this.__adminPage.show();
        this.__adminPage.refresh();

        this.__navDashboard.setActive(false);
        this.__navAllRanges.setActive(false);
        this.__navAdmin.setActive(true);
        this.__breadcrumbs.setItems(this.__adminPage.getPageBreadcrumbs());
      }

      // Scroll only `<main id="main-content">` back to top
      const mainDom = this.__mainArea.getContentElement().getDomElement();
      if (mainDom && typeof mainDom.scrollTo === "function") {
        mainDom.scrollTo(0, 0);
      } else if (mainDom) {
        mainDom.scrollTop = 0;
      }
    }
  }
});
