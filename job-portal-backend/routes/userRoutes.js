import express from "express";
import {
  getProfile,
  updateProfile,
  changePassword,
  getUserById,
  deleteAccount,
  getJobSeekerDashboard
} from "../controllers/userController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { jobSeekerOnly } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Protected routes (MUST come before /:id to avoid param conflicts)
router.get("/profile/me", authMiddleware, getProfile);
router.put("/profile/me", authMiddleware, updateProfile);
router.put("/profile/change-password", authMiddleware, changePassword);
router.delete("/profile/me", authMiddleware, deleteAccount);

// Job seeker dashboard
router.get("/dashboard/jobseeker", authMiddleware, jobSeekerOnly, getJobSeekerDashboard);

// Public route (must be LAST since /:id matches anything)
router.get("/:id", getUserById);

export default router;
