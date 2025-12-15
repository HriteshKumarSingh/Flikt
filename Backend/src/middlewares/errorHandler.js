const errorHandler = (err, req, res, next) => {
  if (err instanceof Object && err.code) {
    return res.status(err.code).json({
      code: err.code,
      message: err.message || "Something went wrong",
      res: null,
    });
  }

  return res.status(500).json({
    code: 500,
    message: err.message || "Internal Server Error",
    res: null,
  });
};

export { errorHandler };
