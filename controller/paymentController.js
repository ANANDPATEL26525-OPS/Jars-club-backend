const crypto = require('crypto');
const Razorpay = require('razorpay');
const { getOrderTotals } = require('../utils/shipping');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const createOrder = async (req, res) => {
  try {
    // The client sends the cart subtotal; shipping is added here so the amount
    // charged always follows the server's shipping rule. `amount` is the name
    // older clients used for the same subtotal.
    const { subtotal, amount } = req.body;
    const rawSubtotal = subtotal ?? amount;
    const subtotalNum = Number(rawSubtotal);
    if (rawSubtotal == null || rawSubtotal === '' || !Number.isFinite(subtotalNum) || subtotalNum < 1) {
      return res.status(400).json({ success: false, message: 'Amount must be at least ₹1' });
    }

    const totals = getOrderTotals(subtotalNum);
    const paise = Math.round(totals.total * 100); // Razorpay works in paise

    const order = await razorpay.orders.create({
      amount: paise,
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
      notes: { subtotal: String(totals.subtotal), shippingCharge: String(totals.shippingCharge) },
    });

    res.json({ success: true, order, keyId: process.env.RAZORPAY_KEY_ID, ...totals });
  } catch (err) {
    console.error('Razorpay create order failed:', err);
    const status = err.statusCode === 401 ? 401 : 500;
    const message = status === 401
      ? 'Razorpay authentication failed. Check RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET.'
      : (err.error?.description || err.message);
    res.status(status).json({ success: false, message });
  }
};

const verifyPayment = (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Missing payment verification fields' });
    }

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expected !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    res.json({ success: true, message: 'Payment verified' });
  } catch (err) {
    console.error('Razorpay verify failed:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createOrder, verifyPayment };
