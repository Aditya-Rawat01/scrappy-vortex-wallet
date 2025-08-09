import { openDB } from 'idb';

const DB_NAME = 'vortex-wallet';
const STORE_NAME = 'wallet';
const DB_VERSION = 1;

async function initDB() {
  const db = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      console.log('Creating or upgrading database schema');
      // Create an "object store" (like a table in SQL) to hold our wallet data.
      // We'll use a fixed key, so we don't need a keyPath or autoIncrement.
      db.createObjectStore(STORE_NAME);
    },
  });
  return db;
}

// Function to save your encrypted data
export async function saveEncryptedWallet(encryptedData:string) {
  const db = await initDB();
  // We use 'put' to save the data. We give it a fixed key 'myMnemonic'
  // so we can easily retrieve it later. 'put' will create or update.
  await db.put(STORE_NAME, encryptedData, 'myMnemonic');
  console.log('Encrypted wallet saved to IndexedDB');
}

// Function to retrieve your encrypted data
export async function getEncryptedWallet() {
  const db = await initDB();
  const data:string|undefined = await db.get(STORE_NAME, 'myMnemonic');
  console.log('Retrieved encrypted wallet from IndexedDB', data);
  return data;
}