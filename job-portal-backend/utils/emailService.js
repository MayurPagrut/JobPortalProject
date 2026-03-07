import nodemailer from "nodemailer";

// Create transporter
const createTransporter = () => {
  if (process.env.EMAIL_HOST) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: parseInt(process.env.EMAIL_PORT) === 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  // Use Ethereal test account as fallback
  return null;
};

// Generic send email function
export const sendEmail = async (to, subject, htmlBody) => {
  try {
    const transporter = createTransporter();
    if (!transporter) {
      console.log(`[Email] Would send to: ${to}, Subject: ${subject}`);
      return;
    }

    await transporter.sendMail({
      from: process.env.EMAIL_USER || '"JobPortal" <no-reply@jobportal.com>',
      to,
      subject,
      html: htmlBody,
    });
    console.log(`[Email] Sent to: ${to}`);
  } catch (error) {
    console.error('[Email] Failed to send:', error.message);
    // Do NOT throw — email failure should not break the main flow
  }
};

// Email Templates
const applicationReceivedTemplate = (recruiterName, applicantName, jobTitle) => `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 30px; border-radius: 8px 8px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 24px;">New Application Received</h1>
  </div>
  <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px;">
    <p>Hi ${recruiterName},</p>
    <p>You have received a new application from <strong>${applicantName}</strong> for the position of <strong>${jobTitle}</strong>.</p>
    <p>Log in to your dashboard to review the application.</p>
    <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/recruiter/dashboard" 
       style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 16px;">
      View Application
    </a>
    <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">JobPortal Team</p>
  </div>
</div>
`;

const statusChangedTemplate = (seekerName, newStatus, jobTitle, companyName) => `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 30px; border-radius: 8px 8px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 24px;">Application Status Update</h1>
  </div>
  <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px;">
    <p>Hi ${seekerName},</p>
    <p>Your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been updated to: <strong>${newStatus}</strong>.</p>
    <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/my-applications" 
       style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 16px;">
      View My Applications
    </a>
    <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">JobPortal Team</p>
  </div>
</div>
`;

const welcomeTemplate = (userName, role) => `
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 30px; border-radius: 8px 8px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 24px;">Welcome to JobPortal!</h1>
  </div>
  <div style="background: white; padding: 30px; border: 1px solid #e5e7eb; border-radius: 0 0 8px 8px;">
    <p>Hi ${userName},</p>
    <p>Welcome to JobPortal! Your account has been created as a <strong>${role}</strong>.</p>
    ${role === 'jobseeker' 
      ? '<p>Start browsing thousands of job opportunities and find your dream job today!</p>'
      : '<p>Start posting jobs and find the perfect candidates for your team!</p>'}
    <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}" 
       style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 16px;">
      Get Started
    </a>
    <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">JobPortal Team</p>
  </div>
</div>
`;

export const sendApplicationReceivedEmail = async (recruiterEmail, recruiterName, applicantName, jobTitle) => {
  await sendEmail(
    recruiterEmail,
    `New Application: ${jobTitle}`,
    applicationReceivedTemplate(recruiterName, applicantName, jobTitle)
  );
};

export const sendStatusChangedEmail = async (seekerEmail, seekerName, newStatus, jobTitle, companyName) => {
  await sendEmail(
    seekerEmail,
    `Application Update: ${jobTitle}`,
    statusChangedTemplate(seekerName, newStatus, jobTitle, companyName)
  );
};

export const sendWelcomeEmail = async (email, name, role) => {
  await sendEmail(
    email,
    'Welcome to JobPortal!',
    welcomeTemplate(name, role)
  );
};
