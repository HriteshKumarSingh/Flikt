class ApiLogger {
  constructor() {}

  _isEnabled(context) {
    const env = import.meta.env;
    const flagKey = `VITE_API_${context.toUpperCase()}_LOGS`;
    const fallbackFlagKey = "VITE_SHOW_API_CLIENT_LOGS";

    const flag = env[flagKey] || env[fallbackFlagKey] || "N";
    return flag.toUpperCase() === "Y";
  }

  _tag(context, message) {
    return `[${context.toUpperCase()}] ${message}`;
  }

  info(message, context = "global") {
    if (this._isEnabled(context)) console.info(this._tag(context, message));
  }

  debug(message, context = "global") {
    if (this._isEnabled(context)) console.debug(this._tag(context, message));
  }

  error(message, context = "global") {
    if (this._isEnabled(context)) console.error(this._tag(context, message));
  }

  warn(message, context = "global") {
    if (this._isEnabled(context)) console.warn(this._tag(context, message));
  }

  trace(message, context = "global") {
    if (this._isEnabled(context)) console.trace(this._tag(context, message));
  }

  logRequest(url, body, { context = "service" } = {}) {
    if (this._isEnabled(context)) {
      this.info(
        `Request → ${url}\n Body: ${JSON.stringify(body, null, 2)}`,
        context
      );
    }
  }

  logResponse(url, data, { context = "service" } = {}) {
    if (this._isEnabled(context)) {
      let prettyString = "";
      try {
        prettyString = JSON.stringify(data, null, 2);
      } catch (e) {
        prettyString = String(data);
      }

      console.log(
        this._tag(context, `Response ← ${url}\nData:\n${prettyString}`)
      );
    }
  }

  logError(url, error, { context = "service" } = {}) {
    if (this._isEnabled(context)) {
      this.error(`Error @ ${url}\nError:`, context);
      console.error(error);
    }
  }
}

const apiLoggerInstance = new ApiLogger();
export default apiLoggerInstance;
