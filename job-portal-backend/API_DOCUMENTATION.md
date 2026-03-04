# Job Portal API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
Most endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## Authentication Endpoints

### 1. Register User
**POST** `/auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "jobseeker" // or "recruiter"
}
```

**Response (201):**
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "jobseeker"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 2. Login
**POST** `/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "jobseeker"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 3. Get Current User
**GET** `/auth/me`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "jobseeker",
  "phone": "+1234567890",
  "location": "San Francisco, CA",
  "bio": "Experienced software developer",
  "skills": ["JavaScript", "React", "Node.js"],
  "experience": 5,
  "education": "BS Computer Science",
  "profile_image": "/uploads/profiles/image-123.jpg",
  "created_at": "2024-01-01T00:00:00.000Z"
}
```

---

## Job Endpoints

### 1. Get All Jobs (with filters)
**GET** `/jobs?search=developer&location=San Francisco&type=Full-time&page=1&limit=10`

**Query Parameters:**
- `search` (optional): Search in title, company, description
- `location` (optional): Filter by location
- `type` (optional): Full-time, Part-time, Contract, Internship
- `status` (optional): active, closed, draft (default: active)
- `page` (optional): Page number (default: 1)
- `limit` (optional): Results per page (default: 10)
- `sortBy` (optional): created_at, title, company, applicants_count
- `sortOrder` (optional): ASC, DESC (default: DESC)

**Response (200):**
```json
{
  "jobs": [
    {
      "id": 1,
      "recruiter_id": 2,
      "company": "Tech Corp",
      "title": "Senior Developer",
      "description": "We are looking for...",
      "location": "San Francisco, CA",
      "type": "Full-time",
      "salary": "$120k - $150k",
      "requirements": ["5+ years experience"],
      "responsibilities": ["Develop features"],
      "benefits": ["Health insurance"],
      "experience_level": "Senior",
      "education_required": "Bachelor's degree",
      "skills_required": ["JavaScript", "React"],
      "status": "active",
      "applicants_count": 15,
      "views_count": 100,
      "created_at": "2024-01-01T00:00:00.000Z",
      "recruiter_name": "Jane Smith",
      "recruiter_email": "jane@techcorp.com"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalJobs": 50,
    "limit": 10
  }
}
```

### 2. Get Job by ID
**GET** `/jobs/:id`

**Response (200):**
```json
{
  "id": 1,
  "recruiter_id": 2,
  "company": "Tech Corp",
  "title": "Senior Developer",
  "description": "We are looking for...",
  "location": "San Francisco, CA",
  "type": "Full-time",
  "salary": "$120k - $150k",
  "requirements": ["5+ years experience"],
  "responsibilities": ["Develop features"],
  "benefits": ["Health insurance"],
  "experience_level": "Senior",
  "education_required": "Bachelor's degree",
  "skills_required": ["JavaScript", "React"],
  "status": "active",
  "applicants_count": 15,
  "views_count": 101,
  "created_at": "2024-01-01T00:00:00.000Z",
  "recruiter_name": "Jane Smith",
  "recruiter_email": "jane@techcorp.com",
  "recruiter_phone": "+1234567890"
}
```

### 3. Create Job (Recruiter Only)
**POST** `/jobs`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "company": "Tech Corp",
  "title": "Senior Developer",
  "description": "We are looking for an experienced developer with strong skills in modern web technologies...",
  "location": "San Francisco, CA",
  "type": "Full-time",
  "salary": "$120k - $150k",
  "requirements": ["5+ years experience", "React", "Node.js"],
  "responsibilities": ["Develop new features", "Code reviews"],
  "benefits": ["Health insurance", "401k"],
  "experience_level": "Senior",
  "education_required": "Bachelor's degree in CS",
  "skills_required": ["JavaScript", "React", "Node.js"],
  "status": "active"
}
```

**Response (201):**
```json
{
  "message": "Job created successfully",
  "job": {
    "id": 1,
    "recruiter_id": 2,
    "company": "Tech Corp",
    "title": "Senior Developer",
    ...
  }
}
```

### 4. Update Job (Recruiter Only - Own Jobs)
**PUT** `/jobs/:id`

**Headers:** `Authorization: Bearer <token>`

**Request Body:** (All fields optional)
```json
{
  "title": "Lead Developer",
  "salary": "$130k - $160k",
  "status": "closed"
}
```

**Response (200):**
```json
{
  "message": "Job updated successfully",
  "job": {
    "id": 1,
    "title": "Lead Developer",
    ...
  }
}
```

### 5. Delete Job (Recruiter Only - Own Jobs)
**DELETE** `/jobs/:id`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "message": "Job deleted successfully"
}
```

### 6. Get Recruiter's Jobs
**GET** `/jobs/recruiter/my-jobs?status=active&page=1&limit=10`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "jobs": [...],
  "pagination": {...}
}
```

### 7. Get Recruiter Statistics
**GET** `/jobs/recruiter/stats`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "totalJobs": 10,
  "activeJobs": 8,
  "closedJobs": 2,
  "draftJobs": 0,
  "totalApplications": 150,
  "applicationsByStatus": {
    "Applied": 100,
    "Shortlisted": 30,
    "Rejected": 15,
    "Accepted": 5
  },
  "recentApplications": [...]
}
```

---

## Application Endpoints

### 1. Apply for Job (Job Seeker Only)
**POST** `/applications`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "job_id": 1,
  "cover_letter": "I am very interested in this position because I have extensive experience in...",
  "resume_url": "/uploads/resumes/resume-123456.pdf"
}
```

**Response (201):**
```json
{
  "message": "Application submitted successfully",
  "application": {
    "id": 1,
    "job_id": 1,
    "applicant_id": 2,
    "cover_letter": "I am very interested...",
    "resume_url": "/uploads/resumes/resume-123456.pdf",
    "status": "Applied",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### 2. Get My Applications (Job Seeker)
**GET** `/applications/my-applications?status=Applied&page=1&limit=10`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `status` (optional): Applied, Shortlisted, Rejected, Accepted
- `page`, `limit`: Pagination

**Response (200):**
```json
{
  "applications": [
    {
      "id": 1,
      "job_id": 1,
      "applicant_id": 2,
      "cover_letter": "I am very interested...",
      "resume_url": "/uploads/resumes/resume-123456.pdf",
      "status": "Applied",
      "job_title": "Senior Developer",
      "company": "Tech Corp",
      "location": "San Francisco, CA",
      "type": "Full-time",
      "salary": "$120k - $150k",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {...}
}
```

### 3. Get Application Statistics (Job Seeker)
**GET** `/applications/stats`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "total": 10,
  "byStatus": {
    "Applied": 5,
    "Shortlisted": 3,
    "Rejected": 1,
    "Accepted": 1
  },
  "recentApplications": [...]
}
```

### 4. Get Job Applications (Recruiter - Own Jobs)
**GET** `/applications/job/:jobId?status=Applied&page=1&limit=10`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "applications": [
    {
      "id": 1,
      "job_id": 1,
      "applicant_id": 2,
      "cover_letter": "I am very interested...",
      "resume_url": "/uploads/resumes/resume-123456.pdf",
      "status": "Applied",
      "applicant_name": "John Doe",
      "applicant_email": "john@example.com",
      "applicant_phone": "+1234567890",
      "bio": "Experienced developer",
      "skills": ["JavaScript", "React"],
      "experience": 5,
      "education": "BS Computer Science",
      "applicant_location": "San Francisco, CA",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {...}
}
```

### 5. Update Application Status (Recruiter)
**PUT** `/applications/:id/status`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "status": "Shortlisted",
  "notes": "Great candidate, schedule interview"
}
```

**Response (200):**
```json
{
  "message": "Application status updated successfully",
  "application": {
    "id": 1,
    "status": "Shortlisted",
    "notes": "Great candidate, schedule interview",
    ...
  }
}
```

### 6. Withdraw Application (Job Seeker - Own)
**DELETE** `/applications/:id`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "message": "Application withdrawn successfully"
}
```

---

## User/Profile Endpoints

### 1. Get Own Profile
**GET** `/users/profile/me`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "jobseeker",
  "phone": "+1234567890",
  "location": "San Francisco, CA",
  "bio": "Experienced software developer",
  "skills": ["JavaScript", "React", "Node.js"],
  "experience": 5,
  "education": "BS Computer Science",
  "profile_image": "/uploads/profiles/image-123.jpg",
  "created_at": "2024-01-01T00:00:00.000Z"
}
```

### 2. Update Profile
**PUT** `/users/profile/me`

**Headers:** `Authorization: Bearer <token>`

**Request Body:** (All fields optional)
```json
{
  "name": "John Doe",
  "phone": "+1234567890",
  "location": "San Francisco, CA",
  "bio": "Experienced full-stack developer",
  "skills": ["JavaScript", "React", "Node.js", "Python"],
  "experience": 6,
  "education": "BS Computer Science, Stanford",
  "profile_image": "/uploads/profiles/new-image.jpg"
}
```

**Response (200):**
```json
{
  "message": "Profile updated successfully",
  "user": {...}
}
```

### 3. Change Password
**PUT** `/users/profile/change-password`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "currentPassword": "oldpassword123",
  "newPassword": "newpassword456"
}
```

**Response (200):**
```json
{
  "message": "Password changed successfully"
}
```

### 4. Get User by ID (Public Profile)
**GET** `/users/:id`

**Response (200):**
```json
{
  "id": 1,
  "name": "John Doe",
  "role": "jobseeker",
  "location": "San Francisco, CA",
  "bio": "Experienced software developer",
  "skills": ["JavaScript", "React"],
  "experience": 5,
  "education": "BS Computer Science",
  "profile_image": "/uploads/profiles/image-123.jpg",
  "created_at": "2024-01-01T00:00:00.000Z"
}
```

### 5. Get Job Seeker Dashboard
**GET** `/users/dashboard/jobseeker`

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "stats": {
    "total": "10",
    "applied": "5",
    "shortlisted": "3",
    "rejected": "1",
    "accepted": "1"
  },
  "recentApplications": [...],
  "recommendedJobs": [...]
}
```

### 6. Delete Account
**DELETE** `/users/profile/me`

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "password": "yourpassword123"
}
```

**Response (200):**
```json
{
  "message": "Account deleted successfully"
}
```

---

## File Upload Endpoints

### 1. Upload Resume
**POST** `/upload/resume`

**Headers:** 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Form Data:**
- `resume`: File (PDF, DOC, DOCX - max 5MB)

**Response (200):**
```json
{
  "message": "Resume uploaded successfully",
  "fileUrl": "/uploads/resumes/resume-1234567890.pdf",
  "fileName": "my-resume.pdf",
  "fileSize": 245678
}
```

### 2. Upload Profile Image
**POST** `/upload/profile-image`

**Headers:** 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Form Data:**
- `profile_image`: File (JPEG, JPG, PNG, GIF - max 5MB)

**Response (200):**
```json
{
  "message": "Profile image uploaded successfully",
  "fileUrl": "/uploads/profiles/profile-1234567890.jpg",
  "fileName": "profile-pic.jpg"
}
```

---

## Error Responses

### Validation Error (400)
```json
{
  "message": "Validation failed",
  "errors": [
    "Email is required",
    "Password must be at least 6 characters"
  ]
}
```

### Unauthorized (401)
```json
{
  "message": "Invalid token. Please login again."
}
```

### Forbidden (403)
```json
{
  "message": "Access denied. This route is only accessible to recruiters."
}
```

### Not Found (404)
```json
{
  "message": "Job not found"
}
```

### Server Error (500)
```json
{
  "message": "Server error",
  "error": "Error details (in development mode only)"
}
```
