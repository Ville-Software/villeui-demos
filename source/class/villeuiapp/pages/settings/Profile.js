/**
 * Profile Settings Tab Page (`villeuiapp.pages.settings.Profile`).
 *
 * Includes Profile form (`Name`, `Email address`, `Save`) and the Two-Dialog
 * Delete Account workflow with the 5-second `ville.ui.indicator.ProgressBar` test.
 */
qx.Class.define("villeuiapp.pages.settings.Profile", {
  extend: ville.ui.tabview.Page,
  include: [villeuiapp.pages.MPage],

  construct() {
    super("Profile");
    this.setLayout(new ville.ui.layout.VBox(14));
    this.setPageTitle("Profile settings");

    const store = villeuiapp.data.LocalData.getInstance();

    const profileTitle = new ville.ui.typography.Title(3, "Profile");
    profileTitle.setStyles({ fontSize: "1rem", fontWeight: "600", margin: "0" });
    const profileSub = new ville.ui.typography.Text(
      "Update your name and email address"
    );
    profileSub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.84rem" });

    const nameGroup = new ville.ui.core.Box("div");
    nameGroup.addClass("wtx-field-group");
    const nameLbl = new ville.ui.basic.Label("Name");
    nameLbl.setStyles({ fontSize: "0.85rem", fontWeight: "500" });
    const nameInput = new ville.ui.form.TextField(store.getUserName());
    nameGroup.add(nameLbl, nameInput);

    const emailGroup = new ville.ui.core.Box("div");
    emailGroup.addClass("wtx-field-group");
    const emailLbl = new ville.ui.basic.Label("Email address");
    emailLbl.setStyles({ fontSize: "0.85rem", fontWeight: "500" });
    const emailInput = new ville.ui.form.TextField(store.getUserEmail());
    emailGroup.add(emailLbl, emailInput);

    store.addListener("changeUser", () => {
      nameInput.setValue(store.getUserName());
      emailInput.setValue(store.getUserEmail());
    });

    const saveRow = new ville.ui.layout.HGroup();
    saveRow.setGap("sm");
    saveRow.setStyles({ alignItems: "center", flexWrap: "wrap" });

    const btnSave = new ville.ui.form.Button("Save");
    btnSave.setVariant("filled");
    btnSave.setSize("sm");

    const btnToggleRole = new ville.ui.form.Button(
      store.isAdminUser()
        ? "Switch Role → WTM Enthusiast"
        : "Switch Role → WTM Admin"
    );
    btnToggleRole.setVariant("default");
    btnToggleRole.setSize("sm");

    const savedFeedback = new ville.ui.basic.Label("");
    savedFeedback.addClass("wtx-theme-accent-text");

    store.addListener("changeUser", () => {
      btnToggleRole.setLabel(
        store.isAdminUser()
          ? "Switch Role → WTM Enthusiast"
          : "Switch Role → WTM Admin"
      );
    });

    btnSave.addListener("execute", () => {
      store.updateUserProfile(nameInput.getValue(), emailInput.getValue());
      savedFeedback.setValue("Saved to localStorage.");
      ville.ui.overlay.Notification.success(
        "Profile Saved",
        `Updated active session to ${store.getUserName()} (${store.getUserEmail()}).`
      );
    });

    btnToggleRole.addListener("execute", () => {
      if (store.isAdminUser()) {
        store.updateUserProfile("WTM Enthusiast", "wtxmnts@villeui.com");
        ville.ui.overlay.Notification.info(
          "Switched to WTM Enthusiast",
          "Standard Explorer role active."
        );
      } else {
        store.updateUserProfile("WTM Admin", "admin@villeui.com");
        ville.ui.overlay.Notification.success(
          "Switched to WTM Admin",
          "Administration Console unlocked in the left navigation bar."
        );
      }
    });

    saveRow.add(btnSave, btnToggleRole, savedFeedback);

    // Delete Account Section + 2 Dialogs with 5-Second ProgressBar
    const deleteTitle = new ville.ui.typography.Title(3, "Delete account");
    deleteTitle.setStyles({
      fontSize: "1rem",
      fontWeight: "600",
      margin: "1.25rem 0 0"
    });
    const deleteSub = new ville.ui.typography.Text(
      "Delete your account and all of its resources"
    );
    deleteSub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.84rem" });

    const dangerCard = new ville.ui.core.Box("div");
    dangerCard.addClass("wtx-danger-zone");
    const dangerHeading = new ville.ui.basic.Label("Warning");
    dangerHeading.setStyles({ fontWeight: "600", fontSize: "0.9rem" });
    const dangerDesc = new ville.ui.basic.Label(
      "Please proceed with caution, this cannot be undone."
    );
    dangerDesc.setStyles({ fontSize: "0.82rem", color: "var(--wtx-text-secondary)" });

    const btnDeleteAccount = new ville.ui.form.Button("Delete account");
    btnDeleteAccount.setSize("sm");
    btnDeleteAccount.setStyles({
      backgroundColor: "var(--wtx-danger-btn)",
      color: "#ffffff",
      border: "none",
      alignSelf: "flex-start"
    });

    // Dialog 1: Warning + "Delete my account" TextField + 5s ProgressBar
    const deleteWarnDialog = new ville.ui.overlay.Modal("Delete Account Confirmation");
    const deleteWarnStack = new ville.ui.core.Box("div");
    deleteWarnStack.addClass("wtx-delete-dialog-stack");

    const deleteWarnBanner = new ville.ui.typography.Text(
      "Warning: You are about to permanently delete your account and erase your visited ranges, favorites, and field notes."
    );
    deleteWarnBanner.setStyles({
      color: "#f87171",
      fontSize: "0.88rem",
      fontWeight: "500",
      lineHeight: "1.5"
    });

    const deletePhrasePrompt = new ville.ui.basic.Label(
      'To confirm, type the phrase "Delete my account" below:'
    );
    deletePhrasePrompt.setStyles({ fontSize: "0.85rem", fontWeight: "500" });

    const deletePhraseInput = new ville.ui.form.TextField("");
    deletePhraseInput.setPlaceholder("Delete my account");
    deletePhraseInput.setAutoComplete("off");

    const deleteProgressBox = new ville.ui.core.Box("div");
    deleteProgressBox.addClass("wtx-progress-box");
    deleteProgressBox.exclude();

    const deleteProgressLabel = new ville.ui.basic.Label(
      "Deleting account and purging local records... 0% (5.0s)"
    );
    deleteProgressLabel.setStyles({
      fontSize: "0.8rem",
      fontWeight: "500",
      color: "var(--wtx-text-secondary)"
    });

    const deleteProgressBar = new ville.ui.indicator.ProgressBar(0, 100);
    deleteProgressBar.setSize("md");
    deleteProgressBar.setStyles({ width: "100%" });

    deleteProgressBox.add(deleteProgressLabel, deleteProgressBar);

    const dialogBtnRow = new ville.ui.layout.HGroup("flex-end");
    dialogBtnRow.setGap("xs");

    const btnCancelDelete = new ville.ui.form.Button("Cancel", "CLOSE");
    btnCancelDelete.setVariant("default");
    btnCancelDelete.setSize("sm");

    const btnConfirmDelete = new ville.ui.form.Button("Delete my account");
    btnConfirmDelete.setSize("sm");
    btnConfirmDelete.setEnabled(false);
    btnConfirmDelete.setStyles({
      backgroundColor: "var(--wtx-danger-btn)",
      color: "#ffffff",
      border: "none"
    });

    dialogBtnRow.add(btnCancelDelete, btnConfirmDelete);
    deleteWarnStack.add(
      deleteWarnBanner,
      deletePhrasePrompt,
      deletePhraseInput,
      deleteProgressBox,
      dialogBtnRow
    );
    deleteWarnDialog.add(deleteWarnStack);

    // Dialog 2: Account Deleted Notification & Redirect to Welcome Page
    const accountDeletedDialog = new ville.ui.overlay.Modal("Account Deleted");
    const accountDeletedStack = new ville.ui.core.Box("div");
    accountDeletedStack.addClass("wtx-delete-dialog-stack");

    const accountDeletedMsg = new ville.ui.typography.Text(
      "Your account has been deleted, and now directing you to the Welcome page"
    );
    accountDeletedMsg.setStyles({
      fontSize: "0.95rem",
      fontWeight: "500",
      lineHeight: "1.5"
    });

    const btnGoWelcome = new ville.ui.form.Button("Continue to Welcome Page →");
    btnGoWelcome.setVariant("filled");
    btnGoWelcome.setSize("sm");
    btnGoWelcome.setStyles({ alignSelf: "flex-end" });

    accountDeletedStack.add(accountDeletedMsg, btnGoWelcome);
    accountDeletedDialog.add(accountDeletedStack);

    let deleteTimerId = null;
    let redirectTimerId = null;
    let isDeleting = false;

    const finishRedirect = () => {
      if (redirectTimerId) {
        clearTimeout(redirectTimerId);
        redirectTimerId = null;
      }
      accountDeletedDialog.close("redirected");
      this.requestNavigation("welcome");
    };

    btnGoWelcome.addListener("execute", finishRedirect);

    const startFiveSecondDelete = () => {
      if (isDeleting) return;
      isDeleting = true;
      deletePhraseInput.setEnabled(false);
      btnConfirmDelete.setEnabled(false);
      btnCancelDelete.setEnabled(false);
      deleteProgressBar.setValue(0);
      deleteProgressLabel.setValue(
        "Deleting account and purging local records... 0% (5.0s remaining)"
      );
      deleteProgressBox.show();

      const durationMs = 5000;
      const startTime = Date.now();

      deleteTimerId = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
        const rem = Math.max(0, (durationMs - elapsed) / 1000).toFixed(1);
        deleteProgressBar.setValue(pct);
        deleteProgressLabel.setValue(
          `Deleting account and purging local records... ${pct}% (${rem}s remaining)`
        );

        if (elapsed >= durationMs) {
          clearInterval(deleteTimerId);
          deleteTimerId = null;
          isDeleting = false;

          store.resetAccountData();
          deleteWarnDialog.close("deleted");
          accountDeletedDialog.open();

          redirectTimerId = setTimeout(finishRedirect, 2200);
        }
      }, 50);
    };

    const resetDeleteModalState = () => {
      if (deleteTimerId) {
        clearInterval(deleteTimerId);
        deleteTimerId = null;
      }
      isDeleting = false;
      deletePhraseInput.setValue("");
      deletePhraseInput.setEnabled(true);
      btnConfirmDelete.setEnabled(false);
      btnCancelDelete.setEnabled(true);
      deleteProgressBar.setValue(0);
      deleteProgressBox.exclude();
    };

    deletePhraseInput.addListener("input", () => {
      const matches =
        (deletePhraseInput.getValue() || "").trim() === "Delete my account";
      btnConfirmDelete.setEnabled(matches && !isDeleting);
    });

    btnConfirmDelete.addListener("execute", () => {
      if (
        !isDeleting &&
        (deletePhraseInput.getValue() || "").trim() === "Delete my account"
      ) {
        startFiveSecondDelete();
      }
    });

    btnCancelDelete.addListener("execute", () => {
      resetDeleteModalState();
      deleteWarnDialog.close("cancel");
    });

    deleteWarnDialog.addListener("close", () => {
      resetDeleteModalState();
    });

    btnDeleteAccount.addListener("execute", () => {
      resetDeleteModalState();
      deleteWarnDialog.open();
    });

    dangerCard.add(dangerHeading, dangerDesc, btnDeleteAccount);

    this.add(
      profileTitle,
      profileSub,
      nameGroup,
      emailGroup,
      saveRow,
      deleteTitle,
      deleteSub,
      dangerCard
    );
  }
});
