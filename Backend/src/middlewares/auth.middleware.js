import JWT from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { apiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const verifyJWT = asyncHandler(async (req, _, next) => {
  try {
    const token = req.cookies.accessToken;

    if (!token) {
      throw new apiError(
        401,
        "Unauthorized access: Access token is missing or invalid"
      );
    }

    const decodedToken = JWT.verify(token, process.env.ACCESS_TOKEN_SECRET);

    const user = await User.findById(decodedToken._id).select(
      "-password -refreshToken"
    );

    if (!user) {
      throw new apiError(
        401,
        "Invalid access token: User not found, please log in again"
      );
    }
    req.user = user;
    next();
  } catch (error) {
    throw new apiError(
      401,
      error.message || "Unauthorized access: Access token is invalid or expired"
    );
  }
});

export { verifyJWT };