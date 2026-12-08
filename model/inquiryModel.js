const db = require('../config/db');

// Ensure the contact_inquiries table exists (runs on server startup)
const createInquiriesTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS contact_inquiries (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) DEFAULT NULL,
      country VARCHAR(100) DEFAULT NULL,
      mobile VARCHAR(50) DEFAULT NULL,
      subject VARCHAR(255) DEFAULT NULL,
      queryAs VARCHAR(100) DEFAULT NULL,
      queryFor VARCHAR(100) DEFAULT NULL,
      description TEXT DEFAULT NULL,
      submittedDate VARCHAR(50) DEFAULT NULL,
      status VARCHAR(50) DEFAULT 'Unread',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
};

// submittedDate is aliased to date to match the admin UI shape
const SELECT_FIELDS = `
  id, name, email, country, mobile, subject, queryAs, queryFor,
  description, submittedDate AS date, status, created_at, updated_at
`;

// Get all inquiries (newest first)
const getAllInquiries = async (options = {}) => {
  const { page, limit, search } = options;
  let queryStr = `SELECT ${SELECT_FIELDS} FROM contact_inquiries`;
  let countQueryStr = `SELECT COUNT(*) AS count FROM contact_inquiries`;
  let conditions = [];
  let params = [];

  if (search) {
    conditions.push('(name LIKE ? OR email LIKE ? OR mobile LIKE ? OR subject LIKE ? OR description LIKE ?)');
    const term = `%${search}%`;
    params.push(term, term, term, term, term);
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
const getInquiryById = async (id) => {
  const [rows] = await db.query(`SELECT ${SELECT_FIELDS} FROM contact_inquiries WHERE id = ?`, [id]);
  return rows[0];
};

// Create a new inquiry
const createInquiry = async (data) => {
  const [result] = await db.query(
    `INSERT INTO contact_inquiries (
      name, email, country, mobile, subject, queryAs, queryFor,
      description, submittedDate, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.name,
      data.email || null,
      data.country || null,
      data.mobile || null,
      data.subject || null,
      data.queryAs || null,
      data.queryFor || null,
      data.description || null,
      data.submittedDate || null,
      data.status || 'Unread',
    ]
  );
  return getInquiryById(result.insertId);
};

// Update only the status of an inquiry
const updateInquiryStatus = async (id, status) => {
  await db.query('UPDATE contact_inquiries SET status = ? WHERE id = ?', [status, id]);
  return getInquiryById(id);
};

// Delete an inquiry
const deleteInquiry = async (id) => {
  const [result] = await db.query('DELETE FROM contact_inquiries WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = {
  createInquiriesTable,
  getAllInquiries,
  getInquiryById,
  createInquiry,
  updateInquiryStatus,
  deleteInquiry,
};
