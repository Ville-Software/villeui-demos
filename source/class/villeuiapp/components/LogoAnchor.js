/**
 * Reusable West Texas Mountain Ranges Logo Anchor (`villeuiapp.components.LogoAnchor`).
 *
 * Clicking the logo sends the user back to the Welcome page (or triggers a custom
 * `"navigateWelcome"` event).
 */
qx.Class.define("villeuiapp.components.LogoAnchor", {
  extend: ville.ui.core.Box,

  /**
   * @param {string|null} [titleText=null] Optional brand caption next to the circular badge logo.
   * @param {"auth"|"sidebar"|"hero"} [sizeVariant="auth"] Visual sizing preset.
   */
  construct(titleText = null, sizeVariant = "auth") {
    super("button");

    this.setAttribute("type", "button");
    this.setToolTipText("Return to Welcome Page");

    const img = new ville.ui.basic.Image(
      "images/w_tx_mnt_ranges.jpeg",
      "West Texas Mountain Ranges Logo"
    );

    if (sizeVariant === "sidebar") {
      this.addClass("wtx-brand-row");
      img.addClass("wtx-brand-logo");
      this.add(img);
      if (titleText) {
        const lbl = new ville.ui.basic.Label(titleText);
        lbl.addClass("wtx-brand-title");
        this.add(lbl);
      }
    } else if (sizeVariant === "hero") {
      this.addClass("wtx-logo-anchor-hero");
      img.addClass("wtx-welcome-logo-img");
      this.add(img);
    } else {
      this.addClass("wtx-logo-anchor-auth");
      img.addClass("wtx-auth-logo");
      this.add(img);
    }

    this.getContentElement().addListener("click", () => {
      this.fireEvent("navigateWelcome");
    });
  },

  events: {
    /** Fired when the user clicks the logo to return to the Welcome page. */
    navigateWelcome: "qx.event.type.Event"
  }
});
