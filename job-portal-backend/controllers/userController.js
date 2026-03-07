import pool from "../db/index.js";
import bcrypt from "bcryptjs";

// Get user profile
export const getProfile = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT 
        id, name, email, role, phone, location, bio, 
        skills, experience, education, profile_image, resume_url,
        created_at
      FROM users 
      WHERE id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update user profile
export const updateProfile = async (req, res) => {
  try {
    const {
      name, phone, location, bio, skills,
      experience, education, profile_image, resume_url,
    } = req.body;

    // Ensure skills is stored as array
    let skillsValue = skills;
    if (typeof skills === 'string') {
      skillsValue = skills.split(',').map(s => s.trim()).filter(Boolean);
    }

    const result = await pool.query(
      `UPDATE users SET
        name = COALESCE($1, name),
        phone = COALESCE($2, phone),
        location = COALESCE($3, location),
        bio = COALESCE($4, bio),
        skills = COALESCE($5::text[], skills),
        experience = COALESCE($6, experience),
        education = COALESCE($7, education),
        profile_image = COALESCE($8, profile_image),
        resume_url = COALESCE($9, resume_url)
      WHERE id = $10
      RETURNING 
        id, name, email, role, phone, location, bio, 
        skills, experience, education, profile_image, resume_url, created_at`,
      [
        name, phone, location, bio,
        skillsValue, experience, education, profile_image, resume_url,
        req.user.id,
      ]
    );

    res.json({ message: 'Profile updated successfully', user: result.rows[0] });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Change password
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new passwords are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    // Get current password hash
    const result = await pool.query(
      'SELECT password FROM users WHERE id = $1',
      [req.user.id]
    );

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, result.rows[0].password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await pool.query(
      'UPDATE users SET password = $1 WHERE id = $2',
      [hashedPassword, req.user.id]
    );

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Error changing password:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get user by ID (public profile view)
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT 
        id, name, email, role, location, bio, 
        skills, experience, education, profile_image, 
        created_at
      FROM users 
      WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Don't return email for privacy unless it's the user's own profile
    const user = result.rows[0];
    if (req.user && req.user.id === parseInt(id)) {
      res.json(user);
    } else {
      const { email, ...publicProfile } = user;
      res.json(publicProfile);
    }
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete account
export const deleteAccount = async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ message: 'Password is required to delete account' });
    }

    // Verify password
    const result = await pool.query(
      'SELECT password FROM users WHERE id = $1',
      [req.user.id]
    );

    const isMatch = await bcrypt.compare(password, result.rows[0].password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Incorrect password' });
    }

    // Delete user (CASCADE will delete related jobs and applications)
    await pool.query('DELETE FROM users WHERE id = $1', [req.user.id]);

    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    console.error('Error deleting account:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get dashboard data for job seeker
export const getJobSeekerDashboard = async (req, res) => {
  try {
    // Get application stats
    const appStats = await pool.query(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'Applied' THEN 1 ELSE 0 END) as applied,
        SUM(CASE WHEN status = 'Shortlisted' THEN 1 ELSE 0 END) as shortlisted,
        SUM(CASE WHEN status = 'Rejected' THEN 1 ELSE 0 END) as rejected,
        SUM(CASE WHEN status = 'Accepted' THEN 1 ELSE 0 END) as accepted
      FROM applications
      WHERE applicant_id = $1`,
      [req.user.id]
    );

    // Get recent applications
    const recentApps = await pool.query(
      `SELECT a.*, j.title, j.company, j.location
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       WHERE a.applicant_id = $1
       ORDER BY a.created_at DESC
       LIMIT 5`,
      [req.user.id]
    );

    // Get recommended jobs (based on user's skills if available)
    const userSkills = await pool.query(
      'SELECT skills FROM users WHERE id = $1',
      [req.user.id]
    );

    let recommendedJobs;
    if (userSkills.rows[0].skills && userSkills.rows[0].skills.length > 0) {
      recommendedJobs = await pool.query(
        `SELECT * FROM jobs 
         WHERE status = 'active' 
         AND skills_required && $1
         ORDER BY created_at DESC
         LIMIT 5`,
        [userSkills.rows[0].skills]
      );
    } else {
      recommendedJobs = await pool.query(
        `SELECT * FROM jobs 
         WHERE status = 'active'
         ORDER BY created_at DESC
         LIMIT 5`
      );
    }

    res.json({
      stats: appStats.rows[0],
      recentApplications: recentApps.rows,
      recommendedJobs: recommendedJobs.rows
    });
  } catch (error) {
    console.error('Error fetching job seeker dashboard:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
