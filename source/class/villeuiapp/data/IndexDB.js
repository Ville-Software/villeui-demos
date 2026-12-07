/**
 * Centralized IndexedDB Data Access Singleton (`villeuiapp.data.IndexDB`).
 *
 * Manages a single shared `IDBDatabase` connection (`wtx_mountain_ranges_db` v1)
 * with two object stores (`mountain_ranges` and `range_notes`), seeding all 30
 * Trans-Pecos mountain ranges from `villeuiapp.data.LocalData.RANGES` on initial boot.
 */
qx.Class.define("villeuiapp.data.IndexDB", {
  type: "singleton",
  extend: qx.core.Object,

  statics: {
    DB_NAME: "wtx_mountain_ranges_db",
    DB_VERSION: 2,
    RANGES_STORE: "mountain_ranges",
    NOTES_STORE: "range_notes"
  },

  construct() {
    super();
    this.__dbPromise = null;
  },

  members: {
    __dbPromise: null,

    /**
     * Opens (or returns the cached) `IDBDatabase` connection and seeds all 30 ranges.
     *
     * @returns {Promise<IDBDatabase|null>}
     */
    openDatabase() {
      if (this.__dbPromise) {
        return this.__dbPromise;
      }

      this.__dbPromise = new Promise((resolve) => {
        if (typeof window === "undefined" || typeof window.indexedDB === "undefined") {
          resolve(null);
          return;
        }

        let req;
        try {
          req = window.indexedDB.open(
            villeuiapp.data.IndexDB.DB_NAME,
            villeuiapp.data.IndexDB.DB_VERSION
          );
        } catch (_) {
          resolve(null);
          return;
        }

        req.onupgradeneeded = (evt) => {
          const db = evt.target.result;
          if (!db.objectStoreNames.contains(villeuiapp.data.IndexDB.RANGES_STORE)) {
            const store = db.createObjectStore(villeuiapp.data.IndexDB.RANGES_STORE, {
              keyPath: "id"
            });
            store.createIndex("name", "name", { unique: false });
          }
          if (!db.objectStoreNames.contains(villeuiapp.data.IndexDB.NOTES_STORE)) {
            const notesStore = db.createObjectStore(villeuiapp.data.IndexDB.NOTES_STORE, {
              keyPath: "id"
            });
            notesStore.createIndex("rangeId", "rangeId", { unique: false });
          }
        };

        req.onerror = () => resolve(null);

        req.onsuccess = (evt) => {
          resolve(evt.target.result);
        };
      });

      return this.__dbPromise;
    },

    /**
     * Initializes IndexedDB and returns all 30 West Texas Mountain Ranges.
     *
     * @returns {Promise<Array<Object>>}
     */
    async loadAllRanges() {
      const fallback = villeuiapp.data.LocalData.RANGES.slice();
      const db = await this.openDatabase();
      if (!db) {
        return fallback;
      }

      return new Promise((resolve) => {
        try {
          const tx = db.transaction(villeuiapp.data.IndexDB.RANGES_STORE, "readonly");
          const store = tx.objectStore(villeuiapp.data.IndexDB.RANGES_STORE);
          const getAllReq = store.getAll();

          getAllReq.onsuccess = () => {
            const existing = getAllReq.result;
            if (Array.isArray(existing) && existing.length >= 30) {
              villeuiapp.data.LocalData.getInstance().setRanges(existing);
              resolve(existing);
            } else {
              const seedTx = db.transaction(
                villeuiapp.data.IndexDB.RANGES_STORE,
                "readwrite"
              );
              const seedStore = seedTx.objectStore(villeuiapp.data.IndexDB.RANGES_STORE);
              for (const item of fallback) {
                seedStore.put(item);
              }
              seedTx.oncomplete = () => {
                villeuiapp.data.LocalData.getInstance().setRanges(fallback);
                resolve(fallback);
              };
              seedTx.onerror = () => resolve(fallback);
            }
          };

          getAllReq.onerror = () => resolve(fallback);
        } catch (_) {
          resolve(fallback);
        }
      });
    },

    /**
     * Persists a field note into the IndexedDB `range_notes` object store.
     *
     * @param {Object} noteObj
     * @returns {Promise<boolean>}
     */
    async saveNote(noteObj) {
      if (!noteObj || !noteObj.id) return false;
      const db = await this.openDatabase();
      if (!db || !db.objectStoreNames.contains(villeuiapp.data.IndexDB.NOTES_STORE)) {
        return false;
      }
      return new Promise((resolve) => {
        try {
          const tx = db.transaction(villeuiapp.data.IndexDB.NOTES_STORE, "readwrite");
          tx.objectStore(villeuiapp.data.IndexDB.NOTES_STORE).put(noteObj);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_) {
          resolve(false);
        }
      });
    }
  }
});
