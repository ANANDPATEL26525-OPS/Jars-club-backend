const express = require('express');
const router = express.Router();
const {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  updateOrderPaymentStatus,
  deleteOrder,
  getOrderInvoice,
} = require('../controller/orderController');

router.get('/', getOrders);
router.get('/:id/invoice', getOrderInvoice);
router.get('/:id', getOrderById);
router.post('/', createOrder);
router.patch('/:id/status', updateOrderStatus);
router.patch('/:id/payment-status', updateOrderPaymentStatus);
router.delete('/:id', deleteOrder);

module.exports = router;
