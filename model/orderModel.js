const db = require('../config/db');
const ensureIndex = require('../utils/ensureIndex');

// Ensure the orders table exists (runs on server startup)
const createOrdersTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      orderId VARCHAR(50) NOT NULL,
      customer VARCHAR(255) DEFAULT NULL,
      email VARCHAR(255) DEFAULT NULL,
      phone VARCHAR(50) DEFAULT NULL,
      orderDate VARCHAR(50) DEFAULT NULL,
      subtotal VARCHAR(50) DEFAULT '0',
      shippingCharge VARCHAR(50) DEFAULT '0',
      total VARCHAR(50) DEFAULT NULL,
      status VARCHAR(50) DEFAULT 'Pending',
      paymentStatus VARCHAR(50) DEFAULT 'Paid',
      items JSON DEFAULT NULL,
      shippingDetails JSON DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  // Ensure status defaults to Pending
  try {
    await db.query("ALTER TABLE orders MODIFY COLUMN status VARCHAR(50) DEFAULT 'Pending'");
  } catch (err) {
    console.error("Error updating status default in orders table:", err);
  }

  // Ensure paymentStatus column exists
  try {
    const [columns] = await db.query("SHOW COLUMNS FROM orders LIKE 'paymentStatus'");
    if (columns.length === 0) {
      await db.query("ALTER TABLE orders ADD COLUMN paymentStatus VARCHAR(50) DEFAULT 'Paid' AFTER status");
    }
  } catch (err) {
    console.error("Error adding paymentStatus column to orders table:", err);
  }

  // Shipping charge and amount paid (subtotal + shipping). Orders placed before
  // these columns existed keep total NULL; readers fall back to subtotal.
  for (const [name, definition] of [
    ['shippingCharge', "VARCHAR(50) DEFAULT '0' AFTER subtotal"],
    ['total', 'VARCHAR(50) DEFAULT NULL AFTER shippingCharge'],
  ]) {
    try {
      const [cols] = await db.query('SHOW COLUMNS FROM orders LIKE ?', [name]);
      if (cols.length === 0) {
        await db.query(`ALTER TABLE orders ADD COLUMN \`${name}\` ${definition}`);
      }
    } catch (err) {
      console.error(`Error adding ${name} column to orders table:`, err);
    }
  }

  // Deleting a customer's orders matches on LOWER(email), so index that same
  // expression rather than the raw column (MySQL 8.0.13+).
  await ensureIndex('orders', 'idx_orders_email_lower', '((LOWER(`email`)))');
};

const SELECT_FIELDS = `
  id, orderId, customer, email, phone, orderDate, subtotal, shippingCharge, total, status, paymentStatus,
  items, shippingDetails, created_at, updated_at
`;

// Get all orders (newest first)
const getAllOrders = async () => {
  const [rows] = await db.query(`SELECT ${SELECT_FIELDS} FROM orders ORDER BY id DESC`);
  return rows;
};

// Get a single order by id
const getOrderById = async (id) => {
  const [rows] = await db.query(`SELECT ${SELECT_FIELDS} FROM orders WHERE id = ?`, [id]);
  return rows[0];
};

// Create a new order
const createOrder = async (data) => {
  const [result] = await db.query(
    `INSERT INTO orders (
      orderId, customer, email, phone, orderDate, subtotal, shippingCharge, total, status, paymentStatus, items, shippingDetails
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.orderId,
      data.customer || null,
      data.email || null,
      data.phone || null,
      data.orderDate || null,
      data.subtotal != null ? String(data.subtotal) : '0',
      data.shippingCharge != null ? String(data.shippingCharge) : '0',
      data.total != null ? String(data.total) : null,
      data.status || 'Pending',
      data.paymentStatus || 'Paid',
      JSON.stringify(data.items || []),
      JSON.stringify(data.shippingDetails || {}),
    ]
  );
  return getOrderById(result.insertId);
};

// Update only the fulfillment status of an order
const updateOrderStatus = async (id, status) => {
  await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
  return getOrderById(id);
};

// Update only the payment status of an order
const updateOrderPaymentStatus = async (id, paymentStatus) => {
  await db.query('UPDATE orders SET paymentStatus = ? WHERE id = ?', [paymentStatus, id]);
  return getOrderById(id);
};

// Delete an order
const deleteOrder = async (id) => {
  const [result] = await db.query('DELETE FROM orders WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

// Delete every order belonging to a customer email (top-level or shipping email)
const deleteOrdersByEmail = async (email) => {
  const [result] = await db.query(
    `DELETE FROM orders
     WHERE LOWER(email) = ?
        OR LOWER(JSON_UNQUOTE(JSON_EXTRACT(shippingDetails, '$.email'))) = ?`,
    [email, email]
  );
  return result.affectedRows;
};

module.exports = {
  createOrdersTable,
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  updateOrderPaymentStatus,
  deleteOrder,
  deleteOrdersByEmail,
};
