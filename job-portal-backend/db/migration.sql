-- ============================================================
-- Migration: Add new tables and columns for upgraded features
-- Run this against your existing job_portal_db database
-- ============================================================

-- 1. New columns on existing tables
ALTER TABLE users ADD COLUMN IF NOT EXISTS resume_url VARCHAR(500);
ALTER TABLE users ADD COLUMN IF NOT EXISTS desired_role VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS experience_years INTEGER;
ALTER TABLE users ADD COLUMN IF NOT EXISTS desired_salary VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS linkedin_url VARCHAR(500);
ALTER TABLE users ADD COLUMN IF NOT EXISTS portfolio_url VARCHAR(500);

ALTER TABLE jobs ADD COLUMN IF NOT EXISTS expires_at TIMESTAMP;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT FALSE;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS is_draft BOOLEAN DEFAULT FALSE;

-- 2. Widen the applications status constraint to include new pipeline stages
ALTER TABLE applications DROP CONSTRAINT IF EXISTS applications_status_check;
ALTER TABLE applications ADD CONSTRAINT applications_status_check
  CHECK (status IN ('Applied','Screening','Shortlisted','Interview','Offer','Hired','Accepted','Rejected'));

-- 3. Saved jobs
CREATE TABLE IF NOT EXISTS saved_jobs (
  id          SERIAL PRIMARY KEY,
  user_id     INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id      INT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  saved_at    TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, job_id)
);

-- 4. Conversations (for in-app messaging)
CREATE TABLE IF NOT EXISTS conversations (
  id            SERIAL PRIMARY KEY,
  job_id        INT REFERENCES jobs(id) ON DELETE SET NULL,
  recruiter_id  INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  jobseeker_id  INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at    TIMESTAMP DEFAULT NOW(),
  UNIQUE(job_id, recruiter_id, jobseeker_id)
);

-- 5. Messages
CREATE TABLE IF NOT EXISTS messages (
  id              SERIAL PRIMARY KEY,
  conversation_id INT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id       INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content         TEXT NOT NULL,
  is_read         BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMP DEFAULT NOW()
);

-- 6. Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id         SERIAL PRIMARY KEY,
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type       VARCHAR(50),
  title      VARCHAR(255),
  message    TEXT,
  data       JSONB,
  is_read    BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 7. Job alerts
CREATE TABLE IF NOT EXISTS job_alerts (
  id         SERIAL PRIMARY KEY,
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  keywords   VARCHAR(255) NOT NULL,
  location   VARCHAR(255),
  job_type   VARCHAR(100),
  frequency  VARCHAR(20) DEFAULT 'daily',
  created_at TIMESTAMP DEFAULT NOW()
);

-- 8. Company profiles
CREATE TABLE IF NOT EXISTS company_profiles (
  id            SERIAL PRIMARY KEY,
  recruiter_id  INT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  company_name  VARCHAR(255) NOT NULL,
  tagline       VARCHAR(500),
  description   TEXT,
  website       VARCHAR(500),
  location      VARCHAR(255),
  company_size  VARCHAR(50),
  industry      VARCHAR(255),
  logo_url      VARCHAR(500),
  benefits      TEXT[],
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);

-- Indexes for new tables
CREATE INDEX IF NOT EXISTS idx_saved_jobs_user ON saved_jobs(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_conv   ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_job_alerts_user ON job_alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_conversations_recruiter ON conversations(recruiter_id);
CREATE INDEX IF NOT EXISTS idx_conversations_jobseeker ON conversations(jobseeker_id);
