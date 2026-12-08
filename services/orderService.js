const OrderModel = require('../model/orderModel');
const httpError = require('../utils/httpError');
const { getOrderTotals } = require('../utils/shipping');

const VALID_STATUSES = ['Pending', 'Processing', 'Shipped', 'Dispatched', 'Delivered', 'Cancelled'];
const VALID_PAYMENT_STATUSES = ['Paid', 'Unpaid'];

// Normalise JSON columns (mysql2 may return them as strings)
const parseOrder = (item) => {
  if (!item) return null;
  return {
    ...item,
    items: typeof item.items === 'string' ? JSON.parse(item.items) : item.items,
    shippingDetails:
      typeof item.shippingDetails === 'string'
        ? JSON.parse(item.shippingDetails)
        : item.shippingDetails,
  };
};

const getOrders = async () => {
  const data = await OrderModel.getAllOrders();
  return data.map(parseOrder);
};

const getOrderById = async (id) => {
  const item = await OrderModel.getOrderById(id);
  return parseOrder(item);
};

const createOrder = async (data) => {
  if (!data.orderId || !String(data.orderId).trim()) {
    throw httpError(400, 'Order id is required');
  }
  if (!Array.isArray(data.items) || data.items.length === 0) {
    throw httpError(400, 'Order must contain at least one item');
  }

  const shipping = data.shippingDetails || {};
  // Shipping is worked out here from the subtotal (same rule as the payment),
  // never taken from the request.
  const totals = getOrderTotals(data.subtotal);
  const created = await OrderModel.createOrder({
    orderId: data.orderId,
    customer: data.customer || shipping.name || null,
    email: data.email || shipping.email || null,
    phone: data.phone || shipping.phone || null,
    orderDate:
      data.orderDate ||
      data.date ||
      new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    subtotal: data.subtotal,
    shippingCharge: totals.shippingCharge,
    total: totals.total,
    status: data.status || 'Pending',
    paymentStatus: data.paymentStatus || 'Paid',
    items: data.items,
    shippingDetails: shipping,
  });

  // Decrement product total quantity
  if (Array.isArray(data.items)) {
    const ProductModel = require('../model/productModel');
    for (const item of data.items) {
      try {
        let product = null;
        // Try finding by ID first
        if (item.id) {
          product = await ProductModel.getProductById(item.id);
        }
        // If not found by ID, try finding by Name
        if (!product && item.name) {
          const allProds = await ProductModel.getAllProducts();
          product = allProds.find(p => p.name === item.name);
        }

        if (product) {
          const currentQty = parseInt(product.totalQuantity || '0', 10);
          const orderedQty = parseInt(item.quantity || '1', 10);
          const newQty = Math.max(0, currentQty - orderedQty);
          
          const updatedFields = {
            ...product,
            totalQuantity: String(newQty)
          };
          
          // If quantity hits 0, update status to Out of Stock
          if (newQty === 0) {
            updatedFields.status = 'Out of Stock';
            updatedFields.showcaseQuantityActive = false;
          }

          await ProductModel.updateProduct(product.id, updatedFields);
        }
      } catch (err) {
        console.error(`Error decrementing stock for item ${item.name || item.id}:`, err);
      }
    }
  }

  return getOrderById(created.id);
};

const updateOrderStatus = async (id, status) => {
  const existing = await OrderModel.getOrderById(id);
  if (!existing) {
    throw httpError(404, 'Order not found');
  }
  if (!VALID_STATUSES.includes(status)) {
    throw httpError(400, 'Invalid order status');
  }
  const updated = await OrderModel.updateOrderStatus(id, status);
  return parseOrder(updated);
};

const updateOrderPaymentStatus = async (id, paymentStatus) => {
  const existing = await OrderModel.getOrderById(id);
  if (!existing) {
    throw httpError(404, 'Order not found');
  }
  if (!VALID_PAYMENT_STATUSES.includes(paymentStatus)) {
    throw httpError(400, 'Invalid payment status');
  }
  const updated = await OrderModel.updateOrderPaymentStatus(id, paymentStatus);
  return parseOrder(updated);
};

const deleteOrder = async (id) => {
  const deleted = await OrderModel.deleteOrder(id);
  if (!deleted) {
    throw httpError(404, 'Order not found');
  }
};

module.exports = {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  updateOrderPaymentStatus,
  deleteOrder,
};
