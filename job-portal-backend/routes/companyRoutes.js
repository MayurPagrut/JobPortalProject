import express from "express";
import { getMyProfile, createOrUpdateProfile, getPublicProfile, getAllCompanies } from "../controllers/companyController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { recruiterOnly } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getAllCompanies);
router.get("/:companyName", getPublicProfile);

// Protected recruiter routes
router.get("/recruiter/me", authMiddleware, recruiterOnly, getMyProfile);
router.post("/recruiter/me", authMiddleware, recruiterOnly, createOrUpdateProfile);
router.put("/recruiter/me", authMiddleware, recruiterOnly, createOrUpdateProfile);

export default router;
