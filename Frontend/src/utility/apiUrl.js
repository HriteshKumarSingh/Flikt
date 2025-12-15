import { GLOBAL_ENV_DATA } from "../config/env";

class ApiUrl {
  static _endpoints = {
    // =================== Authentication ====================
    registerUser: "user/signup",
    loginUser: "user/login",
    logoutUser: "user/logout",
  };

  static getEndpointToUrl(apiEndpoint, appService) {
    const path = ApiUrl._endpoints[apiEndpoint];
    if (path === undefined) {
      return ApiUrl._getBaseUrlForService(appService) + apiEndpoint;
    }

    const baseUrl = ApiUrl._getBaseUrlForService(appService);
    return `${baseUrl}${path}`;
  }

  static _getBaseUrlForService(service) {
    const serviceMap = {
      flikt: GLOBAL_ENV_DATA.BASE_URL,
    };

    let selectedBaseUrl = service ? serviceMap[service] : GLOBAL_ENV_DATA.BASE_URL;

    if (!selectedBaseUrl) {
      selectedBaseUrl = GLOBAL_ENV_DATA.BASE_URL;
    }

    if (!selectedBaseUrl || selectedBaseUrl.trim() === "") {
      throw new Error(
        `Missing BASE_URL for service '${
          service || "default"
        }' in .env file. Ensure VITE_BASE_URL or VITE_BASE_URL_${service?.toUpperCase()} is set.`
      );
    }

    return selectedBaseUrl.endsWith("/")
      ? selectedBaseUrl
      : `${selectedBaseUrl}/`;
  }

  static get allMethods() {
    return Object.keys(ApiUrl._endpoints);
  }
}

export default ApiUrl;
