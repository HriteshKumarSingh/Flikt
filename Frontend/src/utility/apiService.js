import ApiClient from "./apiClient";
import apiLogger from "./apiLogger";
import ApiUrl from "./apiUrl";
import { GLOBAL_ENV_DATA } from "../config/env";
import CryptoHelper, { EncodingType } from "./cryptoHelper";

class ApiService {
  _apiClient = new ApiClient();
  _logger = apiLogger;

  static _deviceType = "WEB";

  static async generateRefId() {
    const now = new Date();
    const timestamp = now
      .toISOString()
      .replace(/[-:T.]/g, "")
      .slice(0, 17);
    const randomDigits = (now.getMilliseconds() % 10000)
      .toString()
      .padStart(4, "0");

    const refId = `${timestamp}${randomDigits}`;
    return refId;
  }

  _getTimestamp() {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, "0");
    const day = now.getDate().toString().padStart(2, "0");
    const hours = now.getHours().toString().padStart(2, "0");
    const minutes = now.getMinutes().toString().padStart(2, "0");
    const seconds = now.getSeconds().toString().padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  async _generateMeta({ reqAction, pid = "FLIKT", refId }) {
    const deviceId = await GLOBAL_ENV_DATA.DEVICE_ID_PROMISE();

    return {
      pid: pid,
      appName: GLOBAL_ENV_DATA.APP_NAME,
      appVersion: GLOBAL_ENV_DATA.APP_VERSION,
      deviceId: deviceId,
      deviceType: ApiService._deviceType,
      refId: refId || (await ApiService.generateRefId()),
      ts: this._getTimestamp(),
      geoLat: GLOBAL_ENV_DATA.GEO_LAT || "NA",
      geoLong: GLOBAL_ENV_DATA.GEO_LONG || "NA",
      reqAction: reqAction,
    };
  }

  async doApiCall({
    method,
    apiEndPoint,
    reqAction,
    refId,
    apiService,
    payload,
    pid,
    encryptPayload = false,
    decryptResponse = false,
    encryptionFormat = EncodingType.BASE64,
    additionalHeaders = {},
  }) {
    const actualPid = pid || "FLIKT";
    const url = ApiUrl.getEndpointToUrl(apiEndPoint, apiService);
    const meta = await this._generateMeta({ reqAction, pid: actualPid, refId });

    this._logger.info(`[Payload]  : ${JSON.stringify(payload)}`);
    this._logger.debug(`[ApiService] URL: ${url}`, "service");
    this._logger.debug(`[ApiService] Meta:`, "service");
    this._logger.debug(JSON.stringify(meta), "service");
    this._logger.debug(`[ApiService] Payload:`, "service");
    this._logger.debug(JSON.stringify(payload), "service");

    let requestBody;

    if (GLOBAL_ENV_DATA.apiPayloadEncrypt == "Y" || encryptPayload) {
      const encrypted = await CryptoHelper.encrypt({
        plainText: JSON.stringify(payload)
      });
      console.log("EXECUTED")
      console.log(encryptPayload)
      requestBody = {
        meta: meta,
        pay: encrypted,
      };
    } else {
      requestBody = {
        meta: meta,
        pay: payload,
      };
    }

    this._logger.logRequest(url, requestBody, "service");

    const bodyToSend = JSON.stringify(requestBody);
    this._logger.debug(`Request Body (JSON string):`, "service");
    this._logger.debug(bodyToSend, "service");

    try {
      let response;

      if (method === "POST") {
        response = await this._apiClient.sendPostRequest({
          url: url,
          sendbody: bodyToSend,
          headers: additionalHeaders,
          context: "service",
        });
      } else if (method === "GET") {
        response = await this._apiClient.sendGetRequest({
          url: url,
          sendbody: bodyToSend,
          headers: additionalHeaders,
          context: "service",
        });
      } else if (method === "PUT") {
        response = await this._apiClient.sendPutRequest({
          url: url,
          sendbody: bodyToSend,
          headers: additionalHeaders,
          context: "service",
        });
      } else if (method === "DELETE") {
        response = await this._apiClient.sendDeleteRequest({
          url: url,
          sendbody: bodyToSend,
          headers: additionalHeaders,
          context: "service",
        });
      }

      this._logger.debug(`API Response:`, "service");
      this._logger.debug(response, "service");

      if (
        decryptResponse &&
        typeof response === "object" &&
        response !== null &&
        response.hasOwnProperty("res")
      ) {
        const decryptedString = await CryptoHelper.decrypt({
          encryptedData: response.res,
          inputEncoding: encryptionFormat,
        });

        const decoded = JSON.parse(decryptedString);
        this._logger.logResponse(url, decoded, { context: "service" });
        return decoded;
      }

      this._logger.logResponse(url, response, "service");
      return response;
    } catch (e) {
      this._logger.logError(url, e, "service");
      throw e;
    }
  }
}

export default new ApiService();
