/**
 * Range Field Note Form Renderer (`villeuiapp.components.form.renderer.NoteForm`).
 *
 * Extends canonical `ville.ui.form.renderer.Abstract` for the compact 20% width
 * Notes sidebar on `RangeDetails.js`.
 */
qx.Class.define("villeuiapp.components.form.renderer.NoteForm", {
  extend: ville.ui.form.renderer.Abstract,

  construct(form) {
    super(form);
    this.setGap("sm");
  },

  members: {
    // overridden
    addButton(button, options) {
      button.setStyles({ alignSelf: "flex-start" });
      super.addButton(button, options);
    }
  }
});
