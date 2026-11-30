// Keeps the playlist on the device with IndexedDB, so songs stay in the list
// after the app is closed and opened again.
// Exposes window.MusicStore = { put, getAll, remove }.
(function () {
  const DB_NAME = 'musicQuest';
  const DB_VERSION = 1;
  const STORE = 'tracks';

  let dbPromise = null;

  function openDb() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) {
        reject(new Error('indexeddb is not available'));
        return;
      }
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = function () {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: 'id' });
        }
      };
      request.onsuccess = function () {
        resolve(request.result);
      };
      request.onerror = function () {
        reject(request.error);
      };
    });
  }

  function db() {
    if (!dbPromise) dbPromise = openDb();
    return dbPromise;
  }

  async function put(record) {
    const database = await db();
    return new Promise(function (resolve, reject) {
      const transaction = database.transaction(STORE, 'readwrite');
      transaction.objectStore(STORE).put(record);
      transaction.oncomplete = function () {
        resolve(record.id);
      };
      transaction.onerror = function () {
        reject(transaction.error);
      };
      transaction.onabort = function () {
        reject(transaction.error);
      };
    });
  }

  async function getAll() {
    const database = await db();
    return new Promise(function (resolve, reject) {
      const transaction = database.transaction(STORE, 'readonly');
      const request = transaction.objectStore(STORE).getAll();
      request.onsuccess = function () {
        resolve(request.result || []);
      };
      request.onerror = function () {
        reject(request.error);
      };
    });
  }

  async function remove(id) {
    const database = await db();
    return new Promise(function (resolve, reject) {
      const transaction = database.transaction(STORE, 'readwrite');
      transaction.objectStore(STORE).delete(id);
      transaction.oncomplete = function () {
        resolve(id);
      };
      transaction.onerror = function () {
        reject(transaction.error);
      };
    });
  }

  window.MusicStore = { put: put, getAll: getAll, remove: remove };
})();
