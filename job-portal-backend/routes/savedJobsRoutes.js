import express from "express";
import { saveJob, unsaveJob, getSavedJobs, checkSaved } from "../controllers/savedJobsController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { jobSeekerOnly } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", jobSeekerOnly, getSavedJobs);
router.post("/:jobId", jobSeekerOnly, saveJob);
router.delete("/:jobId", jobSeekerOnly, unsaveJob);
router.get("/check/:jobId", checkSaved);

export default router;
