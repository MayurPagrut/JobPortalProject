# Quick Start Guide - Job Portal Backend

## Prerequisites Checklist
- [ ] Node.js (v14+) installed
- [ ] PostgreSQL (v12+) installed
- [ ] npm or yarn installed
- [ ] Git installed

## Step-by-Step Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

Edit `.env` and update these essential variables:
```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=job_portal_db
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_super_secret_key_here
```

### 3. Database Setup

#### Create Database
```bash
# Using psql
psql -U postgres

# Inside psql
CREATE DATABASE job_portal_db;
\q
```

#### Initialize Schema
```bash
# Option 1: Using psql directly
psql -U postgres -d job_portal_db -f db/schema.sql

# Option 2: Using npm script
npm run db:init
```

### 4. Create Upload Directories
```bash
mkdir -p uploads/resumes uploads/profiles uploads/companies
```

Or use the setup script:
```bash
chmod +x setup.sh
./setup.sh
```

### 5. Start the Server

#### Development Mode (with auto-reload)
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

The server will start at `http://localhost:3000`

## Verify Installation

### Test Health Endpoint
```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### Test Registration
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "jobseeker"
  }'
```

## Common Issues & Solutions

### Issue: Database Connection Error
**Solution:** 
- Verify PostgreSQL is running: `sudo service postgresql status`
- Check database credentials in `.env`
- Ensure database exists: `psql -U postgres -l`

### Issue: Port Already in Use
**Solution:**
- Change PORT in `.env` file
- Or kill process using port 3000: `lsof -ti:3000 | xargs kill`

### Issue: Permission Denied on Upload
**Solution:**
```bash
chmod -R 755 uploads/
```

### Issue: JWT Token Invalid
**Solution:**
- Clear token and login again
- Verify JWT_SECRET is set in `.env`

## Testing the API

### Using Postman
1. Import `Job_Portal_API.postman_collection.json`
2. Set `baseUrl` variable to `http://localhost:3000/api`
3. After login, copy token to `token` variable

### Using cURL
See examples in `API_DOCUMENTATION.md`

## Next Steps

1. **For Recruiters:**
   - Register with role: "recruiter"
   - Post jobs via `/api/jobs`
   - View applications via `/api/applications/job/:jobId`

2. **For Job Seekers:**
   - Register with role: "jobseeker"
   - Browse jobs via `/api/jobs`
   - Apply for jobs via `/api/applications`

3. **Profile Setup:**
   - Update profile via `/api/users/profile/me`
   - Upload profile image via `/api/upload/profile-image`

## Development Tips

### Watch Database Changes
```bash
psql -U postgres -d job_portal_db
\dt  # List tables
SELECT * FROM users;
SELECT * FROM jobs;
SELECT * FROM applications;
```

### Check Logs
Server logs are printed to console. For production, consider using a logging service.

### Hot Reload
When running `npm run dev`, the server automatically restarts on file changes.

## Production Deployment

### Environment Variables
Ensure all production environment variables are set:
- Use strong `JWT_SECRET`
- Set `NODE_ENV=production`
- Configure production database

### Process Manager
Use PM2 for production:
```bash
npm install -g pm2
pm2 start server.js --name job-portal-api
pm2 save
pm2 startup
```

### Database Backup
Regular backups:
```bash
pg_dump -U postgres job_portal_db > backup.sql
```

## Getting Help

- Check `README.md` for detailed documentation
- Review `API_DOCUMENTATION.md` for endpoint details
- Check server logs for errors
- Verify database schema in `db/schema.sql`

## Success! 🎉

Your Job Portal backend is now running and ready to use!

Test the API at: `http://localhost:3000/api`
