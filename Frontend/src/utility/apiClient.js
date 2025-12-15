import apiLogger from "./apiLogger";
import CryptoHelper from "./cryptoHelper";
import axios from "axios";

class ApiClient {
  constructor() {
    this._isRefreshing = false;
  }

  async _refreshAccessToken(context) {
    if (this._isRefreshing) {
        apiLogger.warn(`Waiting for in-progress token refresh...`, context);
        let attempts = 0;
        while (this._isRefreshing && attempts < 5) {
            await new Promise(resolve => setTimeout(resolve, 500));
            attempts++;
        }
        if (this._isRefreshing) {
             throw new Error("Failed to acquire lock on refresh process.");
        }
        return;
    }
    
    this._isRefreshing = true;

    try {
      apiLogger.debug(`Calling refresh-token endpoint...`, context);
      const response = await axios({
        method: "POST",
        url: "/user/refresh-token",
        headers: { "Content-Type": "application/json" },
        withCredentials: true, 
      });

      this._isRefreshing = false;
      if (response.status === 200) {
        apiLogger.info(`Token refresh successful. New tokens set via cookies.`, context);
        return;
      }
      
      throw new Error(`Refresh token failed with status: ${response.status}`);
      
    } catch (e) {
      this._isRefreshing = false;
      apiLogger.error(`_refreshAccessToken failed: ${e.message}`, context);
      throw new Error("Token refresh failed. Please log in.");
    }
  }

  async sendPostRequest({ url, sendbody, headers = {}, context = "CLIENT" }) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 225 * 1000); 

    try {
      const requestHeaders = {
        "Content-Type": "application/json",
        ...headers,
      };

      apiLogger.debug(`Sending POST to ${url}`, context);
      apiLogger.debug(`Request Headers:`, context);
      apiLogger.debug(JSON.stringify(requestHeaders), context);
      apiLogger.debug(`Request Body:`, context);
      apiLogger.debug(JSON.stringify(sendbody), context);

      const response = await axios({
        method: "POST",
        url: url,
        headers: requestHeaders,
        data: sendbody,
        signal: controller.signal,
        withCredentials: true,
      });

      clearTimeout(timeoutId);

      apiLogger.debug(`Response Status: ${response.status}`, context);
      apiLogger.debug(`Response Data:`, context);
      apiLogger.debug(JSON.stringify(response.data), context);

      return response.data;
    } catch (e) {
      clearTimeout(timeoutId);

      if (axios.isCancel(e)) {
        apiLogger.error(
          `Request timed out or cancelled for ${url}: ${e.message}`,
          context
        );
        throw new Error(`Request timed out or cancelled: ${url}`);
      }

      const is401 = e.response && e.response.status === 401;
      const isFirstAttempt = !headers['X-Retry-Attempt']; 

      if (is401 && isFirstAttempt) {
        apiLogger.warn(`Access token expired (401). Attempting refresh and retry...`, context);

        try {
          await this._refreshAccessToken(context);

          const retryHeaders = { ...headers, 'X-Retry-Attempt': '1' };
          
          apiLogger.info(`Token refreshed. Retrying original request to ${url}`, context);
          
          return await this.sendPostRequest({ url, sendbody, headers: retryHeaders, context });

        } catch (refreshError) {
          apiLogger.error(`Authentication Failed after refresh attempt: ${refreshError.message}`, context);
        }
      }
      
      if (e.response && e.response.data) {
        return e.response.data;
      } else if (e.request) {
        apiLogger.error(`No response received from ${url}:`, context);
        apiLogger.error(`No response received: ${e.message}`, context);
        return {
          code: "NETWORK_ERROR",
          msg: `No response received: ${e.message}`,
          res: null
        };
      } else {
        apiLogger.error(`Request setup error for ${url}:`, context);
        apiLogger.error(e.message, context);
        return {
          code: "CLIENT_ERROR",
          msg: `Client Error: ${e.message}`,
          res: null
        };
      }
    }
  }
  async sendDeleteRequest({ url, sendbody, headers = {}, context = "CLIENT" }) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 225 * 1000); 

    try {
      const requestHeaders = {
        "Content-Type": "application/json",
        ...headers,
      };

      apiLogger.debug(`Sending POST to ${url}`, context);
      apiLogger.debug(`Request Headers:`, context);
      apiLogger.debug(JSON.stringify(requestHeaders), context);
      apiLogger.debug(`Request Body:`, context);
      apiLogger.debug(JSON.stringify(sendbody), context);

      const response = await axios({
        method: "POST",
        url: url,
        headers: requestHeaders,
        data: sendbody,
        signal: controller.signal,
        withCredentials: true,
      });

      clearTimeout(timeoutId);

      apiLogger.debug(`Response Status: ${response.status}`, context);
      apiLogger.debug(`Response Data:`, context);
      apiLogger.debug(JSON.stringify(response.data), context);

      return response.data;
    } catch (e) {
      clearTimeout(timeoutId);

      if (axios.isCancel(e)) {
        apiLogger.error(
          `Request timed out or cancelled for ${url}: ${e.message}`,
          context
        );
        throw new Error(`Request timed out or cancelled: ${url}`);
      }

      const is401 = e.response && e.response.status === 401;
      const isFirstAttempt = !headers['X-Retry-Attempt']; 

      if (is401 && isFirstAttempt) {
        apiLogger.warn(`Access token expired (401). Attempting refresh and retry...`, context);

        try {
          await this._refreshAccessToken(context);

          const retryHeaders = { ...headers, 'X-Retry-Attempt': '1' };
          
          apiLogger.info(`Token refreshed. Retrying original request to ${url}`, context);
          
          return await this.sendPostRequest({ url, sendbody, headers: retryHeaders, context });

        } catch (refreshError) {
          apiLogger.error(`Authentication Failed after refresh attempt: ${refreshError.message}`, context);
        }
      }
      
      if (e.response && e.response.data) {
        return e.response.data;
      } else if (e.request) {
        apiLogger.error(`No response received from ${url}:`, context);
        apiLogger.error(`No response received: ${e.message}`, context);
        return {
          code: "NETWORK_ERROR",
          msg: `No response received: ${e.message}`,
          res: null
        };
      } else {
        apiLogger.error(`Request setup error for ${url}:`, context);
        apiLogger.error(e.message, context);
        return {
          code: "CLIENT_ERROR",
          msg: `Client Error: ${e.message}`,
          res: null
        };
      }
    }
  }
  async sendPutRequest({ url, sendbody, headers = {}, context = "CLIENT" }) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 225 * 1000); 

    try {
      const requestHeaders = {
        "Content-Type": "application/json",
        ...headers,
      };

      apiLogger.debug(`Sending POST to ${url}`, context);
      apiLogger.debug(`Request Headers:`, context);
      apiLogger.debug(JSON.stringify(requestHeaders), context);
      apiLogger.debug(`Request Body:`, context);
      apiLogger.debug(JSON.stringify(sendbody), context);

      const response = await axios({
        method: "POST",
        url: url,
        headers: requestHeaders,
        data: sendbody,
        signal: controller.signal,
        withCredentials: true,
      });

      clearTimeout(timeoutId);

      apiLogger.debug(`Response Status: ${response.status}`, context);
      apiLogger.debug(`Response Data:`, context);
      apiLogger.debug(JSON.stringify(response.data), context);

      return response.data;
    } catch (e) {
      clearTimeout(timeoutId);

      if (axios.isCancel(e)) {
        apiLogger.error(
          `Request timed out or cancelled for ${url}: ${e.message}`,
          context
        );
        throw new Error(`Request timed out or cancelled: ${url}`);
      }

      const is401 = e.response && e.response.status === 401;
      const isFirstAttempt = !headers['X-Retry-Attempt']; 

      if (is401 && isFirstAttempt) {
        apiLogger.warn(`Access token expired (401). Attempting refresh and retry...`, context);

        try {
          await this._refreshAccessToken(context);

          const retryHeaders = { ...headers, 'X-Retry-Attempt': '1' };
          
          apiLogger.info(`Token refreshed. Retrying original request to ${url}`, context);
          
          return await this.sendPostRequest({ url, sendbody, headers: retryHeaders, context });

        } catch (refreshError) {
          apiLogger.error(`Authentication Failed after refresh attempt: ${refreshError.message}`, context);
        }
      }
      
      if (e.response && e.response.data) {
        return e.response.data;
      } else if (e.request) {
        apiLogger.error(`No response received from ${url}:`, context);
        apiLogger.error(`No response received: ${e.message}`, context);
        return {
          code: "NETWORK_ERROR",
          msg: `No response received: ${e.message}`,
          res: null
        };
      } else {
        apiLogger.error(`Request setup error for ${url}:`, context);
        apiLogger.error(e.message, context);
        return {
          code: "CLIENT_ERROR",
          msg: `Client Error: ${e.message}`,
          res: null
        };
      }
    }
  }
  async sendGetRequest({ url, sendbody, headers = {}, context = "CLIENT" }) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 225 * 1000); 

    try {
      const requestHeaders = {
        "Content-Type": "application/json",
        ...headers,
      };

      apiLogger.debug(`Sending POST to ${url}`, context);
      apiLogger.debug(`Request Headers:`, context);
      apiLogger.debug(JSON.stringify(requestHeaders), context);
      apiLogger.debug(`Request Body:`, context);
      apiLogger.debug(JSON.stringify(sendbody), context);

      const response = await axios({
        method: "POST",
        url: url,
        headers: requestHeaders,
        data: sendbody,
        signal: controller.signal,
        withCredentials: true,
      });

      clearTimeout(timeoutId);

      apiLogger.debug(`Response Status: ${response.status}`, context);
      apiLogger.debug(`Response Data:`, context);
      apiLogger.debug(JSON.stringify(response.data), context);

      return response.data;
    } catch (e) {
      clearTimeout(timeoutId);

      if (axios.isCancel(e)) {
        apiLogger.error(
          `Request timed out or cancelled for ${url}: ${e.message}`,
          context
        );
        throw new Error(`Request timed out or cancelled: ${url}`);
      }

      const is401 = e.response && e.response.status === 401;
      const isFirstAttempt = !headers['X-Retry-Attempt']; 

      if (is401 && isFirstAttempt) {
        apiLogger.warn(`Access token expired (401). Attempting refresh and retry...`, context);

        try {
          await this._refreshAccessToken(context);

          const retryHeaders = { ...headers, 'X-Retry-Attempt': '1' };
          
          apiLogger.info(`Token refreshed. Retrying original request to ${url}`, context);
          
          return await this.sendPostRequest({ url, sendbody, headers: retryHeaders, context });

        } catch (refreshError) {
          apiLogger.error(`Authentication Failed after refresh attempt: ${refreshError.message}`, context);
        }
      }
      
      if (e.response && e.response.data) {
        return e.response.data;
      } else if (e.request) {
        apiLogger.error(`No response received from ${url}:`, context);
        apiLogger.error(`No response received: ${e.message}`, context);
        return {
          code: "NETWORK_ERROR",
          msg: `No response received: ${e.message}`,
          res: null
        };
      } else {
        apiLogger.error(`Request setup error for ${url}:`, context);
        apiLogger.error(e.message, context);
        return {
          code: "CLIENT_ERROR",
          msg: `Client Error: ${e.message}`,
          res: null
        };
      }
    }
  }
}

export default ApiClient;