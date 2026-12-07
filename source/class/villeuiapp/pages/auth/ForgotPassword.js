/**
 * Forgot Password Page (`villeuiapp.pages.auth.ForgotPassword`).
 *
 * Implements the 4 user-facing states illustrated in `2026-12-03.md`:
 *  1. Initial view (`Forgot password`, `Enter your email to receive a password reset link`,
 *     `Email address` input with placeholder `email@example.com`, full-width
 *     `Email password reset link` button, and `Or, return to log in` link).
 *  2. Empty submission (`""`) -> shows red text `"The email field is required."`
 *     under the Email address textfield.
 *  3. Bad email format missing `'@'` (e.g. `"dfdslkfjdlk"`) -> shows the floating
 *     validation popup with orange `!` icon:
 *     `"Please include an '@' in the email address. '<val>' is missing an '@'."`
 *  4. User not found (valid email format not matching known user email) -> shows red
 *     text `"We can't find a user with that email address."` under the Email address field.
 *  5. Success (`sqville@gmail.com` or active user's email `wtxmnts@villeui.com`) ->
 *     shows green text `"We have emailed your password reset link."` above the form.
 */
qx.Class.define("villeuiapp.pages.auth.ForgotPassword", {
  extend: ville.ui.core.Box,
  include: [villeuiapp.pages.MPage],

  construct() {
    super("section");
    this.addClass("wtx-auth-view");
    this.setPageTitle("Forgot password");

    const store = villeuiapp.data.LocalData.getInstance();

    const card = new ville.ui.core.Box("div");
    card.addClass("wtx-auth-card");

    const header = new ville.ui.core.Box("div");
    header.addClass("wtx-auth-header");

    const logoAnchor = new villeuiapp.components.LogoAnchor(null, "auth");
    logoAnchor.addListener("navigateWelcome", () => {
      this._resetMessages();
      this.requestNavigation("welcome");
    });

    const title = new ville.ui.typography.Title(1, "Forgot password");
    title.setStyles({ fontSize: "1.35rem", fontWeight: "600", margin: "0" });

    const subtitle = new ville.ui.typography.Text(
      "Enter your email to receive a password reset link"
    );
    subtitle.setStyles({
      color: "var(--wtx-text-secondary)",
      fontSize: "0.875rem"
    });

    header.add(logoAnchor, title, subtitle);

    // Green success status message (shown on valid known user email)
    this.__successBanner = new ville.ui.typography.Text(
      "We have emailed your password reset link."
    );
    this.__successBanner.addClass("wtx-forgot-success-text");
    this.__successBanner.exclude();

    // Form Stack
    const formStack = new ville.ui.core.Box("form");
    formStack.addClass("wtx-auth-form-stack");
    formStack.setAttribute("novalidate", "novalidate");

    const fieldGroup = new ville.ui.core.Box("div");
    fieldGroup.addClass("wtx-field-group wtx-forgot-field-wrap");

    const emailLabel = new ville.ui.basic.Label("Email address");
    emailLabel.setStyles({ fontSize: "0.875rem", fontWeight: "500" });

    this.__emailField = new ville.ui.form.TextField("");
    this.__emailField.setPlaceholder("email@example.com");
    this.__emailField.setDomId("wtx-forgot-email-input");
    emailLabel.setAttribute("for", "wtx-forgot-email-input");

    // Floating Bad Email Format Popup (`Please include an '@' in the email address...`)
    this.__formatPopup = new ville.ui.core.Box("div");
    this.__formatPopup.addClass("wtx-email-format-popup");
    this.__formatPopup.exclude();

    const bangBadge = new ville.ui.basic.Label("!");
    bangBadge.addClass("wtx-email-format-popup-icon");

    this.__formatPopupText = new ville.ui.basic.Label("");
    this.__formatPopupText.addClass("wtx-email-format-popup-text");

    this.__formatPopup.add(bangBadge, this.__formatPopupText);

    // Red inline error message (`The email field is required.` / `We can't find a user with that email address.`)
    this.__errorText = new ville.ui.typography.Text("", "small");
    this.__errorText.setAttribute("role", "alert");
    this.__errorText.addClass("wtx-forgot-error-text");
    this.__errorText.exclude();

    fieldGroup.add(
      emailLabel,
      this.__emailField,
      this.__formatPopup,
      this.__errorText
    );

    const btnReset = new ville.ui.form.Button("Email password reset link");
    btnReset.setVariant("filled");
    btnReset.addClass("wtx-full-btn");
    btnReset.setAttribute("type", "submit");

    const handleResetSubmit = () => {
      const raw = (this.__emailField.getValue() || "").trim();
      this.__formatPopup.exclude();
      this.__errorText.exclude();
      this.__successBanner.exclude();

      if (!raw) {
        this.__errorText.setText("The email field is required.");
        this.__errorText.show();
        return;
      }

      if (!raw.includes("@")) {
        this.__formatPopupText.setValue(
          `Please include an '@' in the email address. '${raw}' is missing an '@'.`
        );
        this.__formatPopup.show();
        this.__emailField.focus();
        return;
      }

      const knownEmails = [
        "sqville@gmail.com",
        (store.getUserEmail() || "").toLowerCase(),
        "wtxmnts@villeui.com"
      ];

      if (!knownEmails.includes(raw.toLowerCase())) {
        this.__errorText.setText("We can't find a user with that email address.");
        this.__errorText.show();
        return;
      }

      this.__successBanner.show();
    };

    this.__emailField.addListener("input", () => {
      this.__formatPopup.exclude();
    });

    btnReset.addListener("execute", () => {
      handleResetSubmit();
    });

    formStack.getContentElement().addListener("submit", (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      handleResetSubmit();
    });

    formStack.add(fieldGroup, btnReset);

    const footer = new ville.ui.core.Box("div");
    footer.addClass("wtx-auth-footer");
    const footerLbl = new ville.ui.basic.Label("Or, return to");
    const loginLink = new ville.ui.navigation.Anchor("log in", "button");
    loginLink.setStyles({
      color: "var(--wtx-text-primary)",
      textDecoration: "underline",
      fontWeight: "500"
    });
    loginLink.addListener("click", (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      this._resetMessages();
      this.requestNavigation("login");
    });
    footer.add(footerLbl, loginLink);

    card.add(header, this.__successBanner, formStack, footer);
    this.add(card);
  },

  members: {
    __emailField: null,
    __successBanner: null,
    __formatPopup: null,
    __formatPopupText: null,
    __errorText: null,

    _resetMessages() {
      if (this.__formatPopup) this.__formatPopup.exclude();
      if (this.__errorText) this.__errorText.exclude();
      if (this.__successBanner) this.__successBanner.exclude();
    }
  }
});
