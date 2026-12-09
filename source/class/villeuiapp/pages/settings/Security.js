/**
 * Security Settings Tab Page (`villeuiapp.pages.settings.Security`).
 *
 * Implements the 3 sections depicted in `2026-12-03.md` (`Pasted image 20261203134434.png`)
 * plus the interactive Two-Factor Authentication (2FA) Setup Modal with
 * `ville.ui.form.PinInput` (6-digit TOTP) and masked recovery phone number input:
 *  1. Update password (`Current password`, `New password`, `Confirm password` using
 *     `ville.ui.form.InputGroup` with right-side `EYE` / `EYE_OFF` show/hide toggle + `Save` button
 *     firing a top-layer `ville.ui.overlay.Notification` toast).
 *  2. Two-factor authentication (`Enable 2FA` / `Disable 2FA` button opening the
 *     interactive TOTP + Masked Phone Setup Modal powered by `ville.ui.form.PinInput`).
 *  3. Passkeys (`No passkeys yet` empty-state card with `KEY` icon badge + browser support note).
 */
qx.Class.define("villeuiapp.pages.settings.Security", {
  extend: ville.ui.tabview.Page,
  include: [villeuiapp.pages.MPage],

  construct() {
    super("Security");
    this.setLayout(new ville.ui.layout.VBox(24));
    this.setPageTitle("Security settings");

    const store = villeuiapp.data.LocalData.getInstance();

    /* =====================================================================
     * 1. UPDATE PASSWORD SECTION
     * =================================================================== */
    const pwSection = new ville.ui.core.Box("section");
    pwSection.addClass("wtx-security-section");

    const pwHeader = new ville.ui.core.Box("div");
    pwHeader.addClass("wtx-security-header");
    const pwTitle = new ville.ui.typography.Title(3, "Update password");
    pwTitle.setStyles({ fontSize: "1rem", fontWeight: "600", margin: "0" });
    const pwSub = new ville.ui.typography.Text(
      "Ensure your account is using a long, random password to stay secure"
    );
    pwSub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.84rem" });
    pwHeader.add(pwTitle, pwSub);

    const makePasswordGroup = (
      labelText,
      placeholderText,
      domId,
      autoCompleteVal
    ) => {
      const group = new ville.ui.core.Box("div");
      group.addClass("wtx-field-group");

      const lbl = new ville.ui.basic.Label(labelText);
      lbl.setStyles({ fontSize: "0.875rem", fontWeight: "500" });
      lbl.setAttribute("for", domId);

      const pwInput = new ville.ui.form.PasswordField("", placeholderText);
      pwInput.setDomId(domId);
      pwInput.setAutoComplete(autoCompleteVal || "current-password");

      const inputGroup = new ville.ui.form.InputGroup(pwInput, {
        variant: "primary",
        showPasswordToggle: true
      });

      group.add(lbl, inputGroup);
      return { group, inputGroup };
    };

    const currentPw = makePasswordGroup(
      "Current password",
      "Current password",
      "wtx-sec-current-pw",
      "current-password"
    );
    const newPw = makePasswordGroup(
      "New password",
      "New password",
      "wtx-sec-new-pw",
      "new-password"
    );
    const confirmPw = makePasswordGroup(
      "Confirm password",
      "Confirm password",
      "wtx-sec-confirm-pw",
      "new-password"
    );

    // Hidden username input inside <form> so Chrome password manager associates credentials cleanly
    const hiddenUsernameInput = new ville.ui.core.Box("input");
    hiddenUsernameInput.getContentElement().setAttributes({
      type: "text",
      name: "username",
      autocomplete: "username",
      value: store.getUserEmail(),
      "aria-hidden": "true",
      tabindex: "-1",
      style: "display:none;"
    });

    const btnSavePw = new ville.ui.form.Button("Save");
    btnSavePw.setVariant("filled");
    btnSavePw.setSize("sm");
    btnSavePw.setStyles({ alignSelf: "flex-start" });

    const handlePasswordUpdate = () => {
      const curVal = (currentPw.inputGroup.getValue() || "").trim();
      const newVal = (newPw.inputGroup.getValue() || "").trim();
      const confVal = (confirmPw.inputGroup.getValue() || "").trim();

      if (!curVal || !newVal) {
        ville.ui.overlay.Notification.show({
          title: "Missing Password Fields",
          message: "Please enter your current password and a new password.",
          variant: "warning"
        });
        return;
      }
      if (newVal !== confVal) {
        ville.ui.overlay.Notification.show({
          title: "Passwords Do Not Match",
          message: "New password and Confirm password must match.",
          variant: "danger"
        });
        return;
      }

      currentPw.inputGroup.setValue("");
      newPw.inputGroup.setValue("");
      confirmPw.inputGroup.setValue("");

      ville.ui.overlay.Notification.show({
        title: "Password Updated",
        message: "Your account password has been updated.",
        variant: "success"
      });
    };

    btnSavePw.addListener("execute", handlePasswordUpdate);

    const pwForm = new ville.ui.core.Box("form");
    pwForm.addClass("wtx-security-section");
    pwForm.setAttribute("novalidate", "novalidate");
    pwForm.getContentElement().addListener("submit", (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      handlePasswordUpdate();
    });
    pwForm.add(
      hiddenUsernameInput,
      currentPw.group,
      newPw.group,
      confirmPw.group,
      btnSavePw
    );

    pwSection.add(pwHeader, pwForm);

    /* =====================================================================
     * 2. TWO-FACTOR AUTHENTICATION SECTION + PININPUT SETUP MODAL
     * =================================================================== */
    const tfaSection = new ville.ui.core.Box("section");
    tfaSection.addClass("wtx-security-section");

    const tfaHeader = new ville.ui.core.Box("div");
    tfaHeader.addClass("wtx-security-header");

    const tfaTitleRow = new ville.ui.layout.HGroup();
    tfaTitleRow.setGap("sm");
    tfaTitleRow.setStyles({ alignItems: "center" });

    const tfaTitle = new ville.ui.typography.Title(
      3,
      "Two-factor authentication"
    );
    tfaTitle.setStyles({ fontSize: "1rem", fontWeight: "600", margin: "0" });

    this.__tfaBadge = new ville.ui.basic.Label("");
    this.__tfaBadge.addClass("wtx-detail-sub-pill");

    tfaTitleRow.add(tfaTitle, this.__tfaBadge);

    const tfaSub = new ville.ui.typography.Text(
      "Manage your two-factor authentication settings"
    );
    tfaSub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.84rem" });
    tfaHeader.add(tfaTitleRow, tfaSub);

    const tfaDesc = new ville.ui.typography.Text(
      "When you enable two-factor authentication, you will be prompted for a secure pin during login. This pin can be retrieved from a TOTP-supported application on your phone."
    );
    tfaDesc.setStyles({
      color: "var(--wtx-text-secondary)",
      fontSize: "0.84rem",
      lineHeight: "1.5"
    });

    const tfaBtnRow = new ville.ui.layout.HGroup();
    tfaBtnRow.setGap("sm");
    tfaBtnRow.setStyles({ alignItems: "center" });

    this.__btnEnable2fa = new ville.ui.form.Button("Enable 2FA");
    this.__btnEnable2fa.setVariant("filled");
    this.__btnEnable2fa.setSize("sm");

    this.__btnDisable2fa = new ville.ui.form.Button("Disable 2FA");
    this.__btnDisable2fa.setVariant("default");
    this.__btnDisable2fa.setSize("sm");
    this.__btnDisable2fa.exclude();

    tfaBtnRow.add(this.__btnEnable2fa, this.__btnDisable2fa);
    tfaSection.add(tfaHeader, tfaDesc, tfaBtnRow);

    this._createTfaSetupModal();

    this.__btnEnable2fa.addListener("execute", () => {
      this.__pinInput.setValue("");
      this.__tfaErrorLabel.exclude();
      this.__tfaModal.open();
      queueMicrotask(() => this.__pinInput.focus());
    });

    this.__btnDisable2fa.addListener("execute", () => {
      store.setTwoFactorConfig(false, store.getTwoFactorPhone());
      this._syncTfaStatus();
      ville.ui.overlay.Notification.show({
        title: "2FA Disabled",
        message: "Two-factor authentication has been turned off for your account.",
        variant: "info"
      });
    });

    store.addListener("changeUser", () => this._syncTfaStatus());
    this._syncTfaStatus();

    /* =====================================================================
     * 3. PASSKEYS SECTION (WITH EMPTY-STATE CARD)
     * =================================================================== */
    const passkeysSection = new ville.ui.core.Box("section");
    passkeysSection.addClass("wtx-security-section");

    const pkHeader = new ville.ui.core.Box("div");
    pkHeader.addClass("wtx-security-header");
    const pkTitle = new ville.ui.typography.Title(3, "Passkeys");
    pkTitle.setStyles({ fontSize: "1rem", fontWeight: "600", margin: "0" });
    const pkSub = new ville.ui.typography.Text(
      "Manage your passkeys for passwordless sign-in"
    );
    pkSub.setStyles({ color: "var(--wtx-text-secondary)", fontSize: "0.84rem" });
    pkHeader.add(pkTitle, pkSub);

    const emptyCard = new ville.ui.core.Box("div");
    emptyCard.addClass("wtx-passkeys-empty-card");

    const keyIconBox = new ville.ui.core.Box("div");
    keyIconBox.addClass("wtx-passkeys-icon-box");
    const keySvgEl = ville.ui.icon.Default.createElement("KEY", { size: 20 });
    if (keySvgEl) {
      keyIconBox.getContentElement().add(keySvgEl);
    }

    const emptyTitle = new ville.ui.basic.Label("No passkeys yet");
    emptyTitle.setStyles({
      fontSize: "0.9rem",
      fontWeight: "600",
      color: "var(--wtx-text-primary)"
    });

    const emptySub = new ville.ui.basic.Label(
      "Add a passkey to sign in without a password"
    );
    emptySub.setStyles({
      fontSize: "0.82rem",
      color: "var(--wtx-text-secondary)"
    });

    emptyCard.add(keyIconBox, emptyTitle, emptySub);

    const pkUnsupportedNote = new ville.ui.typography.Text(
      "Passkeys are not supported in this browser."
    );
    pkUnsupportedNote.setStyles({
      color: "var(--wtx-text-secondary)",
      fontSize: "0.82rem"
    });

    passkeysSection.add(pkHeader, emptyCard, pkUnsupportedNote);

    this.add(pwSection, tfaSection, passkeysSection);
  },

  members: {
    __tfaBadge: null,
    __btnEnable2fa: null,
    __btnDisable2fa: null,
    __tfaModal: null,
    __phoneInput: null,
    __pinInput: null,
    __tfaErrorLabel: null,

    _syncTfaStatus() {
      const store = villeuiapp.data.LocalData.getInstance();
      const enabled = store.isTwoFactorEnabled();
      if (enabled) {
        this.__tfaBadge.setValue(
          `✓ Enabled · ${store.getTwoFactorPhone() || "TOTP"}`
        );
        this.__tfaBadge.show();
        this.__btnEnable2fa.setLabel("Reconfigure 2FA");
        this.__btnEnable2fa.setVariant("default");
        this.__btnDisable2fa.show();
      } else {
        this.__tfaBadge.exclude();
        this.__btnEnable2fa.setLabel("Enable 2FA");
        this.__btnEnable2fa.setVariant("filled");
        this.__btnDisable2fa.exclude();
      }
    },

    _createTfaSetupModal() {
      const store = villeuiapp.data.LocalData.getInstance();
      this.__tfaModal = new ville.ui.overlay.Modal(
        "Set Up Two-Factor Authentication (TOTP & SMS Backup)"
      );
      this.__tfaModal.setSize("md");

      const stack = new ville.ui.core.Box("div");
      stack.addClass("wtx-tfa-modal-stack");

      const intro = new ville.ui.typography.Text(
        "Scan the TOTP key below in your authenticator app (or enter a masked recovery phone number), then type any 6-digit verification PIN (e.g. 123456) to activate 2FA."
      );
      intro.setStyles({
        fontSize: "0.84rem",
        color: "var(--wtx-text-secondary)",
        lineHeight: "1.5",
        margin: "0"
      });

      const secretCard = new ville.ui.core.Box("div");
      secretCard.addClass("wtx-tfa-secret-box");
      const secretTitle = new ville.ui.basic.Label(
        "TOTP Setup Key: VILLE-WTX30-2FA9-2026"
      );
      secretTitle.setStyles({
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        fontSize: "0.82rem",
        fontWeight: "600",
        color: "var(--wtx-theme-accent-text)"
      });
      const secretSub = new ville.ui.basic.Label(
        "Account: " + store.getUserEmail() + " · Algorithm: SHA1 · 6 Digits · 30s"
      );
      secretSub.setStyles({
        fontSize: "0.75rem",
        color: "var(--wtx-text-secondary)"
      });
      secretCard.add(secretTitle, secretSub);

      // Masked Phone Number Field (`ville.ui.form.MInputMask` — `"phone-us"`)
      const phoneGroup = new ville.ui.core.Box("div");
      phoneGroup.addClass("wtx-tfa-control-group");
      const phoneLbl = new ville.ui.basic.Label(
        "Backup SMS Phone Number (ville.ui.form.MInputMask · 'phone-us')"
      );
      phoneLbl.setStyles({ fontSize: "0.84rem", fontWeight: "500" });

      this.__phoneInput = new ville.ui.form.TextField(
        store.getTwoFactorPhone() || "4325550199"
      );
      this.__phoneInput.setPlaceholder("(432) 555-0199");
      this.__phoneInput.setMask("phone-us");
      this.__phoneInput.setStyles({
        width: "100%",
        maxWidth: "20rem",
        textAlign: "center"
      });
      phoneGroup.add(phoneLbl, this.__phoneInput);

      // 6-Digit `ville.ui.form.PinInput`
      const pinGroup = new ville.ui.core.Box("div");
      pinGroup.addClass("wtx-tfa-control-group");
      const pinLbl = new ville.ui.basic.Label(
        "6-Digit Authenticator Verification PIN (ville.ui.form.PinInput)"
      );
      pinLbl.setStyles({ fontSize: "0.84rem", fontWeight: "500" });

      this.__pinInput = new ville.ui.form.PinInput(6, {
        type: "number",
        placeholder: "·"
      });

      this.__tfaErrorLabel = new ville.ui.typography.Text(
        "Please enter all 6 digits to verify and enable 2FA.",
        "small"
      );
      this.__tfaErrorLabel.addClass("wtx-forgot-error-text");
      this.__tfaErrorLabel.exclude();

      pinGroup.add(pinLbl, this.__pinInput, this.__tfaErrorLabel);

      const btnRow = new ville.ui.layout.HGroup("flex-end");
      btnRow.setGap("sm");
      btnRow.setStyles({ width: "100%" });

      const btnCancel = new ville.ui.form.Button("Cancel", "CLOSE");
      btnCancel.setVariant("default");
      btnCancel.setSize("sm");
      btnCancel.addListener("execute", () => {
        this.__tfaModal.close("cancel");
      });

      const btnActivate = new ville.ui.form.Button("Verify & Enable 2FA");
      btnActivate.setVariant("filled");
      btnActivate.setSize("sm");

      const completeActivation = () => {
        const pin = (this.__pinInput.getValue() || "").trim();
        if (pin.length < 6) {
          this.__tfaErrorLabel.show();
          return;
        }
        this.__tfaErrorLabel.exclude();
        const phone =
          (this.__phoneInput.getValue() || "").trim() || "(432) 555-0199";
        store.setTwoFactorConfig(true, phone);
        this._syncTfaStatus();
        this.__tfaModal.close("enabled");

        ville.ui.overlay.Notification.show({
          title: "Two-Factor Authentication Enabled",
          message: `2FA is now active (${phone}). You will be prompted for a 6-digit PIN on Login.`,
          variant: "success"
        });
      };

      btnActivate.addListener("execute", completeActivation);
      this.__pinInput.addListener("complete", () => {
        this.__tfaErrorLabel.exclude();
      });

      btnRow.add(btnCancel, btnActivate);
      stack.add(intro, secretCard, phoneGroup, pinGroup, btnRow);
      this.__tfaModal.add(stack);
    }
  }
});
