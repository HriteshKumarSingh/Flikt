import Router from "express";
import {
  signup,
  login,
  logout,
  refreshAccessToken,
} from "../controllers/user.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js"; 

const router = Router();

router.route("/user/signup").post(signup);
router.route("/user/login").post(login);
router.route("/user/refresh-token").post(refreshAccessToken);
router.route("/user/logout").post(verifyJWT, logout); 

export default router;