// Validation middleware for job creation
export const validateJobCreation = (req, res, next) => {
  const { company, title, description, location, type } = req.body;
  const errors = [];

  if (!company || company.trim() === '') {
    errors.push('Company name is required');
  }

  if (!title || title.trim() === '') {
    errors.push('Job title is required');
  }

  if (!description || description.trim() === '') {
    errors.push('Job description is required');
  } else if (description.length < 50) {
    errors.push('Job description must be at least 50 characters');
  }

  if (!location || location.trim() === '') {
    errors.push('Location is required');
  }

  const validTypes = ['Full-time', 'Part-time', 'Contract', 'Internship'];
  if (!type || !validTypes.includes(type)) {
    errors.push('Valid job type is required (Full-time, Part-time, Contract, or Internship)');
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  next();
};

// Validation middleware for application
export const validateApplication = (req, res, next) => {
  const { job_id, cover_letter } = req.body;
  const errors = [];

  if (!job_id) {
    errors.push('Job ID is required');
  }

  if (!cover_letter || cover_letter.trim() === '') {
    errors.push('Cover letter is required');
  } else if (cover_letter.length < 50) {
    errors.push('Cover letter must be at least 50 characters');
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  next();
};

// Validation middleware for user registration
export const validateRegistration = (req, res, next) => {
  const { name, email, password, role } = req.body;
  const errors = [];

  if (!name || name.trim() === '') {
    errors.push('Name is required');
  } else if (name.length < 2) {
    errors.push('Name must be at least 2 characters');
  }

  if (!email || email.trim() === '') {
    errors.push('Email is required');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('Valid email is required');
  }

  if (!password || password.trim() === '') {
    errors.push('Password is required');
  } else if (password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }

  const validRoles = ['jobseeker', 'recruiter'];
  if (!role || !validRoles.includes(role)) {
    errors.push('Valid role is required (jobseeker or recruiter)');
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  next();
};

// Validation middleware for login
export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || email.trim() === '') {
    errors.push('Email is required');
  }

  if (!password || password.trim() === '') {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  next();
};

// Validation middleware for profile update
export const validateProfileUpdate = (req, res, next) => {
  const { name, phone, email } = req.body;
  const errors = [];

  if (name !== undefined && (name.trim() === '' || name.length < 2)) {
    errors.push('Name must be at least 2 characters');
  }

  if (email !== undefined) {
    errors.push('Email cannot be changed');
  }

  if (phone !== undefined && phone.trim() !== '' && !/^\+?[\d\s-()]+$/.test(phone)) {
    errors.push('Valid phone number is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  next();
};

// Validation middleware for password change
export const validatePasswordChange = (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const errors = [];

  if (!currentPassword || currentPassword.trim() === '') {
    errors.push('Current password is required');
  }

  if (!newPassword || newPassword.trim() === '') {
    errors.push('New password is required');
  } else if (newPassword.length < 6) {
    errors.push('New password must be at least 6 characters');
  }

  if (currentPassword === newPassword) {
    errors.push('New password must be different from current password');
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Validation failed', errors });
  }

  next();
};
