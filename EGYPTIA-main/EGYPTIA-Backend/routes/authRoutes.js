import express from "express";
import { login, register, registerAdmin, googleAuth, facebookAuth } from "../controllers/authController.js";
const router = express.Router();

// register new user
router.post("/signup", register);

// login existing user
router.post("/login", login);

router.post("/google", googleAuth);
router.post("/facebook", facebookAuth);

// create or promote admin (protected by ADMIN_SETUP_SECRET)
router.post("/register-admin", registerAdmin);

export default router;

