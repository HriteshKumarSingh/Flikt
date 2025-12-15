import FingerprintJS from '@fingerprintjs/fingerprintjs';
import storageHelper from '../utility/storageHelper';
const DEVICE_ID_KEY = 'app_device_id';
const getDeviceIdPromise = async () => {
  let deviceId = await storageHelper.read(DEVICE_ID_KEY, "app_device_id");
  if (!deviceId) {
    try {
      const fp = await FingerprintJS.load();
      const result = await fp.get();
      deviceId = result.visitorId;
    } catch (error) {
      console.error("Error generating device ID with FingerprintJS, falling back to random ID:", error);
      deviceId = 'fallback-device-id-' + Math.random().toString(36).substring(2, 15);
    }

    let appStage = await storageHelper.read("appStage");
    if (!appStage) {
      appStage = {};
    }
    await storageHelper.write("appStage", { ...appStage, app_device_id: deviceId });
  }
  return deviceId;
};

export const GLOBAL_ENV_DATA = {
  APP_NAME: import.meta.env.VITE_APP_NAME,
  APP_VERSION: import.meta.env.VITE_APP_VERSION,
  DEVICE_ID_PROMISE: getDeviceIdPromise,

  appSecret: import.meta.env.VITE_APP_SECRET,
  appToken: import.meta.env.VITE_APP_TOKEN,
  appHmacKey: import.meta.env.VITE_APP_HMAC_KEY,
  localCryptoToken: import.meta.env.VITE_LOCAL_CRYPTO_TOKEN,
  apiPayloadEncrypt : import.meta.env.VITE_API_PAYLOAD_ENCRYPTED,
  SESSION_TIME_OUT: import.meta.env.VITE_SESSION_TIME_OUT,
  GLOBAL_LOGS: import.meta.env.VITE_API_GLOBAL_LOGS,
  CLIENT_LOGS: import.meta.env.VITE_API_CLIENT_LOGS,
  SERVICE_LOGS: import.meta.env.VITE_API_SERVICE_LOGS,
  SHOW_API_CLIENT_LOGS: import.meta.env.VITE_SHOW_API_CLIENT_LOGS,



  BASE_URL: import.meta.env.VITE_BASE_URL,

  GEO_LAT: null,
  GEO_LONG: null,
};

if ("geolocation" in navigator) {
  navigator.geolocation.getCurrentPosition(
    (position) => {
      GLOBAL_ENV_DATA.GEO_LAT = position.coords.latitude;
      GLOBAL_ENV_DATA.GEO_LONG = position.coords.longitude;
    },
    (error) => {
      console.warn("Geolocation permission denied or error occurred:", error);
      GLOBAL_ENV_DATA.GEO_LAT = null;
      GLOBAL_ENV_DATA.GEO_LONG = null;
    },
    {
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 0,
    }
  );
} else {
  console.warn("Geolocation is not supported by this browser.");
  GLOBAL_ENV_DATA.GEO_LAT = null;
  GLOBAL_ENV_DATA.GEO_LONG = null;
}
