// One-off dummy data seeder. Run with: node seed.js
// Safe to re-run: each section skips itself if that table already has rows.
require('dotenv').config();
const db = require('./config/db');

const { createCategoriesTable, getAllCategories, createCategory } = require('./model/categoryModel');
const { createSubCategoriesTable, getAllSubCategories, createSubCategory } = require('./model/subCategoryModel');
const { createProductsTable, getAllProducts, createProduct } = require('./model/productModel');
const { createUsersTable, getAllUsers, createUser } = require('./model/userModel');
const { createAddressesTable, replaceAddressesForOwner } = require('./model/addressModel');
const { createOrdersTable, getAllOrders, createOrder } = require('./model/orderModel');
const { createReviewsTable, getAllReviews, createReview } = require('./model/reviewModel');

const img = (seed) => `https://picsum.photos/seed/${seed}/600/700`;

async function seedCategories() {
  const existing = await getAllCategories();
  if (existing.length > 0) {
    console.log(`Categories: ${existing.length} already exist, skipping.`);
    return existing;
  }
  const names = ['Sarees', 'Lehengas', 'Kurtis', 'Dress Materials'];
  const created = [];
  for (const name of names) {
    created.push(await createCategory(name, img(`cat-${name}`)));
  }
  console.log(`Categories: created ${created.length}.`);
  return created;
}

async function seedSubCategories(categories) {
  const { data: existing } = await getAllSubCategories();
  if (existing.length > 0) {
    console.log(`Subcategories: ${existing.length} already exist, skipping.`);
    return existing;
  }
  const map = {
    Sarees: ['Silk Sarees', 'Cotton Sarees'],
    Lehengas: ['Bridal Lehengas', 'Party Wear Lehengas'],
    Kurtis: ['Printed Kurtis', 'Embroidered Kurtis'],
    'Dress Materials': ['Cotton Dress Material', 'Silk Dress Material'],
  };
  const created = [];
  for (const cat of categories) {
    const subs = map[cat.name] || [];
    for (const sub of subs) {
      created.push(await createSubCategory(sub, cat.name, img(`sub-${sub}`), 1));
    }
  }
  console.log(`Subcategories: created ${created.length}.`);
  return created;
}

async function seedProducts(categories, subCategories) {
  const { totalCount } = await getAllProducts();
  if (totalCount > 0) {
    console.log(`Products: ${totalCount} already exist, skipping.`);
    return getAllProducts().then((r) => r.data);
  }
  const created = [];
  let i = 0;
  for (const sub of subCategories) {
    i++;
    created.push(
      await createProduct({
        name: `${sub.name} Design ${i}`,
        price: String(1500 + i * 300),
        comparePrice: String(1999 + i * 300),
        category: sub.parentCategory,
        subCategory: sub.name,
        description: `Elegant ${sub.name.toLowerCase()} crafted with premium fabric, perfect for festive and special occasions.`,
        countryOfOrigin: 'India',
        colors: ['Red', 'Maroon', 'Gold'],
        sizes: ['S', 'M', 'L', 'XL'],
        image: img(`prod-${i}`),
        subImages: [img(`prod-${i}-b`), img(`prod-${i}-c`)],
        status: 'Active',
        isBestSeller: i % 3 === 0,
        rating: (4 + (i % 2) * 0.5).toFixed(1),
        sku: `JA-${1000 + i}`,
      })
    );
  }
  console.log(`Products: created ${created.length}.`);
  return created;
}

async function seedUsers() {
  const existing = await getAllUsers();
  if (existing.length > 0) {
    console.log(`Users: ${existing.length} already exist, skipping.`);
    return existing;
  }
  const dummyUsers = [
    { username: 'Priya Sharma', email: 'priya.sharma@example.com', phone: '9876500001', password: 'Test@1234' },
    { username: 'Rahul Mehta', email: 'rahul.mehta@example.com', phone: '9876500002', password: 'Test@1234' },
    { username: 'Anjali Patel', email: 'anjali.patel@example.com', phone: '9876500003', password: 'Test@1234' },
    { username: 'Vikram Shah', email: 'vikram.shah@example.com', phone: '9876500004', password: 'Test@1234' },
    { username: 'Neha Joshi', email: 'neha.joshi@example.com', phone: '9876500005', password: 'Test@1234' },
  ];
  const created = [];
  for (const u of dummyUsers) {
    created.push(await createUser(u.username, u.email, u.phone, u.password));
  }
  console.log(`Users: created ${created.length}. (password for all: Test@1234)`);
  return created.map((c, idx) => ({ ...c, password: dummyUsers[idx].password }));
}

async function seedAddresses(users) {
  const cities = [
    { city: 'Ahmedabad', state: 'Gujarat', pincode: '380001' },
    { city: 'Surat', state: 'Gujarat', pincode: '395003' },
    { city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
    { city: 'Pune', state: 'Maharashtra', pincode: '411001' },
    { city: 'Rajkot', state: 'Gujarat', pincode: '360001' },
  ];
  for (let i = 0; i < users.length; i++) {
    const u = users[i];
    const c = cities[i % cities.length];
    await replaceAddressesForOwner(u.email, [
      {
        name: u.username,
        phone: u.phone,
        flat: `Flat ${100 + i}, Shree Apartments`,
        address: `${i + 1} MG Road`,
        landmark: 'Near City Mall',
        country: 'India',
        state: c.state,
        pincode: c.pincode,
        area: 'Central Area',
        city: c.city,
        email: u.email,
        addressType: i % 2 === 0 ? 'Home' : 'Work',
      },
    ]);
  }
  console.log(`Addresses: seeded 1 each for ${users.length} users.`);
}

async function seedOrders(users, products) {
  const existing = await getAllOrders();
  if (existing.length > 0) {
    console.log(`Orders: ${existing.length} already exist, skipping.`);
    return existing;
  }
  const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered'];
  const created = [];
  for (let i = 0; i < 5 && i < users.length; i++) {
    const u = users[i];
    const p = products[i % products.length];
    const qty = 1 + (i % 3);
    const subtotal = Number(p.price) * qty;
    created.push(
      await createOrder({
        orderId: `ORD${Date.now()}${i}`,
        customer: u.username,
        email: u.email,
        phone: u.phone,
        orderDate: new Date().toISOString().split('T')[0],
        subtotal,
        status: statuses[i % statuses.length],
        paymentStatus: 'Paid',
        items: [
          {
            productId: p.id,
            name: p.name,
            price: p.price,
            quantity: qty,
            image: p.image,
          },
        ],
        shippingDetails: {
          name: u.username,
          email: u.email,
          phone: u.phone,
          address: `${i + 1} MG Road`,
          city: 'Ahmedabad',
          state: 'Gujarat',
          pincode: '380001',
        },
      })
    );
  }
  console.log(`Orders: created ${created.length}.`);
  return created;
}

async function seedReviews(users, products) {
  const { totalCount } = await getAllReviews();
  if (totalCount > 0) {
    console.log(`Reviews: ${totalCount} already exist, skipping.`);
    return;
  }
  const comments = [
    'Beautiful fabric and stitching quality, loved it!',
    'Exactly as shown in the pictures. Fast delivery too.',
    'Good product but sizing runs slightly small.',
    'Amazing colors, got so many compliments.',
    'Great value for the price, will order again.',
  ];
  let created = 0;
  for (let i = 0; i < 5 && i < users.length; i++) {
    const u = users[i];
    const p = products[i % products.length];
    await createReview({
      productId: p.id,
      productName: p.name,
      productImage: p.image,
      customerName: u.username,
      customerEmail: u.email,
      rating: 4 + (i % 2),
      title: 'Great purchase',
      comment: comments[i % comments.length],
      date: new Date().toISOString().split('T')[0],
      status: 'Approved',
    });
    created++;
  }
  console.log(`Reviews: created ${created}.`);
}

(async () => {
  try {
    await db.query('SELECT 1');
    console.log('Connected to MySQL. Ensuring tables exist...');
    await createCategoriesTable();
    await createSubCategoriesTable();
    await createProductsTable();
    await createUsersTable();
    await createAddressesTable();
    await createOrdersTable();
    await createReviewsTable();

    console.log('\nSeeding dummy data...\n');
    const categories = await seedCategories();
    const subCategories = await seedSubCategories(categories);
    const products = await seedProducts(categories, subCategories);
    const users = await seedUsers();
    await seedAddresses(users);
    await seedOrders(users, products);
    await seedReviews(users, products);

    console.log('\nDone. Dummy customer login (any of the seeded users): priya.sharma@example.com / Test@1234');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
})();
