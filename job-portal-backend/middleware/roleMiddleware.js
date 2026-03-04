// Middleware to check if user is a recruiter
export const recruiterOnly = (req, res, next) => {
  if (req.user && req.user.role === 'recruiter') {
    next();
  } else {
    res.status(403).json({ 
      message: 'Access denied. This route is only accessible to recruiters.' 
    });
  }
};

// Middleware to check if user is a job seeker
export const jobSeekerOnly = (req, res, next) => {
  if (req.user && req.user.role === 'jobseeker') {
    next();
  } else {
    res.status(403).json({ 
      message: 'Access denied. This route is only accessible to job seekers.' 
    });
  }
};

// Middleware to allow both roles
export const authenticatedOnly = (req, res, next) => {
  if (req.user) {
    next();
  } else {
    res.status(401).json({ 
      message: 'Authentication required.' 
    });
  }
};
