import pool from "../db/index.js";

// Save a job
export const saveJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;

    // Check job exists
    const jobCheck = await pool.query('SELECT id FROM jobs WHERE id = $1', [jobId]);
    if (jobCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Job not found' });
    }

    await pool.query(
      'INSERT INTO saved_jobs (user_id, job_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [userId, jobId]
    );

    res.json({ success: true, saved: true });
  } catch (error) {
    console.error('Error saving job:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Unsave a job
export const unsaveJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;

    await pool.query(
      'DELETE FROM saved_jobs WHERE user_id = $1 AND job_id = $2',
      [userId, jobId]
    );

    res.json({ success: true, saved: false });
  } catch (error) {
    console.error('Error unsaving job:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all saved jobs for the user
export const getSavedJobs = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT j.*, s.saved_at
       FROM saved_jobs s
       JOIN jobs j ON s.job_id = j.id
       WHERE s.user_id = $1
       ORDER BY s.saved_at DESC`,
      [userId]
    );

    res.json({ savedJobs: result.rows });
  } catch (error) {
    console.error('Error fetching saved jobs:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Check if a job is saved
export const checkSaved = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      'SELECT id FROM saved_jobs WHERE user_id = $1 AND job_id = $2',
      [userId, jobId]
    );

    res.json({ isSaved: result.rows.length > 0 });
  } catch (error) {
    console.error('Error checking saved job:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
