// @ts-check
// IndexedDB üstünde küçük bir anahtar-değer deposu. Çevrimdışı çalışır.
// Depo açılamazsa (gizli pencere vb.) oyun yine çalışır, yalnızca ilerleme kaydedilmez.

const DB_NAME = 'renksiz-sehir';
const STORE = 'kv';

/** @type {Promise<IDBDatabase>|null} */
let opening = null;

function open() {
  opening ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return opening;
}

/** @param {IDBTransactionMode} mode @param {(s: IDBObjectStore) => IDBRequest} fn */
async function run(mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function load(key) {
  try {
    return await run('readonly', (s) => s.get(key));
  } catch {
    return undefined;
  }
}

export async function save(key, value) {
  try {
    await run('readwrite', (s) => s.put(value, key));
  } catch {
    /* kayıt yapılamadı; oyun devam eder */
  }
}
