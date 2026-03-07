import pool from "../db/index.js";

// Create a notification
export const createNotification = async (userId, type, title, message, data = {}) => {
  try {
    const result = await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, data)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [userId, type, title, message, JSON.stringify(data)]
    );
    return result.rows[0];
  } catch (error) {
    console.error('Error creating notification:', error);
    return null;
  }
};

export const notifyApplicationReceived = async (recruiterId, applicantName, jobTitle, jobId, applicationId) => {
  return createNotification(
    recruiterId,
    'application_received',
    'New Application Received',
    `${applicantName} applied for "${jobTitle}"`,
    { job_id: jobId, application_id: applicationId }
  );
};

export const notifyStatusChanged = async (applicantId, newStatus, jobTitle, jobId) => {
  const statusMessages = {
    Shortlisted: `Great news! You've been shortlisted for "${jobTitle}"`,
    Interview: `You've been moved to the Interview stage for "${jobTitle}"`,
    Offer: `You've received an offer for "${jobTitle}"`,
    Hired: `Congratulations! You've been hired for "${jobTitle}"`,
    Rejected: `Your application for "${jobTitle}" was not selected`,
    Screening: `Your application for "${jobTitle}" is being screened`,
  };

  return createNotification(
    applicantId,
    'status_changed',
    `Application Status Updated: ${newStatus}`,
    statusMessages[newStatus] || `Your application status changed to ${newStatus}`,
    { job_id: jobId }
  );
};

export const notifyNewMessage = async (recipientId, senderName, conversationId) => {
  return createNotification(
    recipientId,
    'new_message',
    'New Message',
    `${senderName} sent you a message`,
    { conversation_id: conversationId }
  );
};
