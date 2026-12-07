/**
 * Register Form Renderer (`villeuiapp.components.form.renderer.RegisterForm`).
 *
 * Extends canonical `ville.ui.form.renderer.Abstract` to render the 4-field
 * Registration `<form>` (`Name`, `Email address`, `Password`, `Confirm password`)
 * and full-width `"Create account"` submit button.
 */
qx.Class.define("villeuiapp.components.form.renderer.RegisterForm", {
  extend: ville.ui.form.renderer.Abstract,

  construct(form) {
    super(form);
    this.addClass("wtx-auth-form-stack");
  },

  members: {
    // overridden
    addButton(button, options) {
      button.addClass("wtx-full-btn");
      super.addButton(button, options);
    }
  }
});
