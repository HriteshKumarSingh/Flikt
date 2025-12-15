class apiError {
  constructor(code, message = "success", res) {
    this.code = code;
    this.message = message;
    this.res = res;
  }
}

export { apiError };
