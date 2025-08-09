// crypto.js (using CryptoJS)
import CryptoJS from 'crypto-js';

/**
 * Encrypts a mnemonic phrase with a password using AES.
 * @param {string} mnemonic - The secret mnemonic phrase.
 * @param {string} password - The password to use for encryption.
 * @returns {string} - A single string representing the encrypted data.
 *                     This string contains everything needed for decryption.
 */
export function encryptMnemonic({mnemonic, password}:{mnemonic:string, password:string}) {
  // CryptoJS.AES.encrypt handles all the complex parts for you (salting, key derivation).
  // It returns a special CipherParams object, which we convert to a string to store.
  const ciphertext = CryptoJS.AES.encrypt(mnemonic, password).toString();
  return ciphertext;
}

/**
 * Decrypts a ciphertext string back into a mnemonic phrase.
 * @param {string} ciphertext - The encrypted data string from encryptMnemonic.
 * @param {string} password - The user's password.
 * @returns {string} - The original decrypted mnemonic phrase.
 */
export function decryptMnemonic({ciphertext, password}:{ciphertext:string, password:string}) {
  // Decrypt the data.
  const bytes = CryptoJS.AES.decrypt(ciphertext, password);

  // Convert the decrypted bytes back to a readable string (UTF-8).
  const originalText = bytes.toString(CryptoJS.enc.Utf8);

  // If the password was wrong, `originalText` will be an empty string.
  if (!originalText) {
    throw new Error('Decryption failed: Invalid password.');
  }

  return originalText;
}