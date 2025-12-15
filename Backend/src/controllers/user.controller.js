import { User } from "../models/user.model.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import JWT from "jsonwebtoken"; 


const generateAccessAndRefereshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      throw new Error("User not found for token generation");
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    console.error("Error in generateAccessAndRefereshTokens:", error.message);
    throw new apiError(500, "Unable to generate token, please try again later");
  }
};

// SignUp Controller
const signup = asyncHandler(async (req, res) => {
  const { fullName, email, password, coverImage } = req.body.pay || {};

  if (
    [fullName, email, password, coverImage].some(
      (field) => !field || (typeof field === "string" && field.trim() === "")
    )
  ) {
    throw new apiError(400, "All fields are required", null);
  }

  if (!email.includes("@")) {
    throw new apiError(400, "Invalid email format", null);
  }

  const existUser = await User.findOne({ email });

  if (existUser) {
    throw new apiError(409, "Email already exists", null);
  }

  const user = await User.create({
    fullName: fullName.trim().toLowerCase(),
    email: email.trim().toLowerCase(),
    password,
    coverImage,
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken -createdAt -updatedAt -__v"
  );

  if (!createdUser) {
    throw new apiError(500, "User creation failed", null);
  }

  return res
    .status(201)
    .json(new apiResponse(201, "Account created successfully", createdUser));
});

// Login Controller
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body.pay || {};

  if ([email, password].some((fields) => !fields || fields.trim() === "")) {
    throw new apiError(400, "All fields are required");
  }

  if (!email.includes("@")) { 
    throw new apiError(400, "Invalid email format");
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });

  if (!user) {
    throw new apiError(404, "User not found");
  }

  const isPasswordValid = await user.isPasswordCorrect(password.trim());

  if (!isPasswordValid) {
    throw new apiError(401, "Invalid login credentials");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefereshTokens(
    user._id
  );

  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken -createdAt -updatedAt -__v"
  );

  const cookieOptions = {
    httpOnly: true,
    secure: false, 
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, cookieOptions)
    .cookie("refreshToken", refreshToken, cookieOptions)
    .json(new apiResponse(200, "Login successful", loggedInUser));
});

// Refresh Access Token Controller
const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies.refreshToken;

  if (!incomingRefreshToken) {
    throw new apiError(401, "Unauthorized request: Refresh token is missing");
  }

  try {
    const decodedToken = JWT.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    const user = await User.findById(decodedToken._id);

    if (!user) {
      throw new apiError(401, "Invalid refresh token: User not found");
    }

    if (incomingRefreshToken !== user.refreshToken) {
      throw new apiError(401, "Refresh token is expired or has been used/revoked");
    }

    const { accessToken, refreshToken } = await generateAccessAndRefereshTokens(
      user._id
    );

    const cookieOptions = {
      httpOnly: true,
      secure: false, 
    };

    return res
      .status(200)
      .cookie("accessToken", accessToken, cookieOptions)
      .cookie("refreshToken", refreshToken, cookieOptions)
      .json(new apiResponse(200, "Access token refreshed successfully"));
  } catch (error) {
    // Catch errors from JWT verification or other logic
    throw new apiError(401, error.message || "Invalid refresh token");
  }
});

// Logout Controller
const logout = asyncHandler(async (req, res) => {
  const user = req.user; 

  await User.findByIdAndUpdate(
    user._id,
    {
      $set: {
        refreshToken: null,
      },
    },
    {
      new: true,
    }
  );

  const cookieOptions = {
    httpOnly: true,
    secure: false, 
  };

  return res
    .status(200)
    .clearCookie("accessToken", cookieOptions)
    .clearCookie("refreshToken", cookieOptions)
    .json(new apiResponse(200, "You have been logged out successfully"));
});


export { signup, login, logout, refreshAccessToken };