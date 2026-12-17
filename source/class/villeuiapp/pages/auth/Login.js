/**
 * Login Page (`villeuiapp.pages.auth.Login`).
 *
 * Features:
 *  - `villeuiapp.components.LogoAnchor` (clicking logo returns to Welcome page)
 *  - `ville.ui.form.InputGroup` (Hero primary variant with right-side `EYE` / `EYE_OFF`
 *    show/hide password toggle)
 *  - `"Forgot password?"` navigation to `/forgot-password`
 *  - 1-click Demo Role Switcher (`"WTM Enthusiast"` vs. `"WTM Admin"` to unlock the Admin Console)
 *  - Interactive Two-Factor Authentication (2FA) PIN Verification step using
 *    `ville.ui.form.PinInput(6)` whenever 2FA is enabled in Settings -> Security.
 */
qx.Class.define("villeuiapp.pages.auth.Login", {
  extend: ville.ui.core.Box,
  include: [villeuiapp.pages.MPage],

  construct() {
    super("section");
    this.addClass("wtx-auth-view");
    this.setPageTitle("Log in");

    const store = villeuiapp.data.LocalData.getInstance();

    const card = new ville.ui.core.Box("div");
    card.addClass("wtx-auth-card");

    const header = new ville.ui.core.Box("div");
    header.addClass("wtx-auth-header");

    const logoAnchor = new villeuiapp.components.LogoAnchor(null, "auth");
    logoAnchor.addListener("navigateWelcome", () => {
      this._showCredentialsStep();
      this.requestNavigation("welcome");
    });

    this.__headerTitle = new ville.ui.typography.Title(
      1,
      "Log in to your account"
    );
    this.__headerTitle.setStyles({
      fontSize: "1.35rem",
      fontWeight: "600",
      margin: "0"
    });

    this.__headerSubtitle = new ville.ui.typography.Text(
      "Enter your email and password below to log in"
    );
    this.__headerSubtitle.setStyles({
      color: "var(--wtx-text-secondary)",
      fontSize: "0.875rem"
    });

    header.add(logoAnchor, this.__headerTitle, this.__headerSubtitle);

    // Quick Demo Role Switcher (`WTM Enthusiast` vs `WTM Admin`)
    this.__roleBar = new ville.ui.core.Box("div");
    this.__roleBar.addClass("wtx-role-quick-bar");

    const roleLbl = new ville.ui.basic.Label("Demo Account:");
    roleLbl.setStyles({
      fontSize: "0.76rem",
      color: "var(--wtx-text-secondary)"
    });

    const btnRoleEnthusiast = new ville.ui.form.Button("WTM Enthusiast");
    btnRoleEnthusiast.setSize("xs");
    btnRoleEnthusiast.setVariant("default");

    const btnRoleAdmin = new ville.ui.form.Button("WTM Admin (Admin Area)");
    btnRoleAdmin.setSize("xs");
    btnRoleAdmin.setVariant("subtle");

    this.__roleBar.add(roleLbl, btnRoleEnthusiast, btnRoleAdmin);

    // 1. Credentials Form (`ville.ui.form.Form` + `LoginForm`)
    const form = new ville.ui.form.Form();

    this.__emailField = new ville.ui.form.TextField(store.getUserEmail());
    this.__emailField.setPlaceholder("email@example.com");
    this.__emailField.setAutoComplete("email");
    form.add(
      this.__emailField,
      "Email address",
      ville.ui.form.Validator.string().required().email(),
      "email"
    );

    btnRoleEnthusiast.addListener("execute", () => {
      this.__pendingRoleName = "WTM Enthusiast";
      this.__emailField.setValue("wtxmnts@villeui.com");
      btnRoleEnthusiast.setVariant("default");
      btnRoleAdmin.setVariant("subtle");
    });

    btnRoleAdmin.addListener("execute", () => {
      this.__pendingRoleName = "WTM Admin";
      this.__emailField.setValue("admin@villeui.com");
      btnRoleAdmin.setVariant("default");
      btnRoleEnthusiast.setVariant("subtle");
    });

    const forgotLink = new ville.ui.navigation.Anchor(
      "Forgot password?",
      "button"
    );
    forgotLink.setSize("xs");
    forgotLink.setStyles({
      color: "var(--wtx-text-secondary)",
      textDecoration: "underline"
    });
    forgotLink.addListener("click", (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      this.requestNavigation("forgot-password");
    });

    const passwordField = new ville.ui.form.PasswordField(
      "westtexas30",
      "Password"
    );
    passwordField.setAutoComplete("current-password");
    const passwordGroup = new ville.ui.form.InputGroup(passwordField, {
      variant: "primary",
      showPasswordToggle: true
    });
    form.add(
      passwordGroup,
      "Password",
      ville.ui.form.Validator.string().required().min(4),
      "password",
      null,
      { rightAccessory: forgotLink }
    );

    const rememberChk = new ville.ui.form.CheckBox("Remember me");
    rememberChk.setValue(true);
    form.add(rememberChk, "Remember me", null, "remember");

    const btnLogin = new ville.ui.form.Button("Log in");
    btnLogin.setVariant("filled");
    btnLogin.addListener("execute", () => {
      form.submit();
    });
    form.addButton(btnLogin, { type: "submit" });

    form.addListener("submit", (e) => {
      const data = e.getData() || {};
      const email = (data.email || "").trim();
      const isAdminEmail = email.toLowerCase() === "admin@villeui.com";
      const targetName = isAdminEmail
        ? "WTM Admin"
        : this.__pendingRoleName || store.getUserName();
      this.__pendingLoginEmail = email || store.getUserEmail();
      this.__pendingLoginName = targetName;

      if (store.isTwoFactorEnabled()) {
        this._showTwoFactorStep();
        return;
      }

      this._completeLogin();
    });

    this.__renderedForm = new villeuiapp.components.form.renderer.LoginForm(
      form
    );

    // 2. Two-Factor Authentication Step (`ville.ui.form.PinInput(6)`)
    this.__tfaStepBox = new ville.ui.core.Box("div");
    this.__tfaStepBox.addClass("wtx-auth-form-stack");
    this.__tfaStepBox.exclude();

    const pinFieldWrap = new ville.ui.core.Box("div");
    pinFieldWrap.addClass("wtx-field-group");
    pinFieldWrap.setStyles({ alignItems: "center" });

    const pinPrompt = new ville.ui.basic.Label(
      "6-Digit Authenticator Code (TOTP)"
    );
    pinPrompt.setStyles({ fontSize: "0.85rem", fontWeight: "500" });

    this.__tfaPinInput = new ville.ui.form.PinInput(6, {
      type: "number",
      placeholder: "·"
    });

    this.__tfaPinError = new ville.ui.typography.Text(
      "Please enter your 6-digit verification PIN.",
      "small"
    );
    this.__tfaPinError.addClass("wtx-forgot-error-text");
    this.__tfaPinError.exclude();

    pinFieldWrap.add(pinPrompt, this.__tfaPinInput, this.__tfaPinError);

    const btnVerifyPin = new ville.ui.form.Button("Verify & Log in");
    btnVerifyPin.setVariant("filled");
    btnVerifyPin.addClass("wtx-full-btn");

    const verifyAndProceed = () => {
      const pinVal = (this.__tfaPinInput.getValue() || "").trim();
      if (pinVal.length < 6) {
        this.__tfaPinError.show();
        return;
      }
      this.__tfaPinError.exclude();
      this._showCredentialsStep();
      this._completeLogin();
    };

    btnVerifyPin.addListener("execute", verifyAndProceed);
    this.__tfaPinInput.addListener("complete", () => {
      this.__tfaPinError.exclude();
    });

    const backLink = new ville.ui.navigation.Anchor(
      "← Back to email & password",
      "button"
    );
    backLink.setStyles({
      fontSize: "0.82rem",
      color: "var(--wtx-text-secondary)",
      textAlign: "center",
      alignSelf: "center"
    });
    backLink.addListener("click", (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      this._showCredentialsStep();
    });

    this.__tfaStepBox.add(pinFieldWrap, btnVerifyPin, backLink);

    this.__footer = new ville.ui.core.Box("div");
    this.__footer.addClass("wtx-auth-footer");
    const footerLbl = new ville.ui.basic.Label("Don't have an account?");
    const signUpLink = new ville.ui.navigation.Anchor("Sign up", "button");
    signUpLink.setStyles({
      color: "var(--wtx-text-primary)",
      textDecoration: "underline",
      fontWeight: "500"
    });
    signUpLink.addListener("click", (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      this._showCredentialsStep();
      this.requestNavigation("register");
    });
    this.__footer.add(footerLbl, signUpLink);

    card.add(
      header,
      this.__roleBar,
      this.__renderedForm,
      this.__tfaStepBox,
      this.__footer
    );
    this.add(card);
  },

  members: {
    __headerTitle: null,
    __headerSubtitle: null,
    __roleBar: null,
    __emailField: null,
    __renderedForm: null,
    __tfaStepBox: null,
    __tfaPinInput: null,
    __tfaPinError: null,
    __footer: null,
    __pendingRoleName: null,
    __pendingLoginName: null,
    __pendingLoginEmail: null,

    _showTwoFactorStep() {
      const store = villeuiapp.data.LocalData.getInstance();
      this.__headerTitle.setText("Two-factor authentication");
      this.__headerSubtitle.setText(
        `Enter the 6-digit verification PIN from your authenticator app (${store.getTwoFactorPhone()})`
      );
      this.__roleBar.exclude();
      this.__renderedForm.exclude();
      this.__footer.exclude();
      this.__tfaPinInput.setValue("");
      this.__tfaPinError.exclude();
      this.__tfaStepBox.show();
      queueMicrotask(() => this.__tfaPinInput.focus());
    },

    _showCredentialsStep() {
      this.__headerTitle.setText("Log in to your account");
      this.__headerSubtitle.setText(
        "Enter your email and password below to log in"
      );
      this.__tfaStepBox.exclude();
      this.__roleBar.show();
      this.__renderedForm.show();
      this.__footer.show();
    },

    _completeLogin() {
      const store = villeuiapp.data.LocalData.getInstance();
      const nextName = this.__pendingLoginName || store.getUserName();
      const nextEmail = this.__pendingLoginEmail || store.getUserEmail();
      store.updateUserProfile(nextName, nextEmail);
      ville.ui.overlay.Notification.show({
        title: `Welcome, ${store.getUserName()}`,
        message: store.isAdminUser()
          ? "Logged in with WTM Admin privileges. Admin Console unlocked in sidebar."
          : "Signed in to West Texas Mountain Ranges Explorer.",
        variant: "success"
      });
      this.requestNavigation("app-dashboard");
    }
  }
});
