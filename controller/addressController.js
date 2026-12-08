const AddressModel = require('../model/addressModel');

const getAddresses = async (req, res) => {
  try {
    const data = await AddressModel.getAddressesByOwner(req.params.email);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Save the full address list for a logged-in customer (replace-in-place).
const saveAddresses = async (req, res) => {
  try {
    const { email, addresses } = req.body;
    if (!email || !String(email).trim()) {
      return res.status(400).json({ success: false, message: 'Owner email is required' });
    }
    const list = Array.isArray(addresses) ? addresses : [];
    const data = await AddressModel.replaceAddressesForOwner(email.trim(), list);
    res.json({ success: true, message: 'Addresses saved successfully', data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getAddresses,
  saveAddresses,
};
