const express = require('express');
const router = express.Router();
const { getCustomers, deleteCustomer } = require('../controller/customerController');

router.get('/', getCustomers);
router.delete('/:email', deleteCustomer);

module.exports = router;
