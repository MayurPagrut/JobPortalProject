import express from "express";
import { register, login, getCurrentUser, logout } from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { validateRegistration, validateLogin } from "../middleware/validationMiddleware.js";

const router = express.Router();

router.post("/register", validateRegistration, register);
router.post("/login", validateLogin, login);
router.get("/me", authMiddleware, getCurrentUser);
router.post("/logout", authMiddleware, logout);

export default router;
