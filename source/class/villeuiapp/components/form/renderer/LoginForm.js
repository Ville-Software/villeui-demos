/**
 * Login Form Renderer (`villeuiapp.components.form.renderer.LoginForm`).
 *
 * Extends canonical `ville.ui.form.renderer.Abstract` to render the Login `<form>`
 * with right-aligned `"Forgot your password?"` link on the Password label row,
 * Remember me checkbox, and full-width `"Log in"` submit button.
 */
qx.Class.define("villeuiapp.components.form.renderer.LoginForm", {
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
