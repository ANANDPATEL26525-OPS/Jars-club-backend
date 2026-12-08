const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

// Destination for compressed blog images
const uploadDir = path.join(__dirname, '..', 'uploads', 'blogs');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Compress the uploaded blog image with sharp and save it to disk.
// Runs after multer (memory storage). Skips if no file was uploaded
// (e.g. when an image URL is sent instead).
const blogImageHandler = async (req, res, next) => {
  try {
    if (!req.file) return next();

    const filename =
      'blog-' + Date.now() + '-' + Math.round(Math.random() * 1e9) + '.webp';
    const filepath = path.join(uploadDir, filename);

    // Blog artwork runs full-width behind the card, so it gets a larger bound
    // than the product images.
    await sharp(req.file.buffer)
      .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(filepath);

    req.file.filename = filename;
    req.file.path = filepath;

    next();
  } catch (err) {
    next(err);
  }
};

module.exports = blogImageHandler;
