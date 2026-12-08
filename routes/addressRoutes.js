const express = require('express');
const router = express.Router();
const { getAddresses, saveAddresses } = require('../controller/addressController');

router.get('/:email', getAddresses);
router.post('/', saveAddresses);

module.exports = router;
