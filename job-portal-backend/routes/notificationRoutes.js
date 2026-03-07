import express from "express";
import {
  getNotifications,
  markRead,
  markAllRead,
  getUnreadCount,
} from "../controllers/notificationController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getNotifications);
router.get("/unread-count", getUnreadCount);
router.put("/read-all", markAllRead);
router.put("/:id/read", markRead);

export default router;
