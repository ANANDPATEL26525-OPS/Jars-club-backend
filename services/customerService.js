const OrderService = require('./orderService');
const OrderModel = require('../model/orderModel');
const UserModel = require('../model/userModel');
const AddressModel = require('../model/addressModel');
const httpError = require('../utils/httpError');

// Build a readable "City, State" location line from an address row.
const formatAddressLocation = (a) => {
  if (!a) return '';
  return [a.area, a.city, a.state].filter(Boolean).join(', ');
};

// Build the customer directory: every customer who has signed up on the
// website is fetched from the database, and then merged with order histories
// to calculate total orders placed and amount spent.
const getCustomers = async () => {
  const map = new Map();

  // 1. Fetch registered users from backend database
  try {
    const registeredUsers = await UserModel.getAllUsers();
    registeredUsers.forEach((u) => {
      const email = String(u.email || '').toLowerCase();
      if (!email) return;

      map.set(email, {
        email,
        name: u.username || 'Unknown',
        phone: u.phone || '—',
        city: '—',
        orders: 0,
        spent: 0,
        joined: u.created_at || null,
        status: 'Active',
        orderList: [],
      });
    });
  } catch (err) {
    console.error("Error fetching registered users for customer directory:", err.message);
  }

  // 2. Fetch orders and merge/calculate totals
  const orders = await OrderService.getOrders(); // newest first

  orders.forEach((o) => {
    const shipping = o.shippingDetails || {};
    const email = String(o.email || shipping.email || '').toLowerCase();
    if (!email) return;

    if (!map.has(email)) {
      map.set(email, {
        email,
        name: o.customer || shipping.name || 'Unknown',
        phone: o.phone || shipping.phone || '—',
        city: [shipping.city, shipping.state].filter(Boolean).join(', ') || '—',
        orders: 0,
        spent: 0,
        joined: o.orderDate || null,
        status: 'Active',
        orderList: [],
      });
    }

    const c = map.get(email);
    c.orderList.push(o);
    c.orders += 1;
    c.spent += parseFloat(o.total || o.subtotal || o.amount || 0) || 0;

    // Update with real checkout shipping info if available
    if (shipping.name) c.name = shipping.name;
    if (shipping.phone && shipping.phone !== '—') c.phone = shipping.phone;
    const orderCity = [shipping.city, shipping.state].filter(Boolean).join(', ');
    if (orderCity) c.city = orderCity;

    // orders are newest-first, so the last one we see is the earliest → join date
    if (o.orderDate) c.joined = o.orderDate;
  });

  // 3. Attach saved Address Book entries (keyed by owner email) to each customer.
  try {
    const allAddresses = await AddressModel.getAllAddresses();
    const byOwner = new Map();
    allAddresses.forEach((a) => {
      const owner = String(a.owner_email || '').toLowerCase();
      if (!owner) return;
      if (!byOwner.has(owner)) byOwner.set(owner, []);
      byOwner.get(owner).push(a);
    });

    map.forEach((c, email) => {
      const list = byOwner.get(email) || [];
      c.addresses = list;
      // Show the customer's saved address in the directory Location column.
      const latest = list[list.length - 1];
      const addrLocation = formatAddressLocation(latest);
      if (addrLocation) c.city = addrLocation;
    });
  } catch (err) {
    console.error('Error attaching addresses to customer directory:', err.message);
  }

  const customers = [...map.values()];

  // Assign ids so the newest customer has the highest id (keeps the admin
  // "Latest / Oldest joined" sort working, which orders by id).
  return customers.map((c, index) => ({
    id: customers.length - index,
    ...c,
  }));
};

// Permanently remove a customer from the database. A customer in the directory
// is aggregated from the users table and their orders, so both sources are
// cleared by email to ensure the record does not reappear on reload.
const deleteCustomer = async (email) => {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) {
    throw httpError(400, 'Customer email is required');
  }

  const userDeleted = await UserModel.deleteUserByEmail(normalized);
  const ordersDeleted = await OrderModel.deleteOrdersByEmail(normalized);

  if (!userDeleted && ordersDeleted === 0) {
    throw httpError(404, 'Customer not found');
  }
};

module.exports = {
  getCustomers,
  deleteCustomer,
};
