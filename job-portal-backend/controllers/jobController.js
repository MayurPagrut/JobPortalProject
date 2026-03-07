import pool from "../db/index.js";

// Mark expired jobs as closed (run on startup and via cron)
export const markExpiredJobs = async () => {
  try {
    const result = await pool.query(
      `UPDATE jobs SET status = 'closed' WHERE expires_at < NOW() AND status = 'active' RETURNING id`
    );
    if (result.rows.length > 0) {
      console.log(`[JobController] Marked ${result.rows.length} expired jobs as closed`);
    }
  } catch (error) {
    console.error('Error marking expired jobs:', error);
  }
};

// Get all jobs with filtering and pagination
export const getAllJobs = async (req, res) => {
  try {
    const {
      search, location, type, status = 'active',
      experience_level, skills, sort = 'newest',
      posted_within, page = 1, limit = 12,
    } = req.query;

    let query = `
      SELECT j.*, u.name as recruiter_name, u.email as recruiter_email
      FROM jobs j
      LEFT JOIN users u ON j.recruiter_id = u.id
      WHERE j.status = $1 AND (j.expires_at IS NULL OR j.expires_at > NOW())
    `;
    const params = [status];
    let paramCount = 1;

    if (search) {
      paramCount++;
      query += ` AND (j.title ILIKE $${paramCount} OR j.company ILIKE $${paramCount} OR j.description ILIKE $${paramCount})`;
      params.push(`%${search}%`);
    }
    if (location) {
      paramCount++;
      query += ` AND j.location ILIKE $${paramCount}`;
      params.push(`%${location}%`);
    }
    if (type) {
      const types = type.split(',').map(t => t.trim()).filter(Boolean);
      if (types.length === 1) {
        paramCount++;
        query += ` AND j.type = $${paramCount}`;
        params.push(types[0]);
      } else if (types.length > 1) {
        paramCount++;
        query += ` AND j.type = ANY($${paramCount}::text[])`;
        params.push(types);
      }
    }
    if (experience_level) {
      paramCount++;
      query += ` AND j.experience_level = $${paramCount}`;
      params.push(experience_level);
    }
    if (skills) {
      const skillsArr = skills.split(',').map(s => s.trim()).filter(Boolean);
      if (skillsArr.length > 0) {
        paramCount++;
        query += ` AND j.skills_required && $${paramCount}::text[]`;
        params.push(skillsArr);
      }
    }
    if (posted_within) {
      const intervals = { '24h': '1 day', '7d': '7 days', '30d': '30 days' };
      if (intervals[posted_within]) {
        query += ` AND j.created_at >= NOW() - INTERVAL '${intervals[posted_within]}'`;
      }
    }

    const sortMap = {
      newest: 'j.created_at DESC', oldest: 'j.created_at ASC',
      most_applicants: 'j.applicants_count DESC',
    };
    query += ` ORDER BY ${sortMap[sort] || 'j.created_at DESC'}`;

    // Count query
    let countQuery = `SELECT COUNT(*) FROM jobs j WHERE j.status = $1 AND (j.expires_at IS NULL OR j.expires_at > NOW())`;
    const countParams = [status];
    let countParamCount = 1;

    if (search) {
      countParamCount++;
      countQuery += ` AND (j.title ILIKE $${countParamCount} OR j.company ILIKE $${countParamCount} OR j.description ILIKE $${countParamCount})`;
      countParams.push(`%${search}%`);
    }
    if (location) {
      countParamCount++;
      countQuery += ` AND j.location ILIKE $${countParamCount}`;
      countParams.push(`%${location}%`);
    }
    if (type) {
      const types = type.split(',').map(t => t.trim()).filter(Boolean);
      if (types.length === 1) {
        countParamCount++;
        countQuery += ` AND j.type = $${countParamCount}`;
        countParams.push(types[0]);
      } else if (types.length > 1) {
        countParamCount++;
        countQuery += ` AND j.type = ANY($${countParamCount}::text[])`;
        countParams.push(types);
      }
    }
    if (experience_level) {
      countParamCount++;
      countQuery += ` AND j.experience_level = $${countParamCount}`;
      countParams.push(experience_level);
    }
    if (skills) {
      const skillsArr = skills.split(',').map(s => s.trim()).filter(Boolean);
      if (skillsArr.length > 0) {
        countParamCount++;
        countQuery += ` AND j.skills_required && $${countParamCount}::text[]`;
        countParams.push(skillsArr);
      }
    }
    if (posted_within) {
      const intervals = { '24h': '1 day', '7d': '7 days', '30d': '30 days' };
      if (intervals[posted_within]) {
        countQuery += ` AND j.created_at >= NOW() - INTERVAL '${intervals[posted_within]}'`;
      }
    }

    const countResult = await pool.query(countQuery, countParams);
    const totalJobs = parseInt(countResult.rows[0].count);

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    paramCount++;
    query += ` LIMIT $${paramCount}`;
    params.push(limitNum);
    paramCount++;
    query += ` OFFSET $${paramCount}`;
    params.push((pageNum - 1) * limitNum);

    const result = await pool.query(query, params);

    res.json({
      jobs: result.rows,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalJobs / limitNum),
        totalJobs, limit: limitNum,
        hasNext: pageNum < Math.ceil(totalJobs / limitNum),
        hasPrev: pageNum > 1,
      }
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single job by ID
export const getJobById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      `SELECT j.*, u.name as recruiter_name, u.email as recruiter_email,
        u.phone as recruiter_phone, u.id as recruiter_user_id
       FROM jobs j LEFT JOIN users u ON j.recruiter_id = u.id WHERE j.id = $1`,
      [id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Job not found' });
    await pool.query('UPDATE jobs SET views_count = views_count + 1 WHERE id = $1', [id]);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching job:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create new job (recruiter only)
export const createJob = async (req, res) => {
  try {
    const {
      company, title, description, location, type, salary,
      requirements, responsibilities, benefits, experience_level,
      education_required, skills_required, status = 'active',
      expires_after, is_featured = false,
    } = req.body;

    if (!company || !title || !description || !location || !type) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ message: 'Only recruiters can post jobs' });
    }

    let expires_at = null;
    if (expires_after) {
      const daysMap = { '7': 7, '14': 14, '30': 30, '60': 60 };
      const days = daysMap[String(expires_after)];
      if (days) {
        const d = new Date();
        d.setDate(d.getDate() + days);
        expires_at = d.toISOString();
      }
    } else if (status !== 'draft') {
      const d = new Date();
      d.setDate(d.getDate() + 30);
      expires_at = d.toISOString();
    }

    const result = await pool.query(
      `INSERT INTO jobs (
        recruiter_id, company, title, description, location, type, salary,
        requirements, responsibilities, benefits, experience_level,
        education_required, skills_required, status, expires_at, is_featured
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING *`,
      [
        req.user.id, company, title, description, location, type, salary || null,
        requirements || [], responsibilities || [], benefits || [],
        experience_level || null, education_required || null, skills_required || [],
        status, expires_at, is_featured,
      ]
    );

    res.status(201).json({ message: 'Job created successfully', job: result.rows[0] });
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update job (recruiter only, own jobs)
export const updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    let {
      company, title, description, location, type, salary,
      requirements, responsibilities, benefits, experience_level,
      education_required, skills_required, status, expires_at, is_featured,
    } = req.body;

    // Normalize array fields — accept string or array
    const toArray = (val) => {
      if (!val) return undefined;
      if (Array.isArray(val)) return val;
      if (typeof val === 'string') return val.split(/[\n,]/).map(s => s.trim()).filter(Boolean);
      return undefined;
    };
    requirements = toArray(requirements);
    responsibilities = toArray(responsibilities);
    benefits = toArray(benefits);
    skills_required = toArray(skills_required);

    const jobCheck = await pool.query('SELECT * FROM jobs WHERE id = $1', [id]);
    if (jobCheck.rows.length === 0) return res.status(404).json({ message: 'Job not found' });
    if (jobCheck.rows[0].recruiter_id !== req.user.id) return res.status(403).json({ message: 'Not authorized to update this job' });

    const result = await pool.query(
      `UPDATE jobs SET
        company = COALESCE($1, company), title = COALESCE($2, title),
        description = COALESCE($3, description), location = COALESCE($4, location),
        type = COALESCE($5, type), salary = COALESCE($6, salary),
        requirements = COALESCE($7, requirements), responsibilities = COALESCE($8, responsibilities),
        benefits = COALESCE($9, benefits), experience_level = COALESCE($10, experience_level),
        education_required = COALESCE($11, education_required),
        skills_required = COALESCE($12, skills_required),
        status = COALESCE($13, status), expires_at = COALESCE($14, expires_at),
        is_featured = COALESCE($15, is_featured)
       WHERE id = $16 RETURNING *`,
      [company, title, description, location, type, salary,
       requirements, responsibilities, benefits, experience_level,
       education_required, skills_required, status, expires_at, is_featured, id]
    );

    res.json({ message: 'Job updated successfully', job: result.rows[0] });
  } catch (error) {
    console.error('Error updating job:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Close a job
export const closeJob = async (req, res) => {
  try {
    const { id } = req.params;
    const jobCheck = await pool.query('SELECT * FROM jobs WHERE id = $1', [id]);
    if (jobCheck.rows.length === 0) return res.status(404).json({ message: 'Job not found' });
    if (jobCheck.rows[0].recruiter_id !== req.user.id) return res.status(403).json({ message: 'Not authorized' });
    const result = await pool.query(`UPDATE jobs SET status = 'closed' WHERE id = $1 RETURNING *`, [id]);
    res.json({ message: 'Job closed successfully', job: result.rows[0] });
  } catch (error) {
    console.error('Error closing job:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete job (recruiter only, own jobs)
export const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;
    const jobCheck = await pool.query('SELECT * FROM jobs WHERE id = $1', [id]);
    if (jobCheck.rows.length === 0) return res.status(404).json({ message: 'Job not found' });
    if (jobCheck.rows[0].recruiter_id !== req.user.id) return res.status(403).json({ message: 'Not authorized to delete this job' });
    await pool.query('DELETE FROM jobs WHERE id = $1', [id]);
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Error deleting job:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get jobs posted by recruiter
export const getRecruiterJobs = async (req, res) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;

    let query = `
      SELECT j.*,
        COUNT(a.id) as total_applications,
        COUNT(CASE WHEN a.status = 'Shortlisted' THEN 1 END) as shortlisted_count,
        CASE WHEN j.expires_at IS NOT NULL AND j.expires_at < NOW() THEN true ELSE false END as is_expired
      FROM jobs j
      LEFT JOIN applications a ON j.id = a.job_id
      WHERE j.recruiter_id = $1
    `;
    const params = [req.user.id];

    if (status && status !== 'all') {
      params.push(status);
      query += ` AND j.status = $${params.length}`;
    }

    query += ` GROUP BY j.id ORDER BY j.created_at DESC`;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    query += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(parseInt(limit), offset);

    const result = await pool.query(query, params);

    let countQuery = 'SELECT COUNT(*) FROM jobs WHERE recruiter_id = $1';
    const countParams = [req.user.id];
    if (status && status !== 'all') {
      countParams.push(status);
      countQuery += ` AND status = $${countParams.length}`;
    }
    const countResult = await pool.query(countQuery, countParams);
    const totalJobs = parseInt(countResult.rows[0].count);

    res.json({
      jobs: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalJobs / parseInt(limit)),
        totalJobs, limit: parseInt(limit),
      }
    });
  } catch (error) {
    console.error('Error fetching recruiter jobs:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get recruiter dashboard stats
export const getRecruiterStats = async (req, res) => {
  try {
    const jobsResult = await pool.query(
      'SELECT COUNT(*) as total, status FROM jobs WHERE recruiter_id = $1 GROUP BY status',
      [req.user.id]
    );
    const appResult = await pool.query(
      `SELECT COUNT(*) as total FROM applications a JOIN jobs j ON a.job_id = j.id WHERE j.recruiter_id = $1`,
      [req.user.id]
    );
    const appStatusResult = await pool.query(
      `SELECT a.status, COUNT(*) as count FROM applications a JOIN jobs j ON a.job_id = j.id WHERE j.recruiter_id = $1 GROUP BY a.status`,
      [req.user.id]
    );
    const jobsThisMonthResult = await pool.query(
      `SELECT COUNT(*) as count FROM jobs WHERE recruiter_id = $1 AND created_at >= date_trunc('month', NOW())`,
      [req.user.id]
    );

    const byStatus = appStatusResult.rows.reduce((acc, r) => { acc[r.status] = parseInt(r.count); return acc; }, {});
    const totalApps = parseInt(appResult.rows[0].total) || 0;
    const activeJobsCount = parseInt(jobsResult.rows.find(r => r.status === 'active')?.total || 0);

    res.json({
      totalJobs: jobsResult.rows.reduce((sum, r) => sum + parseInt(r.total), 0),
      activeJobs: activeJobsCount,
      draftJobs: parseInt(jobsResult.rows.find(r => r.status === 'draft')?.total || 0),
      closedJobs: parseInt(jobsResult.rows.find(r => r.status === 'closed')?.total || 0),
      totalApplications: totalApps,
      shortlistedCount: byStatus['Shortlisted'] || 0,
      acceptedCount: byStatus['Accepted'] || byStatus['Hired'] || 0,
      avgApplicationsPerJob: activeJobsCount > 0 ? Math.round(totalApps / activeJobsCount) : 0,
      jobsThisMonth: parseInt(jobsThisMonthResult.rows[0].count) || 0,
      applicationsByStatus: byStatus,
    });
  } catch (error) {
    console.error('Error fetching recruiter stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get recent applications for recruiter dashboard
export const getRecruiterRecentApplications = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT a.id, a.status, a.created_at,
        j.title as job_title, u.name as applicant_name, u.email as applicant_email
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN users u ON a.applicant_id = u.id
       WHERE j.recruiter_id = $1
       ORDER BY a.created_at DESC LIMIT 5`,
      [req.user.id]
    );
    res.json({ applications: result.rows });
  } catch (error) {
    console.error('Error fetching recent applications:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get recommended jobs for jobseeker based on skills
export const getRecommendedJobs = async (req, res) => {
  try {
    const userResult = await pool.query('SELECT skills FROM users WHERE id = $1', [req.user.id]);
    const userSkills = userResult.rows[0]?.skills || [];

    if (userSkills.length === 0) {
      const fallback = await pool.query(
        `SELECT * FROM jobs WHERE status = 'active' AND (expires_at IS NULL OR expires_at > NOW()) ORDER BY created_at DESC LIMIT 6`
      );
      return res.json({ jobs: fallback.rows });
    }

    const result = await pool.query(
      `SELECT j.*
       FROM jobs j
       WHERE j.status = 'active'
         AND (j.expires_at IS NULL OR j.expires_at > NOW())
         AND j.skills_required && $1::text[]
       ORDER BY j.created_at DESC
       LIMIT 6`,
      [userSkills]
    );

    res.json({ jobs: result.rows });
  } catch (error) {
    console.error('Error fetching recommended jobs:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
