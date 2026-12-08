const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

// Destination for compressed category images
const uploadDir = path.join(__dirname, '..', 'uploads', 'categories');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Compress the uploaded image with sharp and save it to disk.
// Runs after multer (memory storage). Skips if no file was uploaded
// (e.g. when an image URL / base64 string is sent instead).
const imageHandler = async (req, res, next) => {
  try {
    if (!req.file) return next();

    const filename =
      'category-' + Date.now() + '-' + Math.round(Math.random() * 1e9) + '.webp';
    const filepath = path.join(uploadDir, filename);

    await sharp(req.file.buffer)
      .resize(800, 800, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(filepath);

    // Expose the saved file details for the controller
    req.file.filename = filename;
    req.file.path = filepath;

    next();
  } catch (err) {
    next(err);
  }
};

module.exports = imageHandler;
