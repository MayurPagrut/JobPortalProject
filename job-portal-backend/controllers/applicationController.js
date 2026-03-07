import pool from "../db/index.js";
import { notifyApplicationReceived, notifyStatusChanged } from "../utils/notificationService.js";
import { sendApplicationReceivedEmail, sendStatusChangedEmail } from "../utils/emailService.js";

// Apply for a job
export const applyForJob = async (req, res) => {
  try {
    const { job_id, cover_letter, resume_url } = req.body;

    // Validate required fields
    if (!job_id || !cover_letter) {
      return res.status(400).json({ message: 'Job ID and cover letter are required' });
    }

    // Verify user is a job seeker
    if (req.user.role !== 'jobseeker') {
      return res.status(403).json({ message: 'Only job seekers can apply for jobs' });
    }

    // Check if job exists and is active
    const jobResult = await pool.query(
      'SELECT * FROM jobs WHERE id = $1',
      [job_id]
    );

    if (jobResult.rows.length === 0) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (jobResult.rows[0].status !== 'active') {
      return res.status(400).json({ message: 'This job is no longer accepting applications' });
    }

    // Check if user already applied
    const existingApplication = await pool.query(
      'SELECT * FROM applications WHERE job_id = $1 AND applicant_id = $2',
      [job_id, req.user.id]
    );

    if (existingApplication.rows.length > 0) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    // Get user details
    const userResult = await pool.query(
      'SELECT name, email, phone FROM users WHERE id = $1',
      [req.user.id]
    );

    const user = userResult.rows[0];

    // Create application
    const result = await pool.query(
      `INSERT INTO applications (
        job_id, applicant_id, cover_letter, resume_url,
        applicant_name, applicant_email, applicant_phone
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [
        job_id,
        req.user.id,
        cover_letter,
        resume_url || null,
        user.name,
        user.email,
        user.phone || null
      ]
    );

    res.status(201).json({
      message: 'Application submitted successfully',
      application: result.rows[0]
    });

    // Notify recruiter (non-blocking)
    try {
      const recruiterResult = await pool.query(
        'SELECT u.id, u.name, u.email FROM jobs j JOIN users u ON j.recruiter_id = u.id WHERE j.id = $1',
        [job_id]
      );
      if (recruiterResult.rows.length > 0) {
        const recruiter = recruiterResult.rows[0];
        notifyApplicationReceived(recruiter.id, user.name, jobResult.rows[0].title, job_id, result.rows[0].id);
        sendApplicationReceivedEmail(recruiter.email, recruiter.name, user.name, jobResult.rows[0].title);
      }
    } catch (e) {
      console.error('Notification error:', e.message);
    }
  } catch (error) {
    console.error('Error applying for job:', error);
    if (error.code === '23505') { // Unique constraint violation
      return res.status(400).json({ message: 'You have already applied for this job' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get user's applications (job seeker)
export const getMyApplications = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    let query = `
      SELECT 
        a.*,
        j.title as job_title,
        j.company,
        j.location,
        j.type,
        j.salary
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      WHERE a.applicant_id = $1
    `;
    const params = [req.user.id];

    if (status) {
      query += ` AND a.status = $2`;
      params.push(status);
    }

    query += ` ORDER BY a.created_at DESC`;

    // Add pagination
    const offset = (page - 1) * limit;
    query += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM applications WHERE applicant_id = $1';
    const countParams = [req.user.id];
    if (status) {
      countQuery += ' AND status = $2';
      countParams.push(status);
    }

    const countResult = await pool.query(countQuery, countParams);
    const totalApplications = parseInt(countResult.rows[0].count);

    res.json({
      applications: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalApplications / limit),
        totalApplications,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single application by ID
export const getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT 
        a.*,
        j.title as job_title,
        j.company,
        j.location,
        j.type,
        j.salary,
        j.description as job_description,
        u.name as applicant_name,
        u.email as applicant_email,
        u.phone as applicant_phone,
        u.bio,
        u.skills,
        u.experience,
        u.education
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      JOIN users u ON a.applicant_id = u.id
      WHERE a.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const application = result.rows[0];

    // Check authorization
    const isApplicant = req.user.id === application.applicant_id;
    const isRecruiter = await pool.query(
      'SELECT * FROM jobs WHERE id = $1 AND recruiter_id = $2',
      [application.job_id, req.user.id]
    );

    if (!isApplicant && isRecruiter.rows.length === 0) {
      return res.status(403).json({ message: 'Not authorized to view this application' });
    }

    res.json(application);
  } catch (error) {
    console.error('Error fetching application:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get applications for a specific job (recruiter only)
export const getJobApplications = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { status, page = 1, limit = 10 } = req.query;

    // Verify job belongs to recruiter
    const jobCheck = await pool.query(
      'SELECT * FROM jobs WHERE id = $1 AND recruiter_id = $2',
      [jobId, req.user.id]
    );

    if (jobCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Job not found or not authorized' });
    }

    let query = `
      SELECT 
        a.*,
        u.name as applicant_name,
        u.email as applicant_email,
        u.phone as applicant_phone,
        u.bio,
        u.skills,
        u.experience,
        u.education,
        u.location as applicant_location
      FROM applications a
      JOIN users u ON a.applicant_id = u.id
      WHERE a.job_id = $1
    `;
    const params = [jobId];

    if (status) {
      query += ` AND a.status = $2`;
      params.push(status);
    }

    query += ` ORDER BY a.created_at DESC`;

    // Add pagination
    const offset = (page - 1) * limit;
    query += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM applications WHERE job_id = $1';
    const countParams = [jobId];
    if (status) {
      countQuery += ' AND status = $2';
      countParams.push(status);
    }

    const countResult = await pool.query(countQuery, countParams);
    const totalApplications = parseInt(countResult.rows[0].count);

    res.json({
      applications: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalApplications / limit),
        totalApplications,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching job applications:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update application status (recruiter only)
export const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    // Validate status — extended for kanban pipeline
    const validStatuses = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected', 'Shortlisted', 'Accepted'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    // Get application and verify recruiter owns the job
    const appCheck = await pool.query(
      `SELECT a.*, j.recruiter_id
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       WHERE a.id = $1`,
      [id]
    );

    if (appCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Application not found' });
    }

    if (appCheck.rows[0].recruiter_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this application' });
    }

    const result = await pool.query(
      `UPDATE applications 
       SET status = $1, notes = COALESCE($2, notes)
       WHERE id = $3
       RETURNING *`,
      [status, notes, id]
    );

    res.json({
      message: 'Application status updated successfully',
      application: result.rows[0]
    });

    // Notify applicant (non-blocking)
    try {
      const applicantResult = await pool.query(
        'SELECT u.id, u.name, u.email, j.title, j.company FROM applications a JOIN users u ON a.applicant_id = u.id JOIN jobs j ON a.job_id = j.id WHERE a.id = $1',
        [id]
      );
      if (applicantResult.rows.length > 0) {
        const { id: applicantId, name, email, title, company } = applicantResult.rows[0];
        notifyStatusChanged(applicantId, status, title, appCheck.rows[0].job_id);
        sendStatusChangedEmail(email, name, status, title, company);
      }
    } catch (e) {
      console.error('Notification error:', e.message);
    }
  } catch (error) {
    console.error('Error updating application:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Withdraw application (job seeker only)
export const withdrawApplication = async (req, res) => {
  try {
    const { id } = req.params;

    // Verify application belongs to user
    const appCheck = await pool.query(
      'SELECT * FROM applications WHERE id = $1 AND applicant_id = $2',
      [id, req.user.id]
    );

    if (appCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check if application can be withdrawn (not yet accepted/rejected)
    if (appCheck.rows[0].status === 'Accepted' || appCheck.rows[0].status === 'Rejected') {
      return res.status(400).json({ 
        message: `Cannot withdraw application with status: ${appCheck.rows[0].status}` 
      });
    }

    await pool.query('DELETE FROM applications WHERE id = $1', [id]);

    res.json({ message: 'Application withdrawn successfully' });
  } catch (error) {
    console.error('Error withdrawing application:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Bulk update application status (recruiter only)
export const bulkUpdateStatus = async (req, res) => {
  try {
    const { applicationIds, status } = req.body;
    const validStatuses = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected', 'Shortlisted', 'Accepted'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    if (!Array.isArray(applicationIds) || applicationIds.length === 0) {
      return res.status(400).json({ message: 'applicationIds must be a non-empty array' });
    }

    // Verify recruiter owns the jobs
    const appCheck = await pool.query(
      `SELECT DISTINCT j.recruiter_id FROM applications a JOIN jobs j ON a.job_id = j.id WHERE a.id = ANY($1::int[])`,
      [applicationIds]
    );
    const unauthorized = appCheck.rows.some(r => r.recruiter_id !== req.user.id);
    if (unauthorized) return res.status(403).json({ message: 'Not authorized to update some of these applications' });

    await pool.query(
      `UPDATE applications SET status = $1 WHERE id = ANY($2::int[])`,
      [status, applicationIds]
    );

    res.json({ success: true, updated: applicationIds.length });
  } catch (error) {
    console.error('Error bulk updating status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add/update notes on an application (recruiter only)
export const addNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;

    const appCheck = await pool.query(
      `SELECT a.*, j.recruiter_id FROM applications a JOIN jobs j ON a.job_id = j.id WHERE a.id = $1`,
      [id]
    );
    if (appCheck.rows.length === 0) return res.status(404).json({ message: 'Application not found' });
    if (appCheck.rows[0].recruiter_id !== req.user.id) return res.status(403).json({ message: 'Not authorized' });

    const result = await pool.query(
      `UPDATE applications SET notes = $1 WHERE id = $2 RETURNING *`,
      [notes, id]
    );

    res.json({ application: result.rows[0] });
  } catch (error) {
    console.error('Error adding note:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get application statistics (job seeker)
export const getApplicationStats = async (req, res) => {
  try {
    // Get applications by status
    const statusResult = await pool.query(
      `SELECT status, COUNT(*) as count
       FROM applications
       WHERE applicant_id = $1
       GROUP BY status`,
      [req.user.id]
    );

    // Get total applications
    const totalResult = await pool.query(
      'SELECT COUNT(*) as total FROM applications WHERE applicant_id = $1',
      [req.user.id]
    );

    // Get recent applications
    const recentResult = await pool.query(
      `SELECT a.*, j.title as job_title, j.company
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       WHERE a.applicant_id = $1
       ORDER BY a.created_at DESC
       LIMIT 5`,
      [req.user.id]
    );

    // This week + this month counts
    const thisWeekResult = await pool.query(
      `SELECT COUNT(*) as count FROM applications WHERE applicant_id = $1 AND created_at >= NOW() - INTERVAL '7 days'`,
      [req.user.id]
    );
    const thisMonthResult = await pool.query(
      `SELECT COUNT(*) as count FROM applications WHERE applicant_id = $1 AND created_at >= date_trunc('month', NOW())`,
      [req.user.id]
    );

    const byStatus = statusResult.rows.reduce((acc, row) => {
      acc[row.status] = parseInt(row.count);
      return acc;
    }, { Applied: 0, Shortlisted: 0, Rejected: 0, Accepted: 0, Screening: 0, Interview: 0, Offer: 0, Hired: 0 });

    const stats = {
      total: parseInt(totalResult.rows[0].total) || 0,
      applied: byStatus.Applied || 0,
      shortlisted: byStatus.Shortlisted || 0,
      rejected: byStatus.Rejected || 0,
      accepted: byStatus.Accepted || 0,
      interviewCount: byStatus.Interview || 0,
      byStatus,
      thisWeek: parseInt(thisWeekResult.rows[0].count) || 0,
      thisMonth: parseInt(thisMonthResult.rows[0].count) || 0,
      profileViews: 0,
      recentApplications: recentResult.rows
    };

    res.json(stats);
  } catch (error) {
    console.error('Error fetching application stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
