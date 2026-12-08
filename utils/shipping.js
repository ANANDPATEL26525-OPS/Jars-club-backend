// Shipping charge for an order, based on its cart subtotal (₹):
//   below ₹5000            -> ₹30
//   ₹5000 and above        -> ₹60
// The website shows the same rule (web-site-dynamic/src/utils/shipping.js);
// keep the two in step. The server's figure is the one that is charged.
const SHIPPING_THRESHOLD = 5000;
const SHIPPING_BELOW_THRESHOLD = 30;
const SHIPPING_AT_OR_ABOVE_THRESHOLD = 60;

const toAmount = (value) => {
  const n = parseFloat(String(value ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

const getShippingCharge = (subtotal) => {
  const amount = toAmount(subtotal);
  if (amount <= 0) return 0; // nothing to ship
  return amount < SHIPPING_THRESHOLD ? SHIPPING_BELOW_THRESHOLD : SHIPPING_AT_OR_ABOVE_THRESHOLD;
};

// Subtotal, shipping and total, rounded to paise.
const getOrderTotals = (subtotal) => {
  const sub = Math.round(toAmount(subtotal) * 100) / 100;
  const shippingCharge = getShippingCharge(sub);
  return { subtotal: sub, shippingCharge, total: Math.round((sub + shippingCharge) * 100) / 100 };
};

module.exports = {
  SHIPPING_THRESHOLD,
  SHIPPING_BELOW_THRESHOLD,
  SHIPPING_AT_OR_ABOVE_THRESHOLD,
  getShippingCharge,
  getOrderTotals,
};
