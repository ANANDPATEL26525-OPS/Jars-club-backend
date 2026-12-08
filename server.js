const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const db = require('./config/db');
const { createCategoriesTable } = require('./model/categoryModel');
const { createSubCategoriesTable } = require('./model/subCategoryModel');
const { createSlidersTable } = require('./model/sliderModel');
const { createBannersTable } = require('./model/bannerModel');
const { createInstaFeedTable } = require('./model/instaFeedModel');
const { createFaqsTable } = require('./model/faqModel');
const { createAboutTable } = require('./model/aboutModel');
const { createHomeContentTable } = require('./model/homeContentModel');
const { createTestimonialsTable } = require('./model/testimonialModel');
const { createBlogsTable } = require('./model/blogModel');
const { createProductsTable } = require('./model/productModel');
const { createOrdersTable } = require('./model/orderModel');
const { createReviewsTable } = require('./model/reviewModel');
const { createVideoInquiriesTable } = require('./model/videoInquiryModel');
const { createInquiriesTable } = require('./model/inquiryModel');
const { createUsersTable } = require('./model/userModel');
const { createAddressesTable } = require('./model/addressModel');
const categoryRoutes = require('./routes/categoryRoutes');
const subCategoryRoutes = require('./routes/subCategoryRoutes');
const sliderRoutes = require('./routes/sliderRoutes');
const bannerRoutes = require('./routes/bannerRoutes');
const instaFeedRoutes = require('./routes/instaFeedRoutes');
const faqRoutes = require('./routes/faqRoutes');
const aboutRoutes = require('./routes/aboutRoutes');
const homeContentRoutes = require('./routes/homeContentRoutes');
const testimonialRoutes = require('./routes/testimonialRoutes');
const blogRoutes = require('./routes/blogRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const customerRoutes = require('./routes/customerRoutes');
const videoInquiryRoutes = require('./routes/videoInquiryRoutes');
const inquiryRoutes = require('./routes/inquiryRoutes');
const userRoutes = require('./routes/userRoutes');
const addressRoutes = require('./routes/addressRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const http = require('http');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// HTTP + Socket.IO server for realtime updates (clients auto-refresh on data changes).
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] } });

// After any successful mutating request, notify all clients which resource changed
// so they can re-fetch without a manual refresh. Covers add / edit / delete everywhere.
app.use((req, res, next) => {
  res.on('finish', () => {
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method) && res.statusCode < 400) {
      const segs = req.originalUrl.split('?')[0].split('/').filter(Boolean);
      const apiIdx = segs.indexOf('api');
      const resource = apiIdx >= 0 ? segs[apiIdx + 1] : segs[0];
      if (resource) io.emit('data:changed', { resource, method: req.method });
    }
  });
  next();
});

// Serve uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API routes
app.use('/api/categories', categoryRoutes);
app.use('/api/subcategories', subCategoryRoutes);
app.use('/api/sliders', sliderRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/instafeed', instaFeedRoutes);
app.use('/api/faqs', faqRoutes);
app.use('/api/about', aboutRoutes);
app.use('/api/home-content', homeContentRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/videoinquiries', videoInquiryRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/users', userRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/payment', paymentRoutes);

const PORT = process.env.PORT || 5000;

// Verify MySQL database connection & ensure tables on startup
(async () => {
  try {
    await db.query('SELECT 1');
    console.log('✅ MySQL database connected successfully');
    await createCategoriesTable();
    console.log('✅ Categories table ready');
    await createSubCategoriesTable();
    console.log('✅ Subcategories table ready');
    await createSlidersTable();
    console.log('✅ Sliders table ready');
    await createBannersTable();
    console.log('✅ Banners table ready');
    await createInstaFeedTable();
    console.log('✅ Insta feed table ready');
    await createFaqsTable();
    console.log('✅ FAQs table ready');
    await createAboutTable();
    console.log('✅ About page table ready');
    await createHomeContentTable();
    console.log('✅ Home content table ready');
    await createTestimonialsTable();
    console.log('✅ Testimonials table ready');
    await createBlogsTable();
    console.log('✅ Blogs table ready');
    await createProductsTable();
    console.log('✅ Products table ready');
    await createOrdersTable();
    console.log('✅ Orders table ready');
    await createReviewsTable();
    console.log('✅ Reviews table ready');
    await createVideoInquiriesTable();
    console.log('✅ Video inquiries table ready');
    await createInquiriesTable();
    console.log('✅ Contact inquiries table ready');
    await createUsersTable();
    console.log('✅ Users table ready');
    await createAddressesTable();
    console.log('✅ Addresses table ready');
  } catch (err) {
    console.error('❌ MySQL database connection failed:', err.message);
  }
})();

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
