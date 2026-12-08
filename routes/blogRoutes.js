const express = require('express');
const router = express.Router();
const upload = require('../multer/upload');
const blogImageHandler = require('../middleware/blogImageHandler');
const {
  getBlogs,
  addBlog,
  updateBlog,
  deleteBlog,
} = require('../controller/blogController');

router.get('/', getBlogs);
router.post('/', upload.single('image'), blogImageHandler, addBlog);
router.put('/:id', upload.single('image'), blogImageHandler, updateBlog);
router.delete('/:id', deleteBlog);

module.exports = router;
