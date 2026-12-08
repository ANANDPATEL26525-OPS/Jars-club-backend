const express = require('express');
const router = express.Router();
const upload = require('../multer/upload');
const aboutImageHandler = require('../middleware/aboutImageHandler');
const { getAbout, updateAbout } = require('../controller/aboutController');

const imageFields = upload.fields([
  { name: 'experienceImageMain', maxCount: 1 },
  { name: 'experienceImageSecondary', maxCount: 1 },
  { name: 'bannerImage', maxCount: 1 },
]);

// About Us page content (singleton)
router.get('/', getAbout);
router.put('/', imageFields, aboutImageHandler, updateAbout);

module.exports = router;
