const db = require('../config/db');

// Ensure the insta_feed table exists (runs on server startup)
const createInstaFeedTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS insta_feed (
      id INT AUTO_INCREMENT PRIMARY KEY,
      link VARCHAR(500) NOT NULL,
      image LONGTEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
};

const SELECT_FIELDS = 'id, link, image, created_at, updated_at';

// Get all posts (newest first)
const getAllPosts = async () => {
  const [rows] = await db.query(`SELECT ${SELECT_FIELDS} FROM insta_feed ORDER BY id DESC`);
  return rows;
};

// Get a single post by id
const getPostById = async (id) => {
  const [rows] = await db.query(`SELECT ${SELECT_FIELDS} FROM insta_feed WHERE id = ?`, [id]);
  return rows[0];
};

// Current post count (used to enforce the max limit)
const countPosts = async () => {
  const [rows] = await db.query('SELECT COUNT(*) AS count FROM insta_feed');
  return rows[0].count;
};

// Create a new post (instagram link + image)
const createPost = async (link, image) => {
  const [result] = await db.query(
    'INSERT INTO insta_feed (link, image) VALUES (?, ?)',
    [link, image]
  );
  return getPostById(result.insertId);
};

// Update an existing post
const updatePost = async (id, link, image) => {
  await db.query(
    'UPDATE insta_feed SET link = ?, image = ? WHERE id = ?',
    [link, image, id]
  );
  return getPostById(id);
};

// Delete a post
const deletePost = async (id) => {
  const [result] = await db.query('DELETE FROM insta_feed WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

module.exports = {
  createInstaFeedTable,
  getAllPosts,
  getPostById,
  countPosts,
  createPost,
  updatePost,
  deletePost,
};
