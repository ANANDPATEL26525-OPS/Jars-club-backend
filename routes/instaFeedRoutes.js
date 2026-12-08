const express = require('express');
const router = express.Router();
const upload = require('../multer/upload');
const imageHandler = require('../middleware/imageHandler');
const {
  getPosts,
  addPost,
  updatePost,
  deletePost,
} = require('../controller/instaFeedController');

// Instagram feed routes (link + image, max 6)
router.get('/', getPosts);
router.post('/', upload.single('image'), imageHandler, addPost);
router.put('/:id', upload.single('image'), imageHandler, updatePost);
router.delete('/:id', deletePost);

module.exports = router;
