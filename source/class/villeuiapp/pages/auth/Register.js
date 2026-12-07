/**
 * Register Page (`villeuiapp.pages.auth.Register`).
 *
 * Uses `villeuiapp.components.LogoAnchor`, `ville.ui.form.InputGroup` (Hero primary
 * variant with right-side `EYE` / `EYE_OFF` show/hide password toggle), and
 * `ville.ui.form.Form` + `villeuiapp.components.form.renderer.RegisterForm`.
 */
qx.Class.define("villeuiapp.pages.auth.Register", {
  extend: ville.ui.core.Box,
  include: [villeuiapp.pages.MPage],

  construct() {
    super("section");
    this.addClass("wtx-auth-view");
    this.setPageTitle("Create an account");

    const store = villeuiapp.data.LocalData.getInstance();

    const card = new ville.ui.core.Box("div");
    card.addClass("wtx-auth-card");

    const header = new ville.ui.core.Box("div");
    header.addClass("wtx-auth-header");

    const logoAnchor = new villeuiapp.components.LogoAnchor(null, "auth");
    logoAnchor.addListener("navigateWelcome", () => {
      this.requestNavigation("welcome");
    });

    const title = new ville.ui.typography.Title(1, "Create an account");
    title.setStyles({ fontSize: "1.35rem", fontWeight: "600", margin: "0" });

    const subtitle = new ville.ui.typography.Text(
      "Enter your details below to create your account"
    );
    subtitle.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.875rem" });

    header.add(logoAnchor, title, subtitle);

    const form = new ville.ui.form.Form();

    const nameField = new ville.ui.form.TextField(store.getUserName());
    nameField.setPlaceholder("Full name");
    nameField.setAutoComplete("name");
    form.add(
      nameField,
      "Name",
      ville.ui.form.Validator.string().required(),
      "name"
    );

    const emailField = new ville.ui.form.TextField(store.getUserEmail());
    emailField.setPlaceholder("email@example.com");
    emailField.setAutoComplete("email");
    form.add(
      emailField,
      "Email address",
      ville.ui.form.Validator.string().required().email(),
      "email"
    );

    const passField = new ville.ui.form.PasswordField("", "Password");
    passField.setAutoComplete("new-password");
    const passGroup = new ville.ui.form.InputGroup(passField, {
      variant: "primary",
      showPasswordToggle: true
    });
    form.add(passGroup, "Password", null, "password");

    const confirmField = new ville.ui.form.PasswordField("", "Confirm password");
    confirmField.setAutoComplete("new-password");
    const confirmGroup = new ville.ui.form.InputGroup(confirmField, {
      variant: "primary",
      showPasswordToggle: true
    });
    form.add(confirmGroup, "Confirm password", null, "confirmPassword");

    const btnCreate = new ville.ui.form.Button("Create account");
    btnCreate.setVariant("filled");
    btnCreate.addListener("execute", () => {
      form.submit();
    });
    form.addButton(btnCreate, { type: "submit" });

    form.addListener("submit", (e) => {
      const data = e.getData() || {};
      store.updateUserProfile(data.name, data.email);
      this.requestNavigation("app-dashboard");
    });

    const renderedForm = new villeuiapp.components.form.renderer.RegisterForm(form);

    const footer = new ville.ui.core.Box("div");
    footer.addClass("wtx-auth-footer");
    const footerLbl = new ville.ui.basic.Label("Already have an account?");
    const loginLink = new ville.ui.navigation.Anchor("Log in", "button");
    loginLink.setStyles({
      color: "var(--wtx-text-primary)",
      textDecoration: "underline",
      fontWeight: "500"
    });
    loginLink.addListener("click", (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      this.requestNavigation("login");
    });
    footer.add(footerLbl, loginLink);

    card.add(header, renderedForm, footer);
    this.add(card);
  }
});
