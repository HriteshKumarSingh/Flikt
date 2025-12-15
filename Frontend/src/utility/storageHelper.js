import CryptoHelper, { EncodingType } from "./cryptoHelper";
import { GLOBAL_ENV_DATA } from "../config/env";

class StorageHelper {
  async write(key, value, encrypted = true) {
    try {
      let dataToStore;

      const payload = {
        data: value,
      };

      if (encrypted) {
        try {
          const keyString = GLOBAL_ENV_DATA.localCryptoToken;
          const stringValue = JSON.stringify(value);
          const encryptedData = await CryptoHelper.encrypt({
            plainText: stringValue,
            keyString,
          });
          payload.data = encryptedData;
        } catch (e) {
          console.error(
            `[SharedPrefStore] Encryption failed for key "${key}":`,
            e
          );
          throw new Error(
            `Failed to encrypt data for key "${key}": ${e.message}`
          );
        }
      }

      dataToStore = JSON.stringify(payload);
      console.log("DATA TO STORE : ", dataToStore);
      localStorage.setItem(key, dataToStore);
    } catch (e) {
      console.error(
        `[SharedPrefStore] Error writing to localStorage key "${key}":`,
        e
      );
      throw e;
    }
  }

  async read(key, encrypted = true) {
    try {
      const dataFromStorage = localStorage.getItem(key);

      if (dataFromStorage === null) {
        return null;
      }

      let stringValue;

      try {
        const parsed = JSON.parse(dataFromStorage);
        const keyString = GLOBAL_ENV_DATA.localCryptoToken;

        stringValue = encrypted
          ? await CryptoHelper.decrypt({
              encryptedData: parsed.data,
              keyString,
            })
          : JSON.stringify(parsed.data);
      } catch (e) {
        console.error(
          `[SharedPrefStore] ${
            encrypted ? "Decryption" : "Reading"
          } failed for key "${key}". Data might be corrupted or not formatted as expected:`,
          e
        );
        throw new Error(
          `Failed to ${encrypted ? "decrypt" : "read"} data for key "${key}": ${
            e.message
          }`
        );
      }

      return JSON.parse(stringValue);
    } catch (e) {
      console.error(
        `[SharedPrefStore] Error reading or parsing from localStorage key "${key}":`,
        e
      );
      throw e;
    }
  }

  async update(key, newValue, encrypted = true) {
    return this.write(key, newValue, encrypted);
  }

  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.error(
        `[SharedPrefStore] Error removing from localStorage key "${key}":`,
        e
      );
    }
  }

  clearAll() {
    try {
      localStorage.clear();
      console.log(`[SharedPrefStore] Cleared all localStorage data.`);
    } catch (e) {
      console.error(`[SharedPrefStore] Error clearing localStorage:`, e);
    }
  }
}

export default new StorageHelper();