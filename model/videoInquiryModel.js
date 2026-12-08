const db = require('../config/db');

// Ensure the video_inquiries table exists (runs on server startup)
const createVideoInquiriesTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS video_inquiries (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) DEFAULT NULL,
      country VARCHAR(100) DEFAULT NULL,
      phone VARCHAR(50) DEFAULT NULL,
      appointmentDate VARCHAR(50) DEFAULT NULL,
      callTime VARCHAR(100) DEFAULT NULL,
      videoApp VARCHAR(100) DEFAULT NULL,
      shoppingFor VARCHAR(500) DEFAULT NULL,
      submittedDate VARCHAR(50) DEFAULT NULL,
      status VARCHAR(50) DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
};

// submittedDate is aliased to date to match the admin UI shape
const SELECT_FIELDS = `
  id, name, email, country, phone, appointmentDate, callTime, videoApp,
  shoppingFor, submittedDate AS date, status, created_at, updated_at
`;

// Get all inquiries (newest first)
const getAllVideoInquiries = async (options = {}) => {
  const { page, limit, search, status } = options;
  let queryStr = `SELECT ${SELECT_FIELDS} FROM video_inquiries`;
  let countQueryStr = `SELECT COUNT(*) AS count FROM video_inquiries`;
  let conditions = [];
  let params = [];

  if (status && status !== 'All') {
    conditions.push('status = ?');
    params.push(status);
  }
  if (search) {
    conditions.push('(name LIKE ? OR email LIKE ? OR phone LIKE ? OR shoppingFor LIKE ?)');
    const term = `%${search}%`;
    params.push(term, term, term, term);
  }

  if (conditions.length > 0) {
    const whereClause = ' WHERE ' + conditions.join(' AND ');
    queryStr += whereClause;
    countQueryStr += whereClause;
  }

  queryStr += ' ORDER BY id DESC';

  if (page && limit) {
    const offset = (page - 1) * limit;
    const [[{ count }]] = await db.query(countQueryStr, params);
    queryStr += ' LIMIT ? OFFSET ?';
    const [rows] = await db.query(queryStr, [...params, parseInt(limit), parseInt(offset)]);
    return { data: rows, totalCount: count };
  }

  const [rows] = await db.query(queryStr, params);
  return { data: rows, totalCount: rows.length };
};

// Get a single inquiry by id
const getVideoInquiryById = async (id) => {
  const [rows] = await db.query(`SELECT ${SELECT_FIELDS} FROM video_inquiries WHERE id = ?`, [id]);
  return rows[0];
};

// Create a new inquiry
const createVideoInquiry = async (data) => {
  const [result] = await db.query(
    `INSERT INTO video_inquiries (
      name, email, country, phone, appointmentDate, callTime, videoApp,
      shoppingFor, submittedDate, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.name,
      data.email || null,
      data.country || null,
      data.phone || null,
      data.appointmentDate || null,
      data.callTime || null,
      data.videoApp || null,
      data.shoppingFor || null,
      data.submittedDate || null,
      data.status || 'Pending',
    ]
  );
  return getVideoInquiryById(result.insertId);
};

// Update only the status of an inquiry
const updateVideoInquiryStatus = async (id, status) => {
  await db.query('UPDATE video_inquiries SET status = ? WHERE id = ?', [status, id]);
  return getVideoInquiryById(id);
};

// Delete an inquiry
const deleteVideoInquiry = async (id) => {
  const [result] = await db.query('DELETE FROM video_inquiries WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = {
  createVideoInquiriesTable,
  getAllVideoInquiries,
  getVideoInquiryById,
  createVideoInquiry,
  updateVideoInquiryStatus,
  deleteVideoInquiry,
};
