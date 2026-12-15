// Writes the workspace JSON straight into the project's src/data folder.
// Uses the File System Access API (Chrome / Edge, on https or localhost).
// The folder handle is kept in IndexedDB so you only pick the folder once;
// the browser may ask you to re-allow access after a restart (one click).

const DB_NAME = 'autodidact-fs';
const STORE = 'handles';
const KEY = 'data-dir';

export const fsSupported = () =>
  typeof window !== 'undefined' && typeof window.showDirectoryPicker === 'function';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(key) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE, 'readonly').objectStore(STORE).get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, value) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDelete(key) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// Let the teacher choose the data folder. Refuses folders that don't look like src/data.
export async function pickDataFolder() {
  const handle = await window.showDirectoryPicker({ mode: 'readwrite' });
  try {
    await handle.getFileHandle('classes.json');
  } catch {
    throw new Error('This folder has no classes.json. Pick the folder that holds your data files (src/data).');
  }
  await idbSet(KEY, handle);
  return handle;
}

// On page load: get the saved handle back and see whether write access is still granted.
export async function restoreDataFolder() {
  if (!fsSupported()) return { handle: null, granted: false };
  const handle = await idbGet(KEY);
  if (!handle) return { handle: null, granted: false };
  const perm = await handle.queryPermission({ mode: 'readwrite' });
  return { handle, granted: perm === 'granted' };
}

// Must be called from a click handler (browser rule).
export async function requestAccess(handle) {
  return (await handle.requestPermission({ mode: 'readwrite' })) === 'granted';
}

export async function forgetDataFolder() {
  await idbDelete(KEY);
}

export async function writeJsonFile(dirHandle, fileName, data) {
  const fileHandle = await dirHandle.getFileHandle(fileName, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(`${JSON.stringify(data, null, 2)}\n`);
  await writable.close();
}