import express from "express";
import {
  uploadResume,
  uploadProfileImage,
  uploadCompanyLogo,
  deleteFile
} from "../controllers/uploadController.js";
import { uploadSingle } from "../utils/fileUpload.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All upload routes require authentication
router.use(authMiddleware);

// Upload routes
router.post("/resume", uploadSingle('resume'), uploadResume);
router.post("/profile-image", uploadSingle('profile_image'), uploadProfileImage);
router.post("/company-logo", uploadSingle('company_logo'), uploadCompanyLogo);

// Delete file
router.delete("/file", deleteFile);

export default router;
