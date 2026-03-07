import express from "express";
import {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  closeJob,
  getRecruiterJobs,
  getRecruiterStats,
  getRecruiterRecentApplications,
  getRecommendedJobs,
} from "../controllers/jobController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { recruiterOnly, jobSeekerOnly } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Protected routes - Recruiter only (MUST come before /:id to avoid param conflicts)
router.get("/recruiter/my-jobs", authMiddleware, recruiterOnly, getRecruiterJobs);
router.get("/recruiter/stats", authMiddleware, recruiterOnly, getRecruiterStats);
router.get("/recruiter/recent-applications", authMiddleware, recruiterOnly, getRecruiterRecentApplications);
router.get("/recommended", authMiddleware, jobSeekerOnly, getRecommendedJobs);
router.post("/", authMiddleware, recruiterOnly, createJob);
router.put("/:id/close", authMiddleware, recruiterOnly, closeJob);
router.put("/:id", authMiddleware, recruiterOnly, updateJob);
router.delete("/:id", authMiddleware, recruiterOnly, deleteJob);

// Public routes
router.get("/", getAllJobs);
router.get("/:id", getJobById);

export default router;

