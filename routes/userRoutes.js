const express = require('express');
const router = express.Router();
const { getUsers, registerUser, loginUser, getUserData, saveUserData, sendOtp } = require('../controller/userController');

router.get('/', getUsers);
router.post('/', registerUser);
router.post('/login', loginUser);
router.get('/:email/data', getUserData);
router.post('/:email/data', saveUserData);
router.post('/send-otp', sendOtp);

module.exports = router;
