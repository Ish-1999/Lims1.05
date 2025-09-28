
// Simple promise-based IndexedDB helper tailored to our schema
export const DB_NAME = 'lims-db';
export const DB_VER = 1;

export function openDB(){
  return new Promise((resolve, reject)=>{
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = (e)=>{
      const db = req.result;
      // entries store
      if (!db.objectStoreNames.contains('entries')){
        const s = db.createObjectStore('entries', {keyPath:'id'});
        s.createIndex('by_mes', 'mes', {unique:false});
        s.createIndex('by_estado', 'estado', {unique:false});
        s.createIndex('by_fecha', 'fecha', {unique:false});
        s.createIndex('by_owner', 'ownerId', {unique:false});
      }
      // inventory store
      if (!db.objectStoreNames.contains('inventory')){
        const s = db.createObjectStore('inventory', {keyPath:'id'});
        s.createIndex('by_nombre', 'nombre', {unique:false});
        s.createIndex('by_cad', 'caducidad', {unique:false});
      }
      // images store (blob by id)
      if (!db.objectStoreNames.contains('images')){
        db.createObjectStore('images', {keyPath:'id'});
      }
      // users store
      if (!db.objectStoreNames.contains('users')){
        db.createObjectStore('users', {keyPath:'id'});
      }
      // settings store
      if (!db.objectStoreNames.contains('settings')){
        db.createObjectStore('settings', {keyPath:'key'});
      }
    };
    req.onsuccess = ()=> resolve(req.result);
    req.onerror = ()=> reject(req.error);
  });
}

export async function tx(storeNames, mode='readonly'){
  const db = await openDB();
  const t = db.transaction(storeNames, mode);
  return t;
}

export async function getAll(store){
  const t = await tx([store], 'readonly');
  const s = t.objectStore(store);
  return new Promise((resolve, reject)=>{
    const req = s.getAll();
    req.onsuccess = ()=> resolve(req.result || []);
    req.onerror = ()=> reject(req.error);
  });
}

export async function get(store, key){
  const t = await tx([store], 'readonly');
  const s = t.objectStore(store);
  return new Promise((resolve, reject)=>{
    const req = s.get(key);
    req.onsuccess = ()=> resolve(req.result || null);
    req.onerror = ()=> reject(req.error);
  });
}

export async function set(store, value){
  const t = await tx([store], 'readwrite');
  const s = t.objectStore(store);
  return new Promise((resolve, reject)=>{
    const req = s.put(value);
    req.onsuccess = ()=> resolve(value);
    req.onerror = ()=> reject(req.error);
  });
}

export async function del(store, key){
  const t = await tx([store], 'readwrite');
  const s = t.objectStore(store);
  return new Promise((resolve, reject)=>{
    const req = s.delete(key);
    req.onsuccess = ()=> resolve();
    req.onerror = ()=> reject(req.error);
  });
}

export async function clear(store){
  const t = await tx([store], 'readwrite');
  const s = t.objectStore(store);
  return new Promise((resolve, reject)=>{
    const req = s.clear();
    req.onsuccess = ()=> resolve();
    req.onerror = ()=> reject(req.error);
  });
}

export async function indexGetAll(store, indexName, query=null){
  const t = await tx([store], 'readonly');
  const s = t.objectStore(store).index(indexName);
  return new Promise((resolve, reject)=>{
    const req = s.getAll(query);
    req.onsuccess = ()=> resolve(req.result || []);
    req.onerror = ()=> reject(req.error);
  });
}
