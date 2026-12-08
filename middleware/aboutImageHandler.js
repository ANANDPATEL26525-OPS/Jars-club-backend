const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

// Destination for compressed About Us page images
const uploadDir = path.join(__dirname, '..', 'uploads', 'about');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const FIELDS = ['experienceImageMain', 'experienceImageSecondary', 'bannerImage'];

// Compress any uploaded About Us images with sharp and save them to disk.
// Runs after multer (memory storage, upload.fields). Populates req.aboutImages
// with the public path for each field that had a new file uploaded.
const aboutImageHandler = async (req, res, next) => {
  try {
    req.aboutImages = {};
    if (!req.files) return next();

    for (const field of FIELDS) {
      const file = req.files[field]?.[0];
      if (!file) continue;

      const filename =
        `about-${field}-` + Date.now() + '-' + Math.round(Math.random() * 1e9) + '.webp';
      const filepath = path.join(uploadDir, filename);

      await sharp(file.buffer)
        .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 80 })
        .toFile(filepath);

      req.aboutImages[field] = `/uploads/about/${filename}`;
    }

    next();
  } catch (err) {
    next(err);
  }
};

module.exports = aboutImageHandler;
