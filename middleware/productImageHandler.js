const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

// Destination for compressed product images
const uploadDir = path.join(__dirname, '..', 'uploads', 'products');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Compress each uploaded product image with sharp, write it to disk and expose
// the public paths on req.imagePaths. Runs after multer (memory storage).
// Products used to carry their artwork as base64 inside the JSON body, which
// made every create/update ship (and store) megabytes; uploading once and
// keeping a short path means the product payload stays small.
const productImageHandler = async (req, res, next) => {
  try {
    const files = req.files || (req.file ? [req.file] : []);
    if (files.length === 0) return next();

    req.imagePaths = await Promise.all(
      files.map(async (file) => {
        const filename =
          'product-' + Date.now() + '-' + Math.round(Math.random() * 1e9) + '.webp';

        await sharp(file.buffer)
          .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 80 })
          .toFile(path.join(uploadDir, filename));

        return `/uploads/products/${filename}`;
      })
    );

    next();
  } catch (err) {
    next(err);
  }
};

module.exports = productImageHandler;
