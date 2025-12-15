import CryptoHelper from "../utils/cryptoHelper.js";

const asyncHandler = (fn, decryption = false) => async (req, res, next) => {
  try {
    if (decryption) {
      try {
        const decryptedBody = await CryptoHelper.decrypt({
          encryptedData: req.body.pay
        });
        console.log(decryptedBody)
        req.body = JSON.parse(decryptedBody);
      } catch (error) {
        console.error("Decryption failed:", error);
        throw new Error("Failed to decrypt request data");
      }
    }
    await Promise.resolve(fn(req, res, next)).catch(next);
  } catch (err) {
    next(err);
  }
};

export { asyncHandler };