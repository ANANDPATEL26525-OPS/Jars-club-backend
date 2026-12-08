const CustomerService = require('../services/customerService');

const getCustomers = async (req, res) => {
  try {
    const data = await CustomerService.getCustomers();
    res.json({ success: true, data });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

const deleteCustomer = async (req, res) => {
  try {
    await CustomerService.deleteCustomer(req.params.email);
    res.json({ success: true, message: 'Customer deleted successfully' });
  } catch (err) {
    res.status(err.status || 500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getCustomers,
  deleteCustomer,
};
