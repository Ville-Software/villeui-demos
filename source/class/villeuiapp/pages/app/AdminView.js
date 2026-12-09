/**
 * WTM Admin Console View (`villeuiapp.pages.app.AdminView`).
 *
 * Accessible only when logged in as `"WTM Admin"` (`admin@villeui.com`).
 * Showcases 4 core administrative capabilities:
 *  1. Drag-and-Drop & File Selector Upload (`ville.ui.form.FileUpload`) for importing
 *     `.json` or `.csv` range dataset updates.
 *  2. Inline-Editable Stage 7B Range Dataset Table (`ville.ui.table.Table` with
 *     double-click cell editing on `Highest Peak`, `Elevation (ft)`, and `Public Access`
 *     persisting edits to `LocalData` + `IndexedDB` and firing a Toast notification).
 *  3. Real-Time Summit Telemetry Transport (`ville.io.Transport` — `STRAT-EXC-03`
 *     2-Tier W3C `WebTransport` over HTTP/3 QUIC with automatic HTML5 `WebSocket`
 *     fallback, testing both reliable bidirectional streams and QUIC datagrams).
 *  4. System Diagnostics & Governance Accordion (`ville.ui.disclosure.Accordion` using
 *     native HTML5 `<details name="...">` exclusive single-open grouping).
 */
qx.Class.define("villeuiapp.pages.app.AdminView", {
  extend: ville.ui.core.Box,
  include: [villeuiapp.pages.MPage],

  construct() {
    super("div");
    this.addClass("wtx-settings-container");
    this.setStyles({ maxWidth: "100%" });
    this.setPageTitle("WTM Admin Console");
    this.setPageBreadcrumbs([
      { label: "Administration", value: "admin" },
      { label: "WTM Admin Console", current: true }
    ]);

    const store = villeuiapp.data.LocalData.getInstance();

    // 1. Header Banner
    const headerRow = new ville.ui.core.Box("div");
    headerRow.addClass("sixman-title-bar");

    const titleStack = new ville.ui.layout.VStack("flex-start");
    titleStack.setGap("xs");
    const h1 = new ville.ui.typography.Title(
      1,
      "WTM Admin Console — Dataset Curation & Real-Time Telemetry"
    );
    h1.setStyles({ fontSize: "1.35rem", fontWeight: "600", margin: "0" });
    const sub = new ville.ui.typography.Text(
      "Manage Trans-Pecos dataset imports, inline table edits, and W3C WebTransport / WebSocket summit telemetry."
    );
    sub.setStyles({
      color: "var(--wtx-text-secondary)",
      fontSize: "0.86rem"
    });
    titleStack.add(h1, sub);

    const rolePill = new ville.ui.basic.Label(
      "⚡ Active Role: WTM Admin (admin@villeui.com)"
    );
    rolePill.addClass("wtx-detail-sub-pill");

    headerRow.add(titleStack, rolePill);

    // 2. Drag-and-Drop Dataset Upload (`ville.ui.form.FileUpload`)
    const uploadPanel = new ville.ui.core.Box("section");
    uploadPanel.addClass("wtx-activity-panel");

    const uploadHeading = new ville.ui.typography.Title(
      3,
      "1. Trans-Pecos Dataset File Import (`ville.ui.form.FileUpload`)"
    );
    uploadHeading.setStyles({
      fontSize: "0.96rem",
      fontWeight: "600",
      margin: "0"
    });

    this.__fileUpload = new ville.ui.form.FileUpload(
      "Drag & drop a West Texas Ranges dataset (.json or .csv) here, or click to select from Finder",
      ".json,.csv,application/json,text/csv"
    );

    this.__fileUpload.addListener("changeFiles", (e) => {
      const d = e.getData() || {};
      const names = (d.names || []).join(", ");
      const kb = ((d.totalBytes || 0) / 1024).toFixed(1);
      ville.ui.overlay.Notification.show({
        title: "Dataset File Staged",
        message: `Loaded ${names} (${kb} KB) into WTM Admin staging buffer.`,
        variant: "success"
      });
    });

    uploadPanel.add(uploadHeading, this.__fileUpload);

    // 3. Inline-Editable Stage 7B Range Dataset Table
    const tablePanel = new ville.ui.core.Box("section");
    tablePanel.addClass("wtx-activity-panel");

    const tableHeaderRow = new ville.ui.core.Box("div");
    tableHeaderRow.addClass("sixman-title-bar");

    const tableHeading = new ville.ui.typography.Title(
      3,
      "2. Wide Editable Range Registry (`ville.ui.table.Table` — 12 Cols · 2 Pinned Left · `Drawer` & `Sheet`)"
    );
    tableHeading.setStyles({
      fontSize: "0.96rem",
      fontWeight: "600",
      margin: "0"
    });

    const tableActionBar = new ville.ui.layout.HGroup();
    tableActionBar.setGap("xs");
    tableActionBar.setStyles({ flexWrap: "wrap" });

    const btnInspectDrawer = new ville.ui.form.Button("Inspect Row in Drawer");
    btnInspectDrawer.setSize("xs");
    btnInspectDrawer.setVariant("filled");
    btnInspectDrawer.addListener("execute", () => this._openRangeDrawer());

    const btnOpenSheet = new ville.ui.form.Button("Open Swipeable Sheet (48% / 88%)");
    btnOpenSheet.setSize("xs");
    btnOpenSheet.setVariant("default");
    btnOpenSheet.addListener("execute", () => this._openSummitSheet());

    const btnResetEdits = new ville.ui.form.Button("Restore Default Dataset");
    btnResetEdits.setSize("xs");
    btnResetEdits.setVariant("default");
    btnResetEdits.addListener("execute", () => {
      store.setRanges(
        JSON.parse(JSON.stringify(villeuiapp.data.LocalData.RANGES))
      );
      this.refresh();
      ville.ui.overlay.Notification.info(
        "Dataset Restored",
        "All 30 Trans-Pecos mountain ranges restored to canonical v4.0 values."
      );
    });

    tableActionBar.add(btnInspectDrawer, btnOpenSheet, btnResetEdits);
    tableHeaderRow.add(tableHeading, tableActionBar);

    this.__adminModel = new ville.ui.table.model.Simple();
    this.__adminModel.setColumns(
      [
        "Range ID",
        "Range Name",
        "Highest Peak",
        "Elevation (ft)",
        "Elevation (m)",
        "Latitude",
        "Longitude",
        "Counties",
        "Secondary Peaks",
        "Nearest Towns",
        "Geology Summary",
        "Public Access"
      ],
      [
        "id",
        "name",
        "peakName",
        "elevationFt",
        "elevationM",
        "lat",
        "lon",
        "counties",
        "secondaryPeaks",
        "nearestTowns",
        "geology",
        "access"
      ]
    );
    this.__adminModel.setColumnEditable(2, true);
    this.__adminModel.setColumnEditable(3, true);
    this.__adminModel.setColumnEditable(11, true);

    this.__adminTable = new ville.ui.table.Table(this.__adminModel);
    this.__adminTable.setCompact(true);
    this.__adminTable.setViewportHeight(315);
    this.__adminTable.setPinnedLeftColumns(2);
    this.__adminTable.setColumnMenuVisible(true);
    this.__adminTable.setColumnWidth(0, 150);
    this.__adminTable.setColumnWidth(1, 185);
    this.__adminTable.setColumnWidth(2, 180);
    this.__adminTable.setColumnWidth(3, 125);
    this.__adminTable.setColumnWidth(4, 120);
    this.__adminTable.setColumnWidth(5, 105);
    this.__adminTable.setColumnWidth(6, 110);
    this.__adminTable.setColumnWidth(7, 155);
    this.__adminTable.setColumnWidth(8, 220);
    this.__adminTable.setColumnWidth(9, 210);
    this.__adminTable.setColumnWidth(10, 290);
    this.__adminTable.setColumnWidth(11, 260);
    this.__adminTable.setColumnAlignment(3, "right");
    this.__adminTable.setColumnAlignment(4, "right");
    this.__adminTable.setColumnAlignment(5, "right");
    this.__adminTable.setColumnAlignment(6, "right");

    this.__adminTable.addListener("dataEdited", (e) => {
      const d = e.getData();
      if (!d) return;
      const rowData = this.__adminModel.getRowDataAsMap(d.row);
      if (!rowData || !rowData.id) return;

      store.updateRangeAdminFields(rowData.id, {
        peakName: rowData.peakName,
        elevationFt: Number(rowData.elevationFt) || 0,
        access: rowData.access
      });

      ville.ui.overlay.Notification.success(
        `Updated ${rowData.name}`,
        `Saved cell edit (${d.oldValue} → ${d.value}) to LocalData & IndexedDB.`
      );
    });

    tablePanel.add(tableHeaderRow, this.__adminTable);

    // 4. Real-Time Summit Telemetry Panel (`ville.io.Transport` — WebTransport -> WebSocket Fallback)
    const transportPanel = this._createTransportPanel();

    // 5. Hero UI v3 Toast Parity & Declarative Input Masking Showcase (`Notification` + `MInputMask`)
    const toastAndMaskPanel = this._createToastAndMaskPanel();

    // 6. Qooxdoo v7.9 100% Parity Showcase (`FieldSet` legendMode, `CheckedSelectBox`, `CheckedList`, `table.model.Remote`)
    const qxParityPanel = this._createQxParityPanel();

    // 7. Exclusive Native HTML5 `<details name="...">` System Diagnostics Accordion
    const accHeading = new ville.ui.typography.Title(
      3,
      "6. System Architecture & Security Diagnostics (`ville.ui.disclosure.Accordion` — Exclusive `<details name>` Mode)"
    );
    accHeading.setStyles({
      fontSize: "0.96rem",
      fontWeight: "600",
      margin: "0.35rem 0 0"
    });

    this.__diagAccordion = new ville.ui.disclosure.Accordion("splitted", false);

    const secIdb = this.__diagAccordion.addSection(
      "IndexedDB & LocalStorage Persistence Engine",
      "30 canonical Trans-Pecos mountain ranges + local field notes",
      true
    );
    this.__idbDiagText = new ville.ui.typography.Text("");
    this.__idbDiagText.addClass("wtx-detail-prose");
    secIdb.add(this.__idbDiagText);

    const secAuth = this.__diagAccordion.addSection(
      "Role-Based Access Control (RBAC) & 2FA TOTP Status",
      "WTM Admin session & PinInput TOTP configuration",
      false
    );
    this.__authDiagText = new ville.ui.typography.Text("");
    this.__authDiagText.addClass("wtx-detail-prose");
    secAuth.add(this.__authDiagText);

    const secTheme = this.__diagAccordion.addSection(
      "7-Theme Layer 2 CSS Engine, W3C Router & Real-Time Transport Telemetry",
      "ville · fluent · carbon · mui · mantine · obsidian · shadcn",
      false
    );
    this.__themeDiagText = new ville.ui.typography.Text("");
    this.__themeDiagText.addClass("wtx-detail-prose");
    secTheme.add(this.__themeDiagText);

    this.add(
      headerRow,
      uploadPanel,
      tablePanel,
      transportPanel,
      toastAndMaskPanel,
      qxParityPanel,
      accHeading,
      this.__diagAccordion
    );
    this.refresh();
  },

  members: {
    __fileUpload: null,
    __adminModel: null,
    __adminTable: null,
    __transport: null,
    __transportStatusPill: null,
    __transportLogTypography: null,
    __transportLogs: null,
    __diagAccordion: null,
    __idbDiagText: null,
    __authDiagText: null,
    __themeDiagText: null,

    _createToastAndMaskPanel() {
      const panel = new ville.ui.core.Box("section");
      panel.addClass("wtx-activity-panel");

      const title = new ville.ui.typography.Title(
        3,
        "4. Hero UI v3 Toast Stack Parity (`ville.ui.overlay.Notification`) & `ville.ui.form.MInputMask`"
      );
      title.setStyles({ fontSize: "0.96rem", fontWeight: "600", margin: "0" });

      const sub = new ville.ui.typography.Text(
        "Test stacked 3D hover-fan-out toasts (timers pause on hover), inline action buttons, persistent alerts, async Promise spinner-to-success morphing, and live masked inputs."
      );
      sub.setStyles({
        color: "var(--wtx-text-secondary)",
        fontSize: "0.82rem"
      });

      const toastBtns = new ville.ui.layout.HGroup();
      toastBtns.setGap("xs");
      toastBtns.setStyles({ flexWrap: "wrap" });

      const addToastBtn = (label, variant, fn) => {
        const b = new ville.ui.form.Button(label);
        b.setSize("xs");
        b.setVariant(variant || "default");
        b.addListener("execute", fn);
        toastBtns.add(b);
      };

      addToastBtn("Stack 3 Toasts (Hover Stack to Fan Out)", "filled", () => {
        ville.ui.overlay.Notification.default("Trailhead Alert Queued", {
          description: "Pine Springs weather advisory synced.",
          icon: "MOUNTAIN"
        });
        setTimeout(() => {
          ville.ui.overlay.Notification.info("Telemetry Synced", {
            description: "Chisos Basin barometric feed updated.",
            actionProps: {
              children: "Inspect",
              onPress: (id) => ville.ui.overlay.Notification.close(id)
            }
          });
        }, 180);
        setTimeout(() => {
          ville.ui.overlay.Notification.success("30 Ranges Verified", {
            description: "Hover this stack to expand all 3 cards & pause timers.",
            actionProps: {
              children: "Undo",
              variant: "success",
              onPress: (id) => ville.ui.overlay.Notification.close(id)
            }
          });
        }, 360);
      });

      addToastBtn("Promise Toast (Loading → Success)", "default", () => {
        ville.ui.overlay.Notification.promise(
          () => new Promise((resolve) => setTimeout(() => resolve("8,751 ft"), 1400)),
          {
            loading: {
              title: "Syncing Guadalupe Peak LiDAR...",
              description: "Streaming elevation tiles over WebTransport"
            },
            success: (elev) => ({
              title: "LiDAR Sync Complete",
              description: `Verified summit benchmark at ${elev}.`
            }),
            danger: "LiDAR sync failed"
          }
        );
      });

      addToastBtn("Persistent + Action (Until Dismissed)", "default", () => {
        ville.ui.overlay.Notification.warning("High Wind Advisory (Persistent)", {
          description: "Stays visible until you click Acknowledge or ×.",
          persistent: true,
          actionProps: {
            children: "Acknowledge",
            variant: "warning",
            onPress: (id) => ville.ui.overlay.Notification.close(id)
          }
        });
      });

      addToastBtn("Danger + Action", "default", () => {
        ville.ui.overlay.Notification.danger("Storage Quota Warning", {
          description: "Local offline Parquet cache reached 92% capacity.",
          actionProps: {
            children: "Purge",
            variant: "danger",
            onPress: (id) => ville.ui.overlay.Notification.close(id)
          }
        });
      });

      addToastBtn("Clear All", "default", () => {
        ville.ui.overlay.Notification.clear();
      });

      // Live MInputMask Row (`phone-us` + `date-iso` + live raw readout)
      const maskRow = new ville.ui.layout.HGroup();
      maskRow.setGap("md");
      maskRow.setStyles({ flexWrap: "wrap", alignItems: "flex-end", marginTop: "0.35rem" });

      const phoneCol = new ville.ui.core.Box("div");
      phoneCol.addClass("wtx-field-group");
      const phoneLbl = new ville.ui.basic.Label("Ranger Dispatch Phone (mask: 'phone-us')");
      phoneLbl.setStyles({ fontSize: "0.78rem", fontWeight: "500" });
      const phoneInput = new ville.ui.form.TextField("4325550199", "(432) 555-0199");
      phoneInput.setMask("phone-us");
      phoneCol.add(phoneLbl, phoneInput);

      const dateCol = new ville.ui.core.Box("div");
      dateCol.addClass("wtx-field-group");
      const dateLbl = new ville.ui.basic.Label("Survey Date (mask: 'date-iso')");
      dateLbl.setStyles({ fontSize: "0.78rem", fontWeight: "500" });
      const dateInput = new ville.ui.form.TextField("20261204", "YYYY-MM-DD");
      dateInput.setMask("date-iso");
      dateCol.add(dateLbl, dateInput);

      const rawReadout = new ville.ui.basic.Label("");
      rawReadout.addClass("wtx-detail-sub-pill");

      const syncReadout = () => {
        rawReadout.setValue(
          `getRawValue() → Phone: "${phoneInput.getRawValue()}" (${
            phoneInput.isMaskComplete() ? "complete" : "partial"
          }) · Date: "${dateInput.getRawValue()}"`
        );
      };
      phoneInput.addListener("changeValue", syncReadout);
      dateInput.addListener("changeValue", syncReadout);
      syncReadout();

      maskRow.add(phoneCol, dateCol, rawReadout);
      panel.add(title, sub, toastBtns, maskRow);
      return panel;
    },

    _createQxParityPanel() {
      const panel = new ville.ui.core.Box("section");
      panel.addClass("wtx-activity-panel");

      const title = new ville.ui.typography.Title(
        3,
        "5. Qooxdoo v7.9 100% Parity (`FieldSet` CheckGroupBox/RadioGroupBox · `CheckedSelectBox` · `CheckedList` · `table.model.Remote`)"
      );
      title.setStyles({ fontSize: "0.96rem", fontWeight: "600", margin: "0" });

      const sub = new ville.ui.typography.Text(
        "Toggle the native HTML5 <fieldset disabled> legend checkbox to disable/enable descendant controls, filter counties via multi-tag CheckedSelectBox, check ecological zones in CheckedList, and scroll 2,500 simulated remote telemetry rows fetched in 50-row LRU blocks."
      );
      sub.setStyles({
        color: "var(--wtx-text-secondary)",
        fontSize: "0.82rem"
      });

      // Native HTML5 Checkable <fieldset> (`legendMode: 'checkbox'`)
      const checkFieldSet = new ville.ui.form.FieldSet(
        "Enable Trans-Pecos County & Sky-Island Multi-Filter (FieldSet legendMode: 'checkbox')",
        "checkbox"
      );
      checkFieldSet.setStyles({
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
        padding: "0.85rem 1rem"
      });

      const controlsGrid = new ville.ui.layout.HGroup();
      controlsGrid.setGap("md");
      controlsGrid.setStyles({ flexWrap: "wrap", alignItems: "flex-start" });

      // 1. CheckedSelectBox (`ville.ui.form.CheckedSelectBox`)
      const csbCol = new ville.ui.core.Box("div");
      csbCol.addClass("wtx-field-group");
      csbCol.setStyles({ flex: "1 1 260px" });
      const csbLbl = new ville.ui.basic.Label(
        "Trans-Pecos Counties (CheckedSelectBox + Removable Tag Chips)"
      );
      csbLbl.setStyles({ fontSize: "0.78rem", fontWeight: "500" });

      const countySelect = new ville.ui.form.CheckedSelectBox(
        [
          { label: "Brewster County", value: "Brewster" },
          { label: "Culberson County", value: "Culberson" },
          { label: "Jeff Davis County", value: "Jeff Davis" },
          { label: "Presidio County", value: "Presidio" },
          { label: "Hudspeth County", value: "Hudspeth" },
          { label: "El Paso County", value: "El Paso" }
        ],
        ["Brewster", "Culberson", "Jeff Davis"]
      );
      countySelect.setPlaceholder("Select Trans-Pecos counties...");
      csbCol.add(csbLbl, countySelect);

      // 2. CheckedList (`ville.ui.form.CheckedList`)
      const clCol = new ville.ui.core.Box("div");
      clCol.addClass("wtx-field-group");
      clCol.setStyles({ flex: "1 1 260px" });
      const clLbl = new ville.ui.basic.Label(
        "Sky-Island Ecological Zones (CheckedList MDataView)"
      );
      clLbl.setStyles({ fontSize: "0.78rem", fontWeight: "500" });

      const zoneCheckedList = new ville.ui.form.CheckedList([
        { label: "Chihuahuan Desert Scrub (< 4,500 ft)", value: "desert" },
        { label: "Sotol-Grassland Foothills (4,500–5,800 ft)", value: "grassland" },
        { label: "Pinyon-Juniper-Oak Woodland (5,800–7,200 ft)", value: "woodland" },
        { label: "Montane Conifer Sky-Island (> 7,200 ft)", value: "montane" }
      ]);
      zoneCheckedList.setChecked(["woodland", "montane"]);
      zoneCheckedList.setStyles({ maxHeight: "138px" });
      clCol.add(clLbl, zoneCheckedList);

      controlsGrid.add(csbCol, clCol);

      const filterSummary = new ville.ui.basic.Label("");
      filterSummary.addClass("wtx-detail-sub-pill");
      const syncFilterReadout = () => {
        const counties = (countySelect.getValue() || []).join(", ") || "None";
        const zones = zoneCheckedList.getCheckedValues().join(", ") || "None";
        filterSummary.setValue(
          `Legend Checked: ${checkFieldSet.getChecked()} · Counties: [${counties}] · Zones: [${zones}]`
        );
      };
      checkFieldSet.addListener("changeChecked", syncFilterReadout);
      countySelect.addListener("changeChecked", syncFilterReadout);
      zoneCheckedList.addListener("changeChecked", syncFilterReadout);
      syncFilterReadout();

      checkFieldSet.add(controlsGrid, filterSummary);

      // 3. Remote Block-Fetching Table (`ville.ui.table.model.Remote` — 2,500 simulated server rows, 50-row LRU blocks)
      const remoteHeader = new ville.ui.core.Box("div");
      remoteHeader.addClass("sixman-title-bar");
      const remoteLbl = new ville.ui.basic.Label(
        "Remote Block-Cached Telemetry Log (ville.ui.table.model.Remote — 2,500 Server Rows · 50-Row LRU Blocks · AbortSignal)"
      );
      remoteLbl.setStyles({ fontSize: "0.82rem", fontWeight: "600" });

      const remoteStatusPill = new ville.ui.basic.Label("Idle");
      remoteStatusPill.addClass("wtx-detail-sub-pill");

      const btnReloadRemote = new ville.ui.form.Button("Reload Remote Cache");
      btnReloadRemote.setSize("xs");
      btnReloadRemote.setVariant("default");

      const remoteRight = new ville.ui.layout.HGroup();
      remoteRight.setGap("xs");
      remoteRight.add(remoteStatusPill, btnReloadRemote);
      remoteHeader.add(remoteLbl, remoteRight);

      const stations = [
        "Guadalupe Peak",
        "Mount Livermore",
        "Emory Peak",
        "Chinati Peak",
        "Eagle Peak",
        "North Franklin Mtn"
      ];

      const remoteModel = new ville.ui.table.model.Remote({
        columns: ["Packet #", "Summit Station", "Barometer (hPa)", "Wind (mph)", "Temp (°F)", "Block Window"],
        columnIds: ["seq", "station", "baro", "wind", "temp", "blockTag"],
        blockSize: 50,
        maxCachedBlockCount: 8,
        loadRowCount: async ({ signal }) => {
          await new Promise((r) => setTimeout(r, 45));
          if (signal && signal.aborted) return 0;
          return 2500;
        },
        loadRowData: async ({ firstRow, lastRow, sortColumnId, sortAscending, signal }) => {
          await new Promise((r) => setTimeout(r, 65));
          if (signal && signal.aborted) return [];
          const rows = [];
          for (let idx = firstRow; idx <= lastRow; idx++) {
            const effectiveIdx =
              sortColumnId && !sortAscending ? 2499 - idx : idx;
            rows.push({
              seq: effectiveIdx + 1,
              station: stations[effectiveIdx % stations.length],
              baro: Number((1012.4 + ((effectiveIdx * 7) % 19) * 0.3).toFixed(1)),
              wind: 12 + ((effectiveIdx * 11) % 42),
              temp: 34 + ((effectiveIdx * 5) % 38),
              blockTag: `Block #${Math.floor(idx / 50)} (rows ${firstRow}..${lastRow})`
            });
          }
          return rows;
        }
      });

      const syncRemotePill = () => {
        remoteStatusPill.setValue(
          `${remoteModel.getBusy() ? "Fetching..." : "Ready"} · Cached: ${remoteModel.getCachedBlockCount()}/8 blocks · Total Loads: ${remoteModel.getTotalBlocksLoaded()}`
        );
      };
      remoteModel.addListener("changeBusy", syncRemotePill);
      remoteModel.addListener("dataChanged", syncRemotePill);
      btnReloadRemote.addListener("execute", () => remoteModel.reloadData());

      const remoteTable = new ville.ui.table.Table(remoteModel);
      remoteTable.setViewportHeight(210);
      remoteTable.setCompact(true);
      remoteTable.setColumnAlignment(0, "right");
      remoteTable.setColumnAlignment(2, "right");
      remoteTable.setColumnAlignment(3, "right");
      remoteTable.setColumnAlignment(4, "right");

      panel.add(title, sub, checkFieldSet, remoteHeader, remoteTable);
      return panel;
    },

    _createTransportPanel() {
      this.__transportLogs = [];
      this.__transport = new ville.io.Transport("loopback://wtx-summit-telemetry", {
        preferEngine: "auto",
        autoFallback: true
      });

      const panel = new ville.ui.core.Box("section");
      panel.addClass("wtx-activity-panel");

      const topRow = new ville.ui.core.Box("div");
      topRow.addClass("sixman-title-bar");

      const title = new ville.ui.typography.Title(
        3,
        "3. Real-Time Summit Weather Telemetry (`ville.io.Transport` — WebTransport API + WebSocket Fallback)"
      );
      title.setStyles({ fontSize: "0.96rem", fontWeight: "600", margin: "0" });

      this.__transportStatusPill = new ville.ui.basic.Label("");
      this.__transportStatusPill.addClass("wtx-detail-sub-pill");

      topRow.add(title, this.__transportStatusPill);

      const updateTransportPill = () => {
        const state = this.__transport.getState();
        const eng = this.__transport.getEngine();
        const rtt = this.__transport.getLastLatencyMs();
        const wtCap = ville.core.Environment.get("webapi.webTransport");
        const wsCap = ville.core.Environment.get("webapi.webSocket");
        const engineBadge =
          eng === "webtransport"
            ? "Tier 1: WebTransport (HTTP/3 QUIC)"
            : eng === "websocket"
            ? "Tier 2: WebSocket (TCP Fallback)"
            : `Idle (WT:${wtCap ? "✓" : "✗"} · WS:${wsCap ? "✓" : "✗"})`;
        const rttText = rtt !== null ? ` · RTT: ${rtt} ms` : "";
        this.__transportStatusPill.setValue(
          `State: ${state.toUpperCase()} · ${engineBadge}${rttText} · Sent: ${this.__transport.getMessagesSent()} / Recv: ${this.__transport.getMessagesReceived()}`
        );
      };

      const appendLog = (htmlLine) => {
        this.__transportLogs.unshift(htmlLine);
        if (this.__transportLogs.length > 6) {
          this.__transportLogs.length = 6;
        }
        this.__transportLogTypography.setHtml(
          `<ul>${this.__transportLogs.map((l) => `<li>${l}</li>`).join("")}</ul>`
        );
        updateTransportPill();
      };

      this.__transport.addListener("open", (e) => {
        const d = e.getData() || {};
        appendLog(
          `<strong>Connected</strong> to <code>${d.url}</code> via <code>${d.engine}</code>.`
        );
      });

      this.__transport.addListener("fallback", (e) => {
        const d = e.getData() || {};
        appendLog(
          `<strong>Automatic Tier 1 → Tier 2 Fallback:</strong> <code>${d.from}</code> downgraded to <code>${d.to}</code> (${d.reason}).`
        );
        ville.ui.overlay.Notification.warning(
          "WebTransport → WebSocket Fallback",
          `Downgraded to Tier 2 WebSocket (${d.reason}).`
        );
      });

      this.__transport.addListener("message", (e) => {
        const d = e.getData() || {};
        const payloadStr =
          typeof d.data === "object" ? JSON.stringify(d.data) : String(d.data);
        appendLog(
          `<strong>Inbound [${d.channel.toUpperCase()} · ${d.engine}]</strong> (${
            d.latencyMs ?? "—"
          } ms): <code>${payloadStr}</code>`
        );
      });

      this.__transport.addListener("close", (e) => {
        const d = e.getData() || {};
        appendLog(
          `<strong>Disconnected</strong> from <code>${d.engine}</code> (code ${d.code}).`
        );
      });

      const btnRow = new ville.ui.layout.HGroup();
      btnRow.setGap("xs");
      btnRow.setStyles({ flexWrap: "wrap" });

      const btnConnectAuto = new ville.ui.form.Button(
        "Connect (Auto: WebTransport → WebSocket)"
      );
      btnConnectAuto.setSize("xs");
      btnConnectAuto.setVariant("filled");
      btnConnectAuto.addListener("execute", () => {
        ville.core.Environment.invalidateCacheKey("webapi.webTransport");
        this.__transport.setPreferEngine("auto");
        this.__transport.connect("loopback://wtx-summit-telemetry");
      });

      const btnSendStream = new ville.ui.form.Button(
        "Send Reliable Stream Packet"
      );
      btnSendStream.setSize("xs");
      btnSendStream.setVariant("default");
      btnSendStream.addListener("execute", async () => {
        if (this.__transport.getState() !== "connected") {
          await this.__transport.connect("loopback://wtx-summit-telemetry");
        }
        await this.__transport.send({
          station: "Guadalupe Peak (8,751 ft)",
          windMph: 34,
          tempF: 41
        });
      });

      const btnSendDatagram = new ville.ui.form.Button(
        "Send QUIC Datagram Ping"
      );
      btnSendDatagram.setSize("xs");
      btnSendDatagram.setVariant("default");
      btnSendDatagram.addListener("execute", async () => {
        if (this.__transport.getState() !== "connected") {
          await this.__transport.connect("loopback://wtx-summit-telemetry");
        }
        await this.__transport.sendDatagram({
          station: "Emory Peak (7,825 ft)",
          gustMph: 48,
          baroHpa: 1014.2
        });
      });

      const btnTestFallback = new ville.ui.form.Button(
        "Simulate WebTransport Unavailability (Force WebSocket Fallback)"
      );
      btnTestFallback.setSize("xs");
      btnTestFallback.setVariant("default");
      btnTestFallback.addListener("execute", async () => {
        ville.core.Environment.set("webapi.webTransport", false);
        this.__transport.setPreferEngine("webtransport");
        await this.__transport.connect("loopback://wtx-summit-telemetry");
        await this.__transport.send({
          station: "Mount Livermore (8,378 ft)",
          fallbackVerified: true
        });
      });

      btnRow.add(
        btnConnectAuto,
        btnSendStream,
        btnSendDatagram,
        btnTestFallback
      );

      this.__transportLogTypography = new ville.ui.typography.Typography(
        `<p>Click <strong>Connect</strong>, <strong>Send Reliable Stream Packet</strong>, or <strong>Send QUIC Datagram Ping</strong> above to test <code>ville.io.Transport</code>.</p>`
      );

      updateTransportPill();
      panel.add(topRow, btnRow, this.__transportLogTypography);
      return panel;
    },

    _getSelectedOrFirstRange() {
      const store = villeuiapp.data.LocalData.getInstance();
      const ranges = store.getRanges() || [];
      const selRows = this.__adminTable ? this.__adminTable.getSelectedRows() : [];
      const pickedId = selRows.length > 0 && selRows[0] ? selRows[0].id : null;
      return (
        ranges.find((r) => r.id === pickedId) ||
        ranges[0] ||
        null
      );
    },

    _openRangeDrawer() {
      const range = this._getSelectedOrFirstRange();
      if (!range) return;

      if (!this.__inspectorDrawer) {
        this.__inspectorDrawer = new ville.ui.overlay.Drawer(
          "Range Inspector",
          "right"
        );
        this.__inspectorDrawer.setSize("md");
        this.__inspectorDrawer.setSubtitle(
          "Slide-out native <dialog> Drawer (Switch edge placement live below)"
        );

        const placeRow = new ville.ui.layout.HGroup();
        placeRow.setGap("xs");
        for (const p of ["right", "left", "bottom", "top"]) {
          const b = new ville.ui.form.Button(p.toUpperCase());
          b.setSize("xs");
          b.setVariant("default");
          b.addListener("execute", () => {
            this.__inspectorDrawer.setPlacement(p);
            this.__inspectorDrawer.setShowHandle(p === "bottom" || p === "top");
          });
          placeRow.add(b);
        }

        this.__drawerBodyTypo = new ville.ui.typography.Typography("");
        this.__inspectorDrawer.add(placeRow, this.__drawerBodyTypo);

        const btnClose = new ville.ui.form.Button("Done");
        btnClose.setSize("sm");
        btnClose.setVariant("filled");
        btnClose.addListener("execute", () => this.__inspectorDrawer.close("done"));
        this.__inspectorDrawer.addFooter(btnClose);
      }

      const hp = range.highest_peak || {};
      this.__inspectorDrawer.setCaption(`${range.name} — Inspector`);
      this.__drawerBodyTypo.setHtml(
        `<p><strong>Highest Peak:</strong> ${hp.name || "—"} (${hp.elevation_ft || 0} ft / ${hp.elevation_m || 0} m)</p>` +
          `<p><strong>Coordinates:</strong> <code>${hp.lat ?? "—"}, ${hp.lon ?? "—"}</code></p>` +
          `<p><strong>Counties:</strong> ${(range.counties || []).join(", ")}</p>` +
          `<p><strong>Geology:</strong> ${range.geology || "—"}</p>` +
          `<p><strong>Summary:</strong> ${range.summary || "—"}</p>` +
          `<p><strong>Public Access:</strong> ${range.public_access || "—"}</p>`
      );
      this.__inspectorDrawer.open();
    },

    _openSummitSheet() {
      const range = this._getSelectedOrFirstRange();
      if (!range) return;

      if (!this.__summitSheet) {
        this.__summitSheet = new ville.ui.overlay.Sheet(
          "Swipeable Field Sheet",
          ["48%", "88%"]
        );
        this.__summitSheet.setSubtitle(
          "Drag or click the top handle pill to snap between 48% and 88% height, or swipe down to dismiss."
        );

        this.__sheetTypo = new ville.ui.typography.Typography("");

        const btnNested = new ville.ui.form.Button("Open Nested Child Sheet");
        btnNested.setSize("xs");
        btnNested.setVariant("default");
        btnNested.addListener("execute", () => {
          if (!this.__nestedSheet) {
            this.__nestedSheet = new ville.ui.overlay.Sheet(
              "Nested Top-Layer Sheet",
              ["36%", "68%"]
            );
            this.__nestedSheet.setSubtitle(
              "Promoted above the parent Sheet automatically in native #top-layer."
            );
            this.__nestedSheet.add(
              new ville.ui.typography.Typography(
                "<p>Because every <code>ville.ui.overlay.Sheet</code> uses a native HTML5 <code>&lt;dialog&gt;</code> element, nested sheets stack in exact open order with zero z-index conflicts.</p>"
              )
            );
            const closeChild = new ville.ui.form.Button("Close Nested Sheet");
            closeChild.setSize("xs");
            closeChild.setVariant("filled");
            closeChild.addListener("execute", () => this.__nestedSheet.close());
            this.__nestedSheet.addFooter(closeChild);
          }
          this.__nestedSheet.open();
        });

        this.__summitSheet.add(btnNested, this.__sheetTypo);

        const btnDone = new ville.ui.form.Button("Close Sheet");
        btnDone.setSize("sm");
        btnDone.setVariant("filled");
        btnDone.addListener("execute", () => this.__summitSheet.close("done"));
        this.__summitSheet.addFooter(btnDone);
      }

      const zones = (range.ecological_zones || [])
        .map((z) => `<li>${z}</li>`)
        .join("");
      this.__summitSheet.setCaption(`${range.name} — Field Briefing`);
      this.__sheetTypo.setHtml(
        `<h4>Ecological Sky-Island Zones</h4><ul>${zones || "<li>Chihuahuan Desert scrub</li>"}</ul>` +
          `<h4>Historical Context</h4><p>${range.historical_notes || "—"}</p>`
      );
      this.__summitSheet.open();
    },

    refresh() {
      const store = villeuiapp.data.LocalData.getInstance();
      const ranges = store.getRanges() || [];

      const rows = ranges.map((r) => {
        const hp = r.highest_peak || {};
        return [
          r.id,
          r.name,
          hp.name || "—",
          hp.elevation_ft || 0,
          hp.elevation_m || Math.round((hp.elevation_ft || 0) * 0.3048),
          hp.lat != null ? Number(hp.lat).toFixed(4) : "—",
          hp.lon != null ? Number(hp.lon).toFixed(4) : "—",
          (r.counties || []).join(", "),
          (r.notable_secondary_peaks || []).join(", ") || "—",
          (r.nearest_towns || []).join(", ") || "—",
          r.geology || "—",
          r.public_access || "—"
        ];
      });
      this.__adminModel.setData(rows);

      this.__idbDiagText.setText(
        `Active Dataset: ${ranges.length} Mountain Ranges · Visited: ${
          store.getVisitedIds().length
        } · Favorites: ${store.getFavoriteIds().length} · Field Notes: ${
          store.getNotes().length
        }. Edits in the table above synchronize directly with LocalData and IndexedDB.`
      );

      this.__authDiagText.setText(
        `Current User: ${store.getUserName()} (${store.getUserEmail()}) · Role: ${
          store.isAdminUser()
            ? "Administrator (Full Access)"
            : "Standard Explorer"
        } · Two-Factor Authentication: ${
          store.isTwoFactorEnabled()
            ? "Enabled (" + store.getTwoFactorPhone() + ")"
            : "Disabled (Configure in Settings → Security)"
        }.`
      );

      const router = ville.core.Router.getInstance();
      const meta = ville.ui.theme.manager.Meta.getInstance();
      const wtSupported = Boolean(
        ville.core.Environment.get("webapi.webTransport")
      );
      const wsSupported = Boolean(
        ville.core.Environment.get("webapi.webSocket")
      );
      this.__themeDiagText.setText(
        `Active Theme Engine: "${meta.getVendorTheme()}" (${meta.getColorScheme()} mode) · Router Engine: W3C ${
          router.getEngine() === "navigation" ? "Navigation API" : "History API"
        } · Real-Time Transport: WebTransport (${
          wtSupported ? "Supported" : "Fallback"
        }) / WebSocket (${
          wsSupported ? "Supported" : "Unavailable"
        }) · Standalone @villeui/core runtime (qx.* aliases enabled).`
      );
    }
  }
});
