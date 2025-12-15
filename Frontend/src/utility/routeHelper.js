import CryptoJS from 'crypto-js';

const SECRET_KEY = 'flikt_secret_key_123';

export const encryptPath = (text) => {
  const ciphertext = CryptoJS.AES.encrypt(text, SECRET_KEY).toString();
  return CryptoJS.enc.Hex.stringify(CryptoJS.enc.Utf8.parse(ciphertext));
};

export const decryptPath = (hashedText) => {
  try {
    const bytes = CryptoJS.enc.Hex.parse(hashedText);
    const ciphertext = bytes.toString(CryptoJS.enc.Utf8);
    const decryptedData = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    return decryptedData.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    return null;
  }
};