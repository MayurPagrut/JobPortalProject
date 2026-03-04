import express from "express";
import pool from "../db/index.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Test database connection
router.get("/db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW() as current_time, current_database() as database");
    res.json({
      status: "OK",
      message: "Database connected successfully",
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      status: "ERROR",
      message: "Database connection failed",
      error: error.message
    });
  }
});

// Initialize database schema
router.post("/db/init", async (req, res) => {
  try {
    const schemaPath = path.join(__dirname, "..", "db", "schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf-8");
    await pool.query(schema);
    res.json({
      status: "OK",
      message: "Database schema initialized successfully"
    });
  } catch (error) {
    res.status(500).json({
      status: "ERROR",
      message: "Failed to initialize database schema",
      error: error.message
    });
  }
});

// List all tables
router.get("/db/tables", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT table_name, 
             (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
      FROM information_schema.tables t
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);
    res.json({
      tables: result.rows
    });
  } catch (error) {
    res.status(500).json({
      status: "ERROR",
      error: error.message
    });
  }
});

export default router;
