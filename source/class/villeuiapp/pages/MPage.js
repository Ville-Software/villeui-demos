/**
 * Page Contract Mixin (`villeuiapp.pages.MPage`).
 *
 * Enforces and enables common page metadata (`pageTitle`, `breadcrumbs`) and
 * navigation requests (`navigateTo(route, payload)`) across all WTM pages.
 */
qx.Mixin.define("villeuiapp.pages.MPage", {
  events: {
    /** Fired when a page requests navigation to another view or route. */
    navigate: "qx.event.type.Data"
  },

  properties: {
    /** Human-readable title for the page. */
    pageTitle: {
      check: "String",
      init: "Dashboard"
    },

    /** Array of breadcrumb descriptors (`[{ label, value, current }]`) for the top header. */
    pageBreadcrumbs: {
      check: "Array",
      nullable: true,
      init: null
    }
  },

  members: {
    /**
     * Convenience helper to request navigation from any page to another workspace route.
     *
     * @param {string} route Target route key (`"dashboard"`, `"all-ranges"`, `"range-detail"`, `"settings"`, `"welcome"`, `"login"`, `"register"`).
     * @param {*} [payload=null] Optional route parameter (e.g., `rangeId` or search query).
     */
    requestNavigation(route, payload = null) {
      this.fireDataEvent("navigate", { route, payload });
    }
  }
});
