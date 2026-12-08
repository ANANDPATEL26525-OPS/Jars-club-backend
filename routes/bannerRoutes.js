const express = require('express');
const router = express.Router();
const upload = require('../multer/upload');
const imageHandler = require('../middleware/imageHandler');
const {
  getBanners,
  addBanner,
  updateBanner,
  deleteBanner,
} = require('../controller/bannerController');

// Banner routes (image, max 2)
router.get('/', getBanners);
router.post('/', upload.single('image'), imageHandler, addBanner);
router.put('/:id', upload.single('image'), imageHandler, updateBanner);
router.delete('/:id', deleteBanner);

module.exports = router;
