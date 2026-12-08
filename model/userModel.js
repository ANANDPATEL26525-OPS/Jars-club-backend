const db = require('../config/db');

const createUsersTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      phone VARCHAR(50) DEFAULT NULL,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  // Ensure cart and wishlist columns exist in users table
  try {
    const [columnsCart] = await db.query("SHOW COLUMNS FROM users LIKE 'cart'");
    if (columnsCart.length === 0) {
      await db.query("ALTER TABLE users ADD COLUMN cart JSON DEFAULT NULL");
    }
  } catch (err) {
    console.error("Error adding cart column to users table:", err);
  }
  try {
    const [columnsWishlist] = await db.query("SHOW COLUMNS FROM users LIKE 'wishlist'");
    if (columnsWishlist.length === 0) {
      await db.query("ALTER TABLE users ADD COLUMN wishlist JSON DEFAULT NULL");
    }
  } catch (err) {
    console.error("Error adding wishlist column to users table:", err);
  }

  // Clean up seeded default users from database if they exist
  try {
    await db.query("DELETE FROM users WHERE email IN ('admin@email.com', 'priya.sharma@email.com')");
  } catch (err) {
    console.error('Error cleaning up seeded users:', err.message);
  }
};

const getAllUsers = async () => {
  const [rows] = await db.query('SELECT id, username, email, phone, created_at FROM users ORDER BY id DESC');
  return rows;
};

const createUser = async (username, email, phone, password) => {
  const [result] = await db.query(
    'INSERT INTO users (username, email, phone, password) VALUES (?, ?, ?, ?)',
    [username, email, phone, password]
  );
  const [rows] = await db.query('SELECT id, username, email, phone, created_at FROM users WHERE id = ?', [result.insertId]);
  return rows[0];
};

const getUserByEmail = async (email) => {
  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0];
};

const deleteUserByEmail = async (email) => {
  const [result] = await db.query('DELETE FROM users WHERE email = ?', [email]);
  return result.affectedRows > 0;
};

const updateUserCartAndWishlist = async (email, cart, wishlist) => {
  await db.query(
    'UPDATE users SET cart = ?, wishlist = ? WHERE email = ?',
    [JSON.stringify(cart), JSON.stringify(wishlist), email]
  );
  return true;
};

module.exports = {
  createUsersTable,
  getAllUsers,
  createUser,
  getUserByEmail,
  deleteUserByEmail,
  updateUserCartAndWishlist,
};
