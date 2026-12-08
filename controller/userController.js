const UserModel = require('../model/userModel');
const nodemailer = require('nodemailer');

const getUsers = async (req, res) => {
  try {
    const data = await UserModel.getAllUsers();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const registerUser = async (req, res) => {
  try {
    const { username, email, phone, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: 'Username, email and password are required' });
    }
    
    // Check if user already exists
    const existing = await UserModel.getUserByEmail(email);
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email is already registered' });
    }

    const data = await UserModel.createUser(username, email, phone, password);
    res.status(201).json({ success: true, message: 'User registered successfully', data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await UserModel.getUserByEmail(email);
    if (!user) {
      return res.status(400).json({ success: false, message: "No user found. Don't have an account? Please sign up first." });
    }

    if (user.password !== password) {
      return res.status(400).json({ success: false, message: 'Incorrect password.' });
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        phone: user.phone || ''
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getUserData = async (req, res) => {
  try {
    const user = await UserModel.getUserByEmail(req.params.email);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const cart = typeof user.cart === 'string' ? JSON.parse(user.cart) : (user.cart || []);
    const wishlist = typeof user.wishlist === 'string' ? JSON.parse(user.wishlist) : (user.wishlist || []);
    res.json({ success: true, cart, wishlist });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const saveUserData = async (req, res) => {
  try {
    const { email } = req.params;
    const { cart, wishlist } = req.body;
    await UserModel.updateUserCartAndWishlist(email, cart || [], wishlist || []);
    res.json({ success: true, message: 'User data saved successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const sendOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Email and OTP are required' });
    }

    // Fallback if EMAIL_USER is not configured or is default placeholder
    if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your-email@gmail.com') {
      console.log(`\n🔑 [SIMULATED OTP] Sent to: ${email} -> OTP: ${otp}\n`);
      return res.json({
        success: true,
        message: 'OTP sent (simulated). Please check the backend terminal/console for the OTP code!'
      });
    }

    const transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Jay Ambaji Admin Password Reset OTP',
      text: `Your OTP for resetting the admin password is: ${otp}`,
      html: `<h3>Jay Ambaji Admin Password Reset</h3><p>Your OTP for resetting the admin password is: <strong>${otp}</strong></p>`
    };

    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: 'OTP sent successfully' });
  } catch (err) {
    console.error('Error sending OTP email, falling back to simulated console logs:', err);
    console.log(`\n🔑 [SIMULATED OTP - SMTP FALLBACK] Sent to: ${email} -> OTP: ${otp}\n`);
    res.json({
      success: true,
      message: `Failed to send real email (${err.message}). Simulated OTP is shown in your backend terminal: ${otp}`
    });
  }
};

module.exports = {
  getUsers,
  registerUser,
  loginUser,
  getUserData,
  saveUserData,
  sendOtp,
};
