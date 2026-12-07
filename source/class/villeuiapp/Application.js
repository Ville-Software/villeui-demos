/**
 * West Texas Mountain Ranges Explorer — Ville UI (`villeuiapp.Application`)
 * Multi-File Modular Architecture (Pre-Stage 8 + Stage 8 Showcase)
 *
 * Orchestrates:
 *  - `villeuiapp.data.LocalData` & `villeuiapp.data.IndexDB`
 *  - Welcome Page (with `villeuiapp.components.LogoAnchor`)
 *  - `villeuiapp.pages.auth.Login`, `villeuiapp.pages.auth.Register`, & `villeuiapp.pages.auth.ForgotPassword`
 *  - `villeuiapp.pages.app.AppShell` (Semantic `<nav aria-label="Primary">`,
 *    pinned `<header>` with `ville.ui.navigation.Breadcrumbs`, and independently
 *    scrolling `<main id="main-content">`)
 *
 * @asset(villeuiapp/images/*)
 * @asset(villeuiapp/js/*)
 * @external(villeuiapp/css/bundle.min.css)
 */
qx.Class.define("villeuiapp.Application", {
  extend: ville.ui.application.Standalone,

  members: {
    /**
     * Application startup entry point called by `ville.core.Init.ready()`.
     */
    main() {
      super.main();

      const appRoot = this.getRoot();
      appRoot.setAppearance("appshell");

      const store = villeuiapp.data.LocalData.getInstance();
      store._applyVendorTheme(store.getVendorTheme());
      store._applyAppearanceMode(store.getAppearanceMode());

      if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
        const mq = window.matchMedia("(prefers-color-scheme: dark)");
        if (typeof mq.addEventListener === "function") {
          mq.addEventListener("change", () => {
            if (store.getAppearanceMode() === "system") {
              store._applyAppearanceMode("system");
            }
          });
        }
      }

      const rootContainer = new ville.ui.core.Box("div");
      rootContainer.addClass("wtx-root-shell");

      // 1. Welcome Page
      const welcomeView = this._createWelcomeView();

      // 2. Auth Pages (`Login`, `Register`, `ForgotPassword`)
      const loginPage = new villeuiapp.pages.auth.Login();
      loginPage.exclude();

      const registerPage = new villeuiapp.pages.auth.Register();
      registerPage.exclude();

      const forgotPasswordPage = new villeuiapp.pages.auth.ForgotPassword();
      forgotPasswordPage.exclude();

      // 3. Semantic AppShell (`<nav aria-label="Primary">` + `<header>` + `<main id="main-content">`)
      const workspaceShell = new villeuiapp.pages.app.AppShell();
      workspaceShell.exclude();

      rootContainer.add(
        welcomeView,
        loginPage,
        registerPage,
        forgotPasswordPage,
        workspaceShell
      );
      appRoot.add(rootContainer);

      const applyRouteView = (route, payload = null) => {
        if (route === "welcome") {
          welcomeView.show();
          loginPage.exclude();
          registerPage.exclude();
          forgotPasswordPage.exclude();
          workspaceShell.exclude();
        } else if (route === "login") {
          welcomeView.exclude();
          loginPage.show();
          registerPage.exclude();
          forgotPasswordPage.exclude();
          workspaceShell.exclude();
        } else if (route === "register") {
          welcomeView.exclude();
          loginPage.exclude();
          registerPage.show();
          forgotPasswordPage.exclude();
          workspaceShell.exclude();
        } else if (route === "forgot-password") {
          welcomeView.exclude();
          loginPage.exclude();
          registerPage.exclude();
          forgotPasswordPage.show();
          workspaceShell.exclude();
        } else if (route === "app-dashboard" || route === "dashboard") {
          welcomeView.exclude();
          loginPage.exclude();
          registerPage.exclude();
          forgotPasswordPage.exclude();
          workspaceShell.show();
          workspaceShell.showSubView("dashboard", null, true);
        } else if (
          route === "all-ranges" ||
          route === "range-detail" ||
          route === "settings" ||
          route === "admin"
        ) {
          welcomeView.exclude();
          loginPage.exclude();
          registerPage.exclude();
          forgotPasswordPage.exclude();
          workspaceShell.show();
          workspaceShell.showSubView(route, payload, true);
        }
      };

      const router = ville.core.Router.getInstance();
      router
        .addRoute("/welcome", "welcome")
        .addRoute("/login", "login")
        .addRoute("/register", "register")
        .addRoute("/forgot-password", "forgot-password")
        .addRoute("/dashboard", "dashboard")
        .addRoute("/ranges", "all-ranges")
        .addRoute("/ranges/:id", "range-detail")
        .addRoute("/settings", "settings")
        .addRoute("/admin", "admin");

      router.addListener("changeRoute", (e) => {
        const ctx = e.getData() || {};
        if (ctx.name === "range-detail") {
          applyRouteView(
            "range-detail",
            ctx.params && ctx.params.id ? ctx.params.id : null
          );
        } else {
          applyRouteView(ctx.name, ctx.state || null);
        }
      });

      const switchScreen = (route, payload = null) => {
        if (route === "welcome") {
          router.navigate("/welcome");
        } else if (route === "login") {
          router.navigate("/login");
        } else if (route === "register") {
          router.navigate("/register");
        } else if (route === "forgot-password") {
          router.navigate("/forgot-password");
        } else if (route === "app-dashboard" || route === "dashboard") {
          router.navigate("/dashboard");
        } else if (route === "all-ranges") {
          router.navigate("/ranges", { state: payload });
        } else if (route === "range-detail") {
          const rangeId = payload
            ? encodeURIComponent(String(payload))
            : "chisos-mountains";
          router.navigate(`/ranges/${rangeId}`);
        } else if (route === "settings") {
          router.navigate("/settings");
        } else if (route === "admin") {
          router.navigate("/admin");
        }
      };

      for (const page of [
        loginPage,
        registerPage,
        forgotPasswordPage,
        workspaceShell
      ]) {
        page.addListener("navigate", (e) => {
          const d = e.getData() || {};
          switchScreen(d.route, d.payload);
        });
      }

      this.__switchScreen = switchScreen;

      // Seed & load all 30 ranges from IndexedDB via centralized `villeuiapp.data.IndexDB`
      villeuiapp.data.IndexDB.getInstance()
        .loadAllRanges()
        .then((ranges) => {
          workspaceShell.setIndexedDbCount(ranges.length);
        });

      router.start("/welcome");
      workspaceShell.setRouterEngine(router.getEngine());
    },

    /**
     * Builds the Welcome landing screen (2-column split card with `LogoAnchor`).
     *
     * @returns {ville.ui.core.Box}
     * @protected
     */
    _createWelcomeView() {
      const welcomeView = new ville.ui.core.Box("div");
      welcomeView.addClass("wtx-welcome-view");

      const topBar = new ville.ui.core.Box("header");
      topBar.addClass("wtx-welcome-topbar");

      const btnLogin = new ville.ui.form.Button("Log in");
      btnLogin.setVariant("subtle");
      btnLogin.setSize("sm");
      btnLogin.addListener("execute", () => this.__switchScreen("login"));

      const btnRegister = new ville.ui.form.Button("Register");
      btnRegister.setVariant("default");
      btnRegister.setSize("sm");
      btnRegister.addListener("execute", () => this.__switchScreen("register"));

      topBar.add(btnLogin, btnRegister);

      const center = new ville.ui.core.Box("main");
      center.addClass("wtx-welcome-center");

      const card = new ville.ui.core.Box("div");
      card.addClass("wtx-welcome-card");

      const left = new ville.ui.core.Box("div");
      left.addClass("wtx-welcome-left");

      const title = new ville.ui.typography.Title(1, "Let's get started");
      title.setStyles({ fontSize: "1.35rem", fontWeight: "600", margin: "0" });

      const desc = new ville.ui.typography.Text(
        "West Texas has an incredibly rich Trans-Pecos mountain ecosystem. Explore all 30 mountain ranges locally with IndexedDB & Ville UI."
      );
      desc.setStyles({
        color: "var(--wtx-text-secondary)",
        fontSize: "0.92rem",
        lineHeight: "1.55"
      });

      const stepRow1 = new ville.ui.core.Box("div");
      stepRow1.addClass("wtx-welcome-step-row");
      const dot1 = new ville.ui.core.Box("span");
      dot1.addClass("wtx-welcome-step-dot");
      const txt1 = new ville.ui.basic.Label("Explore the ");
      const link1 = new ville.ui.basic.Label("30 West Texas Ranges ↗");
      link1.addClass("wtx-accent-link");
      link1.getContentElement().addListener("click", () => {
        this.__switchScreen("all-ranges");
      });
      stepRow1.add(dot1, txt1, link1);

      const stepRow2 = new ville.ui.core.Box("div");
      stepRow2.addClass("wtx-welcome-step-row");
      const dot2 = new ville.ui.core.Box("span");
      dot2.addClass("wtx-welcome-step-dot");
      const txt2 = new ville.ui.basic.Label("Log in to your ");
      const link2 = new ville.ui.basic.Label("Range Explorer Dashboard ↗");
      link2.addClass("wtx-accent-link");
      link2.getContentElement().addListener("click", () => {
        this.__switchScreen("login");
      });
      stepRow2.add(dot2, txt2, link2);

      left.add(title, desc, stepRow1, stepRow2);

      const right = new ville.ui.core.Box("div");
      right.addClass("wtx-welcome-right");
      const heroLogo = new villeuiapp.components.LogoAnchor(null, "hero");
      right.add(heroLogo);

      card.add(left, right);
      center.add(card);

      const footer = new ville.ui.core.Box("footer");
      footer.setStyles({
        textAlign: "center",
        fontSize: "0.78rem",
        color: "var(--wtx-text-muted)"
      });
      footer.add(
        new ville.ui.typography.Text(
          "Powered by Ville UI (@villeui/core) · 30 Trans-Pecos Ranges Dataset v4.0 · IndexedDB + localStorage"
        )
      );

      welcomeView.add(topBar, center, footer);
      return welcomeView;
    }
  }
});
