import express from "express";
import {
  getAllJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getRecruiterJobs,
  getRecruiterStats
} from "../controllers/jobController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { recruiterOnly } from "../middleware/roleMiddleware.js";

const router = express.Router();

// Protected routes - Recruiter only (MUST come before /:id to avoid param conflicts)
router.get("/recruiter/my-jobs", authMiddleware, recruiterOnly, getRecruiterJobs);
router.get("/recruiter/stats", authMiddleware, recruiterOnly, getRecruiterStats);
router.post("/", authMiddleware, recruiterOnly, createJob);
router.put("/:id", authMiddleware, recruiterOnly, updateJob);
router.delete("/:id", authMiddleware, recruiterOnly, deleteJob);

// Public routes
router.get("/", getAllJobs);
router.get("/:id", getJobById);

export default router;
