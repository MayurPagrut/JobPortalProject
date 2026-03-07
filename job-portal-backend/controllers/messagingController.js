import pool from "../db/index.js";

// Get all conversations for the current user
export const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT 
        c.*,
        CASE WHEN c.recruiter_id = $1 THEN js.name ELSE r.name END as other_name,
        CASE WHEN c.recruiter_id = $1 THEN js.email ELSE r.email END as other_email,
        CASE WHEN c.recruiter_id = $1 THEN 'jobseeker' ELSE 'recruiter' END as other_role,
        CASE WHEN c.recruiter_id = $1 THEN c.jobseeker_id ELSE c.recruiter_id END as other_user_id,
        j.title as job_title,
        m.content as last_message,
        m.created_at as last_message_time,
        (SELECT COUNT(*) FROM messages msg WHERE msg.conversation_id = c.id AND msg.sender_id != $1 AND msg.is_read = FALSE) as unread_count
       FROM conversations c
       LEFT JOIN users r ON c.recruiter_id = r.id
       LEFT JOIN users js ON c.jobseeker_id = js.id
       LEFT JOIN jobs j ON c.job_id = j.id
       LEFT JOIN LATERAL (
         SELECT content, created_at FROM messages WHERE conversation_id = c.id ORDER BY created_at DESC LIMIT 1
       ) m ON TRUE
       WHERE c.recruiter_id = $1 OR c.jobseeker_id = $1
       ORDER BY m.created_at DESC NULLS LAST`,
      [userId]
    );

    res.json({ conversations: result.rows });
  } catch (error) {
    console.error('Error fetching conversations:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get or create a conversation
export const getOrCreateConversation = async (req, res) => {
  try {
    const { other_user_id, job_id } = req.body;
    const userId = req.user.id;

    if (!other_user_id) {
      return res.status(400).json({ message: 'other_user_id is required' });
    }

    // Determine recruiter and jobseeker
    const currentUser = await pool.query('SELECT role FROM users WHERE id = $1', [userId]);
    const otherUser = await pool.query('SELECT role, name, email FROM users WHERE id = $1', [other_user_id]);

    if (currentUser.rows.length === 0 || otherUser.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    let recruiter_id, jobseeker_id;
    if (currentUser.rows[0].role === 'recruiter') {
      recruiter_id = userId;
      jobseeker_id = other_user_id;
    } else {
      recruiter_id = other_user_id;
      jobseeker_id = userId;
    }

    // Find existing or create new
    let conversation;
    if (job_id) {
      const existing = await pool.query(
        'SELECT * FROM conversations WHERE job_id = $1 AND recruiter_id = $2 AND jobseeker_id = $3',
        [job_id, recruiter_id, jobseeker_id]
      );
      if (existing.rows.length > 0) {
        conversation = existing.rows[0];
      }
    }

    if (!conversation) {
      // Check without job_id
      const existing = await pool.query(
        'SELECT * FROM conversations WHERE recruiter_id = $1 AND jobseeker_id = $2 AND (job_id = $3 OR job_id IS NULL)',
        [recruiter_id, jobseeker_id, job_id || null]
      );
      if (existing.rows.length > 0) {
        conversation = existing.rows[0];
      }
    }

    if (!conversation) {
      const result = await pool.query(
        'INSERT INTO conversations (job_id, recruiter_id, jobseeker_id) VALUES ($1, $2, $3) RETURNING *',
        [job_id || null, recruiter_id, jobseeker_id]
      );
      conversation = result.rows[0];
    }

    // Add other user info
    conversation.other_name = otherUser.rows[0].name;
    conversation.other_email = otherUser.rows[0].email;
    conversation.other_role = otherUser.rows[0].role;
    conversation.other_user_id = other_user_id;

    res.json({ conversation });
  } catch (error) {
    console.error('Error getting/creating conversation:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get messages for a conversation
export const getMessages = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Verify user is a participant
    const convCheck = await pool.query(
      'SELECT * FROM conversations WHERE id = $1 AND (recruiter_id = $2 OR jobseeker_id = $2)',
      [id, userId]
    );

    if (convCheck.rows.length === 0) {
      return res.status(403).json({ message: 'Not authorized to view this conversation' });
    }

    // Mark messages as read
    await pool.query(
      'UPDATE messages SET is_read = TRUE WHERE conversation_id = $1 AND sender_id != $2',
      [id, userId]
    );

    const result = await pool.query(
      `SELECT m.*, u.name as sender_name, u.role as sender_role
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE m.conversation_id = $1
       ORDER BY m.created_at ASC`,
      [id]
    );

    res.json({ messages: result.rows });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Send a message
export const sendMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    if (!content || !content.trim()) {
      return res.status(400).json({ message: 'Message content is required' });
    }

    // Verify user is a participant
    const convCheck = await pool.query(
      'SELECT * FROM conversations WHERE id = $1 AND (recruiter_id = $2 OR jobseeker_id = $2)',
      [id, userId]
    );

    if (convCheck.rows.length === 0) {
      return res.status(403).json({ message: 'Not authorized to send messages in this conversation' });
    }

    const result = await pool.query(
      `INSERT INTO messages (conversation_id, sender_id, content)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [id, userId, content.trim()]
    );

    const msg = result.rows[0];
    const userResult = await pool.query('SELECT name, role FROM users WHERE id = $1', [userId]);
    msg.sender_name = userResult.rows[0].name;
    msg.sender_role = userResult.rows[0].role;

    res.status(201).json({ message: msg });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get unread message count
export const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT COUNT(*) as count
       FROM messages m
       JOIN conversations c ON m.conversation_id = c.id
       WHERE (c.recruiter_id = $1 OR c.jobseeker_id = $1)
         AND m.sender_id != $1
         AND m.is_read = FALSE`,
      [userId]
    );

    res.json({ count: parseInt(result.rows[0].count) });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
