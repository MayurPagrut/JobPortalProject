import pool from "../db/index.js";

// Get all job alerts for user
export const getAlerts = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM job_alerts WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json({ alerts: result.rows });
  } catch (error) {
    console.error('Error fetching alerts:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create a new job alert
export const createAlert = async (req, res) => {
  try {
    const { keywords, location, job_type, frequency = 'daily' } = req.body;

    const result = await pool.query(
      `INSERT INTO job_alerts (user_id, keywords, location, job_type, frequency)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [req.user.id, keywords || null, location || null, job_type || null, frequency]
    );

    res.status(201).json({ alert: result.rows[0] });
  } catch (error) {
    console.error('Error creating alert:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update a job alert
export const updateAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const { keywords, location, job_type, frequency, is_active } = req.body;

    const result = await pool.query(
      `UPDATE job_alerts SET
        keywords = COALESCE($1, keywords),
        location = COALESCE($2, location),
        job_type = COALESCE($3, job_type),
        frequency = COALESCE($4, frequency),
        is_active = COALESCE($5, is_active)
       WHERE id = $6 AND user_id = $7
       RETURNING *`,
      [keywords, location, job_type, frequency, is_active, id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    res.json({ alert: result.rows[0] });
  } catch (error) {
    console.error('Error updating alert:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete a job alert
export const deleteAlert = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      'DELETE FROM job_alerts WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting alert:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
