import express from "express";
import {
  applyForJob,
  getMyApplications,
  getApplicationById,
  getJobApplications,
  updateApplicationStatus,
  withdrawApplication,
  getApplicationStats,
  bulkUpdateStatus,
  addNote,
} from "../controllers/applicationController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { jobSeekerOnly, recruiterOnly } from "../middleware/roleMiddleware.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Job seeker routes
router.post("/", jobSeekerOnly, applyForJob);
router.get("/my-applications", jobSeekerOnly, getMyApplications);
router.get("/stats/me", jobSeekerOnly, getApplicationStats);
router.get("/stats", jobSeekerOnly, getApplicationStats);
router.delete("/:id", jobSeekerOnly, withdrawApplication);

// Shared routes
router.get("/:id", getApplicationById);

// Recruiter routes
router.get("/job/:jobId", recruiterOnly, getJobApplications);
router.put("/bulk-status", recruiterOnly, bulkUpdateStatus);
router.put("/:id/status", recruiterOnly, updateApplicationStatus);
router.put("/:id/notes", recruiterOnly, addNote);

export default router;

