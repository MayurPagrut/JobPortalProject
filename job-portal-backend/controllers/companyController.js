import pool from "../db/index.js";

// Get recruiter's own company profile
export const getMyProfile = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM company_profiles WHERE recruiter_id = $1',
      [req.user.id]
    );
    res.json({ profile: result.rows[0] || null });
  } catch (error) {
    console.error('Error fetching company profile:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create or update company profile
export const createOrUpdateProfile = async (req, res) => {
  try {
    const {
      company_name, website, industry, company_size,
      description, logo_url, location, founded_year, linkedin_url
    } = req.body;

    if (!company_name) {
      return res.status(400).json({ message: 'Company name is required' });
    }

    const result = await pool.query(
      `INSERT INTO company_profiles 
        (recruiter_id, company_name, website, industry, company_size, description, logo_url, location, founded_year, linkedin_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (recruiter_id) DO UPDATE SET
        company_name = EXCLUDED.company_name,
        website = EXCLUDED.website,
        industry = EXCLUDED.industry,
        company_size = EXCLUDED.company_size,
        description = EXCLUDED.description,
        logo_url = COALESCE(EXCLUDED.logo_url, company_profiles.logo_url),
        location = EXCLUDED.location,
        founded_year = EXCLUDED.founded_year,
        linkedin_url = EXCLUDED.linkedin_url
       RETURNING *`,
      [req.user.id, company_name, website || null, industry || null, company_size || null,
       description || null, logo_url || null, location || null, founded_year || null, linkedin_url || null]
    );

    res.json({ profile: result.rows[0] });
  } catch (error) {
    console.error('Error saving company profile:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get public company profile by company name
export const getPublicProfile = async (req, res) => {
  try {
    const { companyName } = req.params;

    const profileResult = await pool.query(
      'SELECT * FROM company_profiles WHERE LOWER(company_name) = LOWER($1)',
      [companyName]
    );

    const jobsResult = await pool.query(
      `SELECT * FROM jobs WHERE LOWER(company) = LOWER($1) AND status = 'active' ORDER BY created_at DESC`,
      [companyName]
    );

    res.json({
      profile: profileResult.rows[0] || null,
      jobs: jobsResult.rows,
    });
  } catch (error) {
    console.error('Error fetching public company profile:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all companies
export const getAllCompanies = async (req, res) => {
  try {
    const { search } = req.query;

    let query = `
      SELECT cp.*,
        (SELECT COUNT(*) FROM jobs j WHERE LOWER(j.company) = LOWER(cp.company_name) AND j.status = 'active') as open_jobs_count
      FROM company_profiles cp
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      query += ` AND (cp.company_name ILIKE $${params.length} OR cp.industry ILIKE $${params.length})`;
    }

    query += ' ORDER BY cp.company_name ASC';

    const result = await pool.query(query, params);
    res.json({ companies: result.rows });
  } catch (error) {
    console.error('Error fetching companies:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
