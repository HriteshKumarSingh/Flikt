import { GLOBAL_ENV_DATA } from "../config/env.js";
import CryptoJS from "crypto-js";

export const EncodingType = {
  BASE64: "base64",
  HEX: "hex",
};

class CryptoHelper {
  static _aesGcmNonceLength = 12;
  static _aesGcmMacLength = 16;

  static async deriveAesKeyFromEnv(inputkeyString) {
    let keyString;
    if (!inputkeyString) {
      const secret = GLOBAL_ENV_DATA.appSecret || "";
      const token = GLOBAL_ENV_DATA.appToken || "";

      if (!secret || !token) {
        throw new Error(
          "Missing appSecret or appToken in environment configuration."
        );
      }

      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const day = String(now.getDate()).padStart(2, "0");
      const ymd = `${year}${month}${day}`;

      keyString = `${token}${secret}${ymd}`;
    } else {
      keyString = `${inputkeyString}`;
    }

    const textEncoder = new TextEncoder();
    const data = textEncoder.encode(keyString);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const fullHash = new Uint8Array(hashBuffer);

    const aesKeyBytes = fullHash.slice(0, 32);

    return await crypto.subtle.importKey(
      "raw",
      aesKeyBytes,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  static async encrypt({
    plainText,
    outputEncoding = EncodingType.BASE64,
    externalNonce,
    keyString,
  }) {
    const textEncoder = new TextEncoder();
    const data = textEncoder.encode(plainText);
    const secretKey = await CryptoHelper.deriveAesKeyFromEnv(keyString);

    const nonce =
      externalNonce ||
      crypto.getRandomValues(new Uint8Array(CryptoHelper._aesGcmNonceLength));

    const encryptedData = await crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv: nonce,
      },
      secretKey,
      data
    );

    const ciphertextAndTag = new Uint8Array(encryptedData);
    const ciphertext = ciphertextAndTag.slice(
      0,
      ciphertextAndTag.length - CryptoHelper._aesGcmMacLength
    );
    const mac = ciphertextAndTag.slice(
      ciphertextAndTag.length - CryptoHelper._aesGcmMacLength
    );

    const combinedBytes = new Uint8Array(nonce.length + mac.length + ciphertext.length);
    combinedBytes.set(nonce, 0);
    combinedBytes.set(mac, nonce.length);
    combinedBytes.set(ciphertext, nonce.length + mac.length);

    if (outputEncoding === EncodingType.HEX) {
      return Array.from(combinedBytes)
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    } else {
      let binary = "";
      const len = combinedBytes.byteLength;
      for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(combinedBytes[i]);
      }
      return btoa(binary);
    }
  }

  static async decrypt({
    encryptedData,
    keyString,
    inputEncoding = EncodingType.BASE64,
  }) {
    const secretKey = await CryptoHelper.deriveAesKeyFromEnv(keyString);

    let bytes;
    if (inputEncoding === EncodingType.HEX) {
      bytes = new Uint8Array(
        encryptedData.match(/.{1,2}/g).map((byte) => parseInt(byte, 16))
      );
    } else {
      const binaryString = atob(encryptedData);
      bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
    }

    if (
      bytes.length <
      CryptoHelper._aesGcmNonceLength + CryptoHelper._aesGcmMacLength
    ) {
      throw new Error(
        "Encrypted data is too short to contain nonce, MAC, and ciphertext."
      );
    }

    const nonce = bytes.slice(0, CryptoHelper._aesGcmNonceLength);
    const mac = bytes.slice(
      CryptoHelper._aesGcmNonceLength,
      CryptoHelper._aesGcmNonceLength + CryptoHelper._aesGcmMacLength
    );
    const ciphertext = bytes.slice(
      CryptoHelper._aesGcmNonceLength + CryptoHelper._aesGcmMacLength
    );

    const combinedCiphertextAndTag = new Uint8Array(ciphertext.length + mac.length);
    combinedCiphertextAndTag.set(ciphertext, 0);
    combinedCiphertextAndTag.set(mac, ciphertext.length);

    try {
      const decryptedBuffer = await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: nonce,
        },
        secretKey,
        combinedCiphertextAndTag
      );
      const textDecoder = new TextDecoder();
      return textDecoder.decode(decryptedBuffer);
    } catch (e) {
      console.error("Decryption failed:", e);
      throw new Error(
        "Decryption failed. Data might be corrupted or key is incorrect."
      );
    }
  }

  static generateEnvHmacSha256(message) {
    const hmacKey = GLOBAL_ENV_DATA.appHmacKey || "";
    if (!hmacKey) {
      throw new Error("appHmacKey not set in environment configuration.");
    }

    const hmac = CryptoJS.HmacSHA256(message, hmacKey);
    return hmac.toString(CryptoJS.enc.Hex);
  }

  static getSha256(input) {
    const hash = CryptoJS.SHA256(input);
    return hash.toString(CryptoJS.enc.Hex);
  }

  static async generateRandomAesKeyBase64() {
    const key = await crypto.subtle.generateKey(
      {
        name: "AES-GCM",
        length: 256,
      },
      true,
      ["encrypt", "decrypt"]
    );
    const exportedKey = await crypto.subtle.exportKey("raw", key);
    return btoa(String.fromCharCode(...new Uint8Array(exportedKey)));
  }

  static _getTodayDateYmd() {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, "0");
    const day = now.getDate().toString().padStart(2, "0");
    return `${year}${month}${day}`;
  }

  static getHmac() {
    const dateStr = CryptoHelper._getTodayDateYmd();
    const message = `FLIKT${dateStr}`;
    const hmac = CryptoJS.HmacSHA256(message, message);
    return hmac.toString(CryptoJS.enc.Hex);
  }

  static generateOtpHash(totp, mobileNo, refId) {
    const input = `${totp}${mobileNo}${refId}`;
    return CryptoHelper.getSha256(input);
  }

  static generateEmailOtpHash(totp, email, refId) {
    const input = `${totp}${email}${refId}`;
    return CryptoHelper.getSha256(input);
  }

  static generatePanHash(agentName, panNo) {
    const inputString = `${agentName.trim().toUpperCase()}${panNo
      .trim()
      .toUpperCase()}`;
    const panHash = CryptoHelper.getSha256(inputString);
    console.log(panHash);
    return panHash;
  }
}

export default CryptoHelper;