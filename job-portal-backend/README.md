# Job Portal Backend API

A complete RESTful API backend for a job portal application built with Node.js, Express, and PostgreSQL.

## Features

- **Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (Job Seeker & Recruiter)
  - Secure password hashing with bcrypt

- **Job Management**
  - Create, read, update, delete jobs (Recruiters)
  - Search and filter jobs
  - Pagination support
  - Job statistics and analytics

- **Application Management**
  - Apply for jobs (Job Seekers)
  - Track application status
  - Application statistics
  - Manage applicants (Recruiters)

- **User Profiles**
  - User profile management
  - Skills and experience tracking
  - Password management
  - Profile images

- **File Uploads**
  - Resume uploads
  - Profile image uploads
  - Company logo uploads

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **File Upload**: Multer

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd job-portal-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and configure your database and other settings.

4. **Create the database**
   ```bash
   createdb job_portal_db
   ```

5. **Initialize database schema**
   ```bash
   psql -U postgres -d job_portal_db -f db/schema.sql
   ```
   Or use the npm script:
   ```bash
   npm run db:init
   ```

6. **Start the server**
   ```bash
   # Development mode with nodemon
   npm run dev

   # Production mode
   npm start
   ```

The server will start on `http://localhost:3000` (or the PORT specified in .env)

## API Endpoints

### Authentication

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| GET | `/api/auth/me` | Get current user | Private |
| POST | `/api/auth/logout` | Logout user | Private |

### Jobs

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/jobs` | Get all jobs (with filters) | Public |
| GET | `/api/jobs/:id` | Get job by ID | Public |
| POST | `/api/jobs` | Create new job | Recruiter |
| PUT | `/api/jobs/:id` | Update job | Recruiter (Own) |
| DELETE | `/api/jobs/:id` | Delete job | Recruiter (Own) |
| GET | `/api/jobs/recruiter/my-jobs` | Get recruiter's jobs | Recruiter |
| GET | `/api/jobs/recruiter/stats` | Get recruiter statistics | Recruiter |

### Applications

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/applications` | Apply for a job | Job Seeker |
| GET | `/api/applications/my-applications` | Get user's applications | Job Seeker |
| GET | `/api/applications/stats` | Get application statistics | Job Seeker |
| GET | `/api/applications/:id` | Get application by ID | Owner/Recruiter |
| GET | `/api/applications/job/:jobId` | Get job applications | Recruiter (Own Job) |
| PUT | `/api/applications/:id/status` | Update application status | Recruiter |
| DELETE | `/api/applications/:id` | Withdraw application | Job Seeker (Own) |

### Users

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/users/profile/me` | Get own profile | Private |
| PUT | `/api/users/profile/me` | Update profile | Private |
| PUT | `/api/users/profile/change-password` | Change password | Private |
| DELETE | `/api/users/profile/me` | Delete account | Private |
| GET | `/api/users/:id` | Get user by ID | Public |
| GET | `/api/users/dashboard/jobseeker` | Get job seeker dashboard | Job Seeker |

### File Uploads

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/upload/resume` | Upload resume | Private |
| POST | `/api/upload/profile-image` | Upload profile image | Private |
| POST | `/api/upload/company-logo` | Upload company logo | Private |
| DELETE | `/api/upload/file` | Delete file | Private |

## Request Examples

### Register User
```json
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "jobseeker"
}
```

### Login
```json
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Create Job (Recruiter)
```json
POST /api/jobs
Authorization: Bearer <token>
Content-Type: application/json

{
  "company": "Tech Corp",
  "title": "Senior Developer",
  "description": "We are looking for an experienced developer...",
  "location": "San Francisco, CA",
  "type": "Full-time",
  "salary": "$120k - $150k",
  "requirements": ["5+ years experience", "React", "Node.js"],
  "skills_required": ["JavaScript", "React", "Node.js"]
}
```

### Apply for Job (Job Seeker)
```json
POST /api/applications
Authorization: Bearer <token>
Content-Type: application/json

{
  "job_id": 1,
  "cover_letter": "I am very interested in this position because...",
  "resume_url": "/uploads/resumes/resume-123456.pdf"
}
```

### Search Jobs with Filters
```
GET /api/jobs?search=developer&location=San Francisco&type=Full-time&page=1&limit=10
```

## Database Schema

### Users Table
- id (Primary Key)
- name
- email (Unique)
- password (Hashed)
- role (jobseeker/recruiter)
- phone
- location
- bio
- skills (Array)
- experience
- education
- profile_image
- created_at
- updated_at

### Jobs Table
- id (Primary Key)
- recruiter_id (Foreign Key -> Users)
- company
- title
- description
- location
- type
- salary
- requirements (Array)
- responsibilities (Array)
- benefits (Array)
- experience_level
- education_required
- skills_required (Array)
- status (active/closed/draft)
- applicants_count
- views_count
- created_at
- updated_at

### Applications Table
- id (Primary Key)
- job_id (Foreign Key -> Jobs)
- applicant_id (Foreign Key -> Users)
- resume_url
- cover_letter
- status (Applied/Shortlisted/Rejected/Accepted)
- applicant_name
- applicant_email
- applicant_phone
- notes
- created_at
- updated_at

## Error Handling

The API uses standard HTTP status codes:

- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error

Error responses follow this format:
```json
{
  "message": "Error description",
  "errors": ["Specific error 1", "Specific error 2"]
}
```

## Security Features

- Password hashing with bcrypt
- JWT authentication
- Role-based authorization
- SQL injection prevention (parameterized queries)
- Input validation
- CORS configuration
- Environment variable protection

## Project Structure

```
job-portal-backend/
├── config/
│   └── env.js                 # Environment configuration
├── controllers/
│   ├── authController.js      # Authentication logic
│   ├── jobController.js       # Job management
│   ├── applicationController.js # Application management
│   ├── userController.js      # User profile management
│   └── uploadController.js    # File upload handling
├── db/
│   ├── index.js              # Database connection
│   └── schema.sql            # Database schema
├── middleware/
│   ├── authMiddleware.js     # JWT verification
│   ├── roleMiddleware.js     # Role-based access
│   ├── errorMiddleware.js    # Error handling
│   └── validationMiddleware.js # Input validation
├── routes/
│   ├── authRoutes.js         # Auth endpoints
│   ├── jobRoutes.js          # Job endpoints
│   ├── applicationRoutes.js  # Application endpoints
│   ├── userRoutes.js         # User endpoints
│   └── uploadRoutes.js       # Upload endpoints
├── utils/
│   ├── generateToken.js      # JWT token generation
│   └── fileUpload.js         # File upload configuration
├── uploads/                   # Uploaded files directory
│   ├── resumes/
│   ├── profiles/
│   └── companies/
├── .env                      # Environment variables (not in repo)
├── .env.example              # Example environment file
├── .gitignore
├── package.json
├── server.js                 # Entry point
└── README.md
```

## Development

### Running in Development Mode
```bash
npm run dev
```

### Database Migrations
To reset and reinitialize the database:
```bash
npm run db:init
```

### Testing API Endpoints
You can use tools like:
- Postman
- Thunder Client (VS Code extension)
- cURL
- Insomnia

## Production Deployment

1. Set `NODE_ENV=production` in environment variables
2. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start server.js --name job-portal-api
   ```
3. Set up a reverse proxy (nginx)
4. Enable SSL/TLS
5. Set up database backups
6. Configure logging and monitoring

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

ISC

## Support

For issues and questions, please create an issue in the repository.
