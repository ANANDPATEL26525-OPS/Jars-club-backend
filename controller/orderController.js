const OrderService = require('../services/orderService');

const getOrders = async (req, res) => {
  try {
    const data = await OrderService.getOrders();
    res.json({ success: true, data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const data = await OrderService.getOrderById(req.params.id);
    if (!data) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const createOrder = async (req, res) => {
  try {
    const data = await OrderService.createOrder(req.body);
    res.status(201).json({ success: true, message: 'Order placed successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const data = await OrderService.updateOrderStatus(req.params.id, req.body.status);
    res.json({ success: true, message: 'Order status updated successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const updateOrderPaymentStatus = async (req, res) => {
  try {
    const data = await OrderService.updateOrderPaymentStatus(req.params.id, req.body.paymentStatus);
    res.json({ success: true, message: 'Payment status updated successfully', data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const deleteOrder = async (req, res) => {
  try {
    await OrderService.deleteOrder(req.params.id);
    res.json({ success: true, message: 'Order deleted successfully' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

// Escape user-supplied values before embedding them in the invoice HTML.
const esc = (v) =>
  String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Public invoice page (opened when the sticker QR/scanner is scanned).
const getOrderInvoice = async (req, res) => {
  try {
    const order = await OrderService.getOrderById(req.params.id);
    if (!order) {
      return res.status(404).send('<h2 style="font-family:Arial;text-align:center;margin-top:40px">Invoice not found</h2>');
    }
    const shipping = order.shippingDetails || {};
    const items = Array.isArray(order.items) ? order.items : [];

    const orderNumber = order.orderId || order.orderid || order.id || '—';
    const invoiceNumber = `INV${String(orderNumber).replace(/\D/g, '').slice(-10) || '0000000000'}`;
    const orderDate = order.orderDate || order.date || '';
    const invoiceDate = orderDate;

    const shipAddr = [
      [shipping.flat, shipping.area].filter(Boolean).join(', '),
      shipping.address,
      shipping.landmark ? `Landmark: ${shipping.landmark}` : '',
      [shipping.city, shipping.state].filter(Boolean).join(', '),
      shipping.pincode,
    ].filter(Boolean).join(', ') || '—';

    const stateName = shipping.state || 'Gujarat';
    const placeOfSupply = `24 ${stateName}`;

    const GST_RATE = 0.05;
    let totalTax = 0;
    let grandTotal = 0;

    // Shipping as stored on the order; orders placed before shipping was
    // charged have none (and no separate total), so nothing extra is shown.
    const shippingCharge = parseFloat(order.shippingCharge) || 0;

    const rows = items.map((it, idx) => {
      const qty = Number(it.quantity) || 1;
      const price = parseFloat(String(it.price).replace(/[^0-9.]/g, '')) || 0;
      const net = price * qty;
      const comparePrice = it.comparePrice ? parseFloat(String(it.comparePrice).replace(/[^0-9.]/g, '')) : null;
      const gross = comparePrice ? comparePrice * qty : net;
      const discount = Math.max(0, gross - net);
      const taxable = net / (1 + GST_RATE);
      const tax = net - taxable;
      const sgst = tax / 2;
      const cgst = tax / 2;

      totalTax += tax;
      grandTotal += net;

      const variant = [it.size, it.color].filter(Boolean).join(' | ');

      return `
        <tr class="align-top">
          <td>${idx + 1}</td>
          <td class="font-semibold font-gray-900">
            ${esc(it.name)}
            ${variant ? `<span class="block font-normal text-gray-400 font-xs">${esc(variant)}</span>` : ''}
          </td>
          <td>${esc(it.hsn || '6204')}</td>
          <td>${qty}</td>
          <td>Rs.${gross.toFixed(2)}</td>
          <td>Rs.${discount.toFixed(2)}</td>
          <td>Rs.${taxable.toFixed(2)}</td>
          <td class="nowrap">
            SGST @2.5% :Rs.${sgst.toFixed(2)}
            <span class="block">CGST @2.5% :Rs.${cgst.toFixed(2)}</span>
          </td>
          <td>Rs.${net.toFixed(2)}</td>
        </tr>
      `;
    }).join('');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Invoice ${esc(orderNumber)}</title>
  <style>
    * { box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; }
    body { margin: 0; background: #f3f4f6; color: #1f2937; padding: 16px; display: flex; justify-content: center; }
    .inv-card {
      width: 100%;
      max-width: 896px;
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 32px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
      text-align: left;
      position: relative;
    }
    .flex-row-jc { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; font-size: 14px; }
    .bill-to-col { max-width: 55%; line-height: 1.5; }
    .bold { font-weight: 700; }
    .semibold { font-weight: 600; }
    .font-gray-900 { color: #111827; }
    .font-semibold { font-weight: 600; }
    .block { display: block; }
    .text-gray-400 { color: #9ca3af; }
    .font-xs { font-size: 12px; font-weight: 400; }
    .text-right { text-align: right; }
    .text-center { text-align: center; }
    .title-lg { font-size: 18px; font-weight: 700; margin: 0; color: #111827; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 12px; font-size: 14px; }
    .grid-3-mb { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 16px; font-size: 14px; }
    .muted-title { color: #6b7280; margin: 0 0 2px; }
    .val-bold { font-weight: 700; margin: 0; word-break: break-all; }
    .table-container { overflow-x: auto; margin-bottom: 16px; }
    table { width: 100%; border: 1px solid #9ca3af; border-collapse: collapse; font-size: 14px; }
    th, td { border: 1px solid #9ca3af; padding: 4px; text-align: left; vertical-align: top; }
    th { background-color: #f9fafb; }
    .nowrap { white-space: nowrap; }
    .terms-sec { font-size: 12px; color: #374151; line-height: 1.625; margin-bottom: 16px; }
    .terms-title { font-weight: 700; margin: 0 0 4px; }
    .footer-row { border-top: 1px solid #f3f4f6; padding-top: 24px; display: flex; justify-content: space-between; align-items: center; }
    .footer-text { font-size: 14px; color: #9ca3af; margin: 0; }
    
    @media print {
      body { background: #fff; padding: 0; }
      .inv-card { border: 0; box-shadow: none; padding: 10mm !important; }
      .print-hide { display: none !important; }
      @page { size: A4 portrait; margin: 0; }
    }
  </style>
</head>
<body>
  <div class="inv-card">
    <!-- BILL TO + Tax Invoice -->
    <div class="flex-row-jc">
      <div class="bill-to-col">
        <p class="bold" style="margin: 0 0 4px 0;">BILL TO:</p>
        <p class="bold" style="margin: 0 0 4px 0;">${esc(shipping.name || order.customer || '—')}</p>
        <p style="margin: 0 0 4px 0;">${esc(shipAddr)}</p>
        <p style="margin: 0;">Place of Supply : ${esc(placeOfSupply)}</p>
      </div>
      <div class="text-right">
        <h2 class="title-lg">Tax Invoice</h2>
        <p class="semibold" style="margin: 4px 0 0 0; font-size: 14px;">Original For Recipient</p>
      </div>
    </div>

    <!-- Order Number / Invoice Number -->
    <div class="grid-3">
      <div></div>
      <div class="text-center">
        <p class="muted-title">Order Number</p>
        <p class="val-bold">${esc(orderNumber)}</p>
      </div>
      <div class="text-right">
        <p class="muted-title">Invoice Number</p>
        <p class="val-bold">${esc(invoiceNumber)}</p>
      </div>
    </div>

    <!-- SHIP TO / Order Date / Invoice Date -->
    <div class="grid-3-mb">
      <div>
        <p class="muted-title" style="font-weight: 700; color: #1f2937;">SHIP TO:</p>
        <p class="val-bold" style="font-size: 14px; margin-bottom: 2px;">${esc(shipping.name || order.customer || '—')}</p>
        <p style="margin: 0; color: #1f2937;">${esc(shipAddr)}</p>
      </div>
      <div class="text-center">
        <p class="muted-title">Order Date</p>
        <p class="val-bold">${esc(orderDate)}</p>
      </div>
      <div class="text-right">
        <p class="muted-title">Invoice Date</p>
        <p class="val-bold">${esc(invoiceDate)}</p>
      </div>
    </div>

    <!-- Items Table -->
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>SN.</th>
            <th>Description</th>
            <th>HSN</th>
            <th>Qty.</th>
            <th>Gross Amount</th>
            <th>Discount</th>
            <th>Taxable Value</th>
            <th>Taxes</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          ${rows || '<tr><td colspan="9" class="text-center text-gray-400">No items found.</td></tr>'}
          <tr class="bold">
            <td colspan="7">Total</td>
            <td>Rs.${totalTax.toFixed(2)}</td>
            <td>Rs.${grandTotal.toFixed(0)}</td>
          </tr>
          ${shippingCharge > 0 ? `
          <tr>
            <td colspan="8">Shipping Charges</td>
            <td>Rs.${shippingCharge.toFixed(2)}</td>
          </tr>
          <tr class="bold">
            <td colspan="8">Amount Paid</td>
            <td>Rs.${(grandTotal + shippingCharge).toFixed(2)}</td>
          </tr>` : ''}
        </tbody>
      </table>
    </div>

    <!-- Terms & Conditions -->
    <div class="terms-sec">
      <p class="terms-title">Terms & Conditions:</p>
      <p class="terms-text">Sold by: Gelani Nisha amitkumar hnenterprise, Plot-45 Ground Floor krishna Industrial Estate Varachha Road, Surat, Gujarat 395006, 24FFQPR0173K1ZY</p>
      <p class="terms-text">Tax is not payable on reverse charge basis</p>
      <p class="terms-text">This is a computer generated invoice and does not require signature</p>
      <p class="terms-text">Includes discounts for your city, limited returns and/or for online payments (as applicable)</p>
    </div>

    <!-- Footer -->
    <div class="footer-row">
      <p class="footer-text">Thank you for shopping with Jay Ambaji!</p>
    </div>
  </div>
</body>
</html>`;

    res.set('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (err) {
    res.status(err.status || 500).send('<h2 style="font-family:Arial;text-align:center;margin-top:40px">Unable to load invoice</h2>');
  }
};

module.exports = {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  updateOrderPaymentStatus,
  deleteOrder,
  getOrderInvoice,
};
