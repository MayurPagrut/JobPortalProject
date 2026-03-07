import "./config/env.js";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from 'url';
import authRoutes from "./routes/authRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import testRoutes from "./routes/testRoutes.js";
import savedJobsRoutes from "./routes/savedJobsRoutes.js";
import messagingRoutes from "./routes/messagingRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import jobAlertRoutes from "./routes/jobAlertRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import { errorHandler, notFound } from "./middleware/errorMiddleware.js";
import { markExpiredJobs } from "./controllers/jobController.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (uploaded files)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/users", userRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/test", testRoutes);
app.use("/api/saved-jobs", savedJobsRoutes);
app.use("/api", messagingRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/job-alerts", jobAlertRoutes);
app.use("/api/companies", companyRoutes);

// Run expired jobs cleanup on startup
markExpiredJobs().catch(console.error);

// Health check
app.get("/", (req, res) => {
  res.json({ 
    message: "Job Portal API is running",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      jobs: "/api/jobs",
      applications: "/api/applications",
      users: "/api/users",
      upload: "/api/upload"
    }
  });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`
╔════════════════════════════════════════╗
║   Job Portal Backend Server Started   ║
╠════════════════════════════════════════╣
║  Port: ${port}                        ║
║  Environment: ${process.env.NODE_ENV || 'development'}          ║
║  Database: PostgreSQL                  ║
╚════════════════════════════════════════╝
  `);
  console.log(`Server running at http://localhost:${port}`);
});
