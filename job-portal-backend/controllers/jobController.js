import pool from "../db/index.js";

// Get all jobs with filtering and pagination
export const getAllJobs = async (req, res) => {
  try {
    const {
      search,
      location,
      type,
      status = 'active',
      page = 1,
      limit = 10,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = req.query;

    let query = `
      SELECT 
        j.*,
        u.name as recruiter_name,
        u.email as recruiter_email
      FROM jobs j
      LEFT JOIN users u ON j.recruiter_id = u.id
      WHERE j.status = $1
    `;
    const params = [status];
    let paramCount = 1;

    // Add search filter
    if (search) {
      paramCount++;
      query += ` AND (
        j.title ILIKE $${paramCount} OR 
        j.company ILIKE $${paramCount} OR 
        j.description ILIKE $${paramCount}
      )`;
      params.push(`%${search}%`);
    }

    // Add location filter
    if (location) {
      paramCount++;
      query += ` AND j.location ILIKE $${paramCount}`;
      params.push(`%${location}%`);
    }

    // Add type filter
    if (type) {
      paramCount++;
      query += ` AND j.type = $${paramCount}`;
      params.push(type);
    }

    // Add sorting
    const validSortFields = ['created_at', 'title', 'company', 'applicants_count'];
    const validSortOrders = ['ASC', 'DESC'];
    const safeSortBy = validSortFields.includes(sortBy) ? sortBy : 'created_at';
    const safeSortOrder = validSortOrders.includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';
    query += ` ORDER BY j.${safeSortBy} ${safeSortOrder}`;

    // Add pagination
    const offset = (page - 1) * limit;
    paramCount++;
    query += ` LIMIT $${paramCount}`;
    params.push(limit);
    paramCount++;
    query += ` OFFSET $${paramCount}`;
    params.push(offset);

    const result = await pool.query(query, params);

    // Get total count for pagination
    let countQuery = `SELECT COUNT(*) FROM jobs WHERE status = $1`;
    const countParams = [status];
    let countParamCount = 1;

    if (search) {
      countParamCount++;
      countQuery += ` AND (title ILIKE $${countParamCount} OR company ILIKE $${countParamCount} OR description ILIKE $${countParamCount})`;
      countParams.push(`%${search}%`);
    }
    if (location) {
      countParamCount++;
      countQuery += ` AND location ILIKE $${countParamCount}`;
      countParams.push(`%${location}%`);
    }
    if (type) {
      countParamCount++;
      countQuery += ` AND type = $${countParamCount}`;
      countParams.push(type);
    }

    const countResult = await pool.query(countQuery, countParams);
    const totalJobs = parseInt(countResult.rows[0].count);

    res.json({
      jobs: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalJobs / limit),
        totalJobs,
        limit: parseInt(limit)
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
      `SELECT 
        j.*,
        u.name as recruiter_name,
        u.email as recruiter_email,
        u.phone as recruiter_phone
      FROM jobs j
      LEFT JOIN users u ON j.recruiter_id = u.id
      WHERE j.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Increment views count
    await pool.query(
      'UPDATE jobs SET views_count = views_count + 1 WHERE id = $1',
      [id]
    );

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
      company,
      title,
      description,
      location,
      type,
      salary,
      requirements,
      responsibilities,
      benefits,
      experience_level,
      education_required,
      skills_required,
      status = 'active'
    } = req.body;

    // Validate required fields
    if (!company || !title || !description || !location || !type) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Verify user is a recruiter
    if (req.user.role !== 'recruiter') {
      return res.status(403).json({ message: 'Only recruiters can post jobs' });
    }

    const result = await pool.query(
      `INSERT INTO jobs (
        recruiter_id, company, title, description, location, type, salary,
        requirements, responsibilities, benefits, experience_level,
        education_required, skills_required, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *`,
      [
        req.user.id,
        company,
        title,
        description,
        location,
        type,
        salary || null,
        requirements || [],
        responsibilities || [],
        benefits || [],
        experience_level || null,
        education_required || null,
        skills_required || [],
        status
      ]
    );

    res.status(201).json({
      message: 'Job created successfully',
      job: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update job (recruiter only, own jobs)
export const updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      company,
      title,
      description,
      location,
      type,
      salary,
      requirements,
      responsibilities,
      benefits,
      experience_level,
      education_required,
      skills_required,
      status
    } = req.body;

    // Verify job exists and belongs to user
    const jobCheck = await pool.query(
      'SELECT * FROM jobs WHERE id = $1',
      [id]
    );

    if (jobCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (jobCheck.rows[0].recruiter_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this job' });
    }

    const result = await pool.query(
      `UPDATE jobs SET
        company = COALESCE($1, company),
        title = COALESCE($2, title),
        description = COALESCE($3, description),
        location = COALESCE($4, location),
        type = COALESCE($5, type),
        salary = COALESCE($6, salary),
        requirements = COALESCE($7, requirements),
        responsibilities = COALESCE($8, responsibilities),
        benefits = COALESCE($9, benefits),
        experience_level = COALESCE($10, experience_level),
        education_required = COALESCE($11, education_required),
        skills_required = COALESCE($12, skills_required),
        status = COALESCE($13, status)
      WHERE id = $14
      RETURNING *`,
      [
        company,
        title,
        description,
        location,
        type,
        salary,
        requirements,
        responsibilities,
        benefits,
        experience_level,
        education_required,
        skills_required,
        status,
        id
      ]
    );

    res.json({
      message: 'Job updated successfully',
      job: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating job:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete job (recruiter only, own jobs)
export const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;

    // Verify job exists and belongs to user
    const jobCheck = await pool.query(
      'SELECT * FROM jobs WHERE id = $1',
      [id]
    );

    if (jobCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (jobCheck.rows[0].recruiter_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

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
    const { status, page = 1, limit = 10 } = req.query;

    let query = `
      SELECT j.*, COUNT(a.id) as total_applications
      FROM jobs j
      LEFT JOIN applications a ON j.id = a.job_id
      WHERE j.recruiter_id = $1
    `;
    const params = [req.user.id];

    if (status) {
      query += ` AND j.status = $2`;
      params.push(status);
    }

    query += ` GROUP BY j.id ORDER BY j.created_at DESC`;

    // Add pagination
    const offset = (page - 1) * limit;
    query += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM jobs WHERE recruiter_id = $1';
    const countParams = [req.user.id];
    if (status) {
      countQuery += ' AND status = $2';
      countParams.push(status);
    }

    const countResult = await pool.query(countQuery, countParams);
    const totalJobs = parseInt(countResult.rows[0].count);

    res.json({
      jobs: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalJobs / limit),
        totalJobs,
        limit: parseInt(limit)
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
    // Get total jobs count
    const jobsResult = await pool.query(
      'SELECT COUNT(*) as total, status FROM jobs WHERE recruiter_id = $1 GROUP BY status',
      [req.user.id]
    );

    // Get total applications
    const applicationsResult = await pool.query(
      `SELECT COUNT(*) as total
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       WHERE j.recruiter_id = $1`,
      [req.user.id]
    );

    // Get applications by status
    const appStatusResult = await pool.query(
      `SELECT a.status, COUNT(*) as count
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       WHERE j.recruiter_id = $1
       GROUP BY a.status`,
      [req.user.id]
    );

    // Get recent applications
    const recentAppsResult = await pool.query(
      `SELECT a.*, j.title as job_title, u.name as applicant_name
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN users u ON a.applicant_id = u.id
       WHERE j.recruiter_id = $1
       ORDER BY a.created_at DESC
       LIMIT 5`,
      [req.user.id]
    );

    const stats = {
      totalJobs: jobsResult.rows.reduce((sum, row) => sum + parseInt(row.total), 0),
      activeJobs: jobsResult.rows.find(r => r.status === 'active')?.total || 0,
      closedJobs: jobsResult.rows.find(r => r.status === 'closed')?.total || 0,
      draftJobs: jobsResult.rows.find(r => r.status === 'draft')?.total || 0,
      totalApplications: parseInt(applicationsResult.rows[0].total) || 0,
      applicationsByStatus: appStatusResult.rows.reduce((acc, row) => {
        acc[row.status] = parseInt(row.count);
        return acc;
      }, {}),
      recentApplications: recentAppsResult.rows
    };

    res.json(stats);
  } catch (error) {
    console.error('Error fetching recruiter stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
