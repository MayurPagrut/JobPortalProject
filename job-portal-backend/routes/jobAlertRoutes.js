import express from "express";
import { getAlerts, createAlert, updateAlert, deleteAlert } from "../controllers/jobAlertController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { jobSeekerOnly } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware, jobSeekerOnly);

router.get("/", getAlerts);
router.post("/", createAlert);
router.put("/:id", updateAlert);
router.delete("/:id", deleteAlert);

export default router;
