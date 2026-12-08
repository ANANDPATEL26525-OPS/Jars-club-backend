const express = require('express');
const router = express.Router();
const { getHomeContent, updateHomeContent } = require('../controller/homeContentController');

// Home page content (marquee + "Our Mission" section) — singleton
router.get('/', getHomeContent);
router.put('/', updateHomeContent);

module.exports = router;
