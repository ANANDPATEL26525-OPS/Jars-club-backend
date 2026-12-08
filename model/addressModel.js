const db = require('../config/db');
const ensureIndex = require('../utils/ensureIndex');

// Addresses saved by logged-in customers from their Profile → Address Book.
// owner_email links the address to the customer account (matches users.email),
// while the email column keeps the address's own contact email.
const createAddressesTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS addresses (
      id INT AUTO_INCREMENT PRIMARY KEY,
      owner_email VARCHAR(255) NOT NULL,
      name VARCHAR(255) DEFAULT NULL,
      phone VARCHAR(50) DEFAULT NULL,
      flat VARCHAR(255) DEFAULT NULL,
      address VARCHAR(255) DEFAULT NULL,
      landmark VARCHAR(255) DEFAULT NULL,
      country VARCHAR(100) DEFAULT NULL,
      state VARCHAR(100) DEFAULT NULL,
      pincode VARCHAR(20) DEFAULT NULL,
      area VARCHAR(255) DEFAULT NULL,
      city VARCHAR(255) DEFAULT NULL,
      email VARCHAR(255) DEFAULT NULL,
      addressType VARCHAR(50) DEFAULT 'Home',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  // Lookups here compare LOWER(owner_email), so a plain column index would be
  // ignored. A functional index on the same expression is what the planner can
  // actually use (MySQL 8.0.13+).
  await ensureIndex('addresses', 'idx_addresses_owner_email_lower', '((LOWER(`owner_email`)))');
};

const SELECT_FIELDS = `
  id, owner_email, name, phone, flat, address, landmark, country,
  state, pincode, area, city, email, addressType, created_at
`;

const getAllAddresses = async () => {
  const [rows] = await db.query(`SELECT ${SELECT_FIELDS} FROM addresses ORDER BY id ASC`);
  return rows;
};

const getAddressesByOwner = async (ownerEmail) => {
  const [rows] = await db.query(
    `SELECT ${SELECT_FIELDS} FROM addresses WHERE LOWER(owner_email) = ? ORDER BY id ASC`,
    [String(ownerEmail).toLowerCase()]
  );
  return rows;
};

// Replace the full address list for a customer: the storefront always posts the
// complete list, so we clear the old rows and re-insert to stay in sync with
// the user's add / edit / delete actions.
const replaceAddressesForOwner = async (ownerEmail, addresses) => {
  const owner = String(ownerEmail).toLowerCase();
  await db.query('DELETE FROM addresses WHERE LOWER(owner_email) = ?', [owner]);

  for (const a of addresses) {
    await db.query(
      `INSERT INTO addresses
        (owner_email, name, phone, flat, address, landmark, country, state, pincode, area, city, email, addressType)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        owner,
        a.name || null,
        a.phone || null,
        a.flat || null,
        a.address || null,
        a.landmark || null,
        a.country || null,
        a.state || null,
        a.pincode || null,
        a.area || null,
        a.city || null,
        a.email || null,
        a.addressType || 'Home',
      ]
    );
  }
  return getAddressesByOwner(owner);
};

module.exports = {
  createAddressesTable,
  getAllAddresses,
  getAddressesByOwner,
  replaceAddressesForOwner,
};
