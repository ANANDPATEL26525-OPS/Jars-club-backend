const db = require('../config/db');

// Ensure the faqs table exists (runs on server startup)
const createFaqsTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS faqs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      question VARCHAR(500) NOT NULL,
      answer TEXT NOT NULL,
      tag VARCHAR(255) DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  try {
    await db.query(`ALTER TABLE faqs ADD COLUMN tag VARCHAR(255) DEFAULT NULL`);
  } catch (err) {
    // Column might already exist, ignore error
  }
};

const SELECT_FIELDS = 'id, question, answer, tag, created_at, updated_at';

// Get all FAQs (in insertion order)
const getAllFaqs = async () => {
  const [rows] = await db.query(`SELECT ${SELECT_FIELDS} FROM faqs ORDER BY id ASC`);
  return rows;
};

// Get a single FAQ by id
const getFaqById = async (id) => {
  const [rows] = await db.query(`SELECT ${SELECT_FIELDS} FROM faqs WHERE id = ?`, [id]);
  return rows[0];
};

// Create a new FAQ (question + answer + tag)
const createFaq = async (question, answer, tag) => {
  const [result] = await db.query(
    'INSERT INTO faqs (question, answer, tag) VALUES (?, ?, ?)',
    [question, answer, tag || null]
  );
  return getFaqById(result.insertId);
};

// Update an existing FAQ
const updateFaq = async (id, question, answer, tag) => {
  await db.query(
    'UPDATE faqs SET question = ?, answer = ?, tag = ? WHERE id = ?',
    [question, answer, tag || null, id]
  );
  return getFaqById(id);
};

// Delete a FAQ
const deleteFaq = async (id) => {
  const [result] = await db.query('DELETE FROM faqs WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = {
  createFaqsTable,
  getAllFaqs,
  getFaqById,
  createFaq,
  updateFaq,
  deleteFaq,
};
