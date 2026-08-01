const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your_super_secret_jwt_key_here', {
    expiresIn: '30d',
  });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post(
  '/register',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('phoneNumber').matches(/^[0-9]{11}$/).withMessage('Please enter a valid 11-digit phone number'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('department').trim().notEmpty().withMessage('Department is required'),
    body('role').isIn(['customer', 'delivery']).withMessage('Invalid role'),
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { fullName, email, phoneNumber, password, department, role, isAvailable } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    // Create new user
    const user = await User.create({
      fullName,
      email,
      phoneNumber,
      password,
      department,
      role: role || 'customer',
      isAvailable: role === 'delivery' ? isAvailable || false : false,
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        department: user.department,
        role: user.role,
        isAvailable: user.isAvailable,
        token: generateToken(user._id),
      },
    });
  })
);

// @route   POST /api/auth/login
// @desc    Login user & get token
// @access  Public
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        department: user.department,
        role: user.role,
        isAvailable: user.isAvailable,
        totalOrdersPicked: user.totalOrdersPicked,
        totalEarnings: user.totalEarnings,
        token: generateToken(user._id),
      },
    });
  })
);

// @route   GET /api/auth/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.json({
    success: true,
    data: {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      department: user.department,
      role: user.role,
      isAvailable: user.isAvailable,
      totalOrdersPicked: user.totalOrdersPicked,
      totalEarnings: user.totalEarnings,
      profileImage: user.profileImage,
      createdAt: user.createdAt,
    },
  });
}));

// @route   PUT /api/auth/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, asyncHandler(async (req, res) => {
  const shouldChangePassword = Boolean(req.body.password);
  const user = await User.findById(req.user._id).select(shouldChangePassword ? '+password' : '-password');

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  user.fullName = req.body.fullName || user.fullName;
  user.phoneNumber = req.body.phoneNumber || user.phoneNumber;
  user.department = req.body.department || user.department;
  
  if (shouldChangePassword) {
    if (!req.body.currentPassword) {
      return res.status(400).json({ success: false, message: 'Current password is required' });
    }

    const passwordMatches = await user.comparePassword(req.body.currentPassword);
    if (!passwordMatches) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = req.body.password;
  }

  const updatedUser = await user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      _id: updatedUser._id,
      fullName: updatedUser.fullName,
      email: updatedUser.email,
      phoneNumber: updatedUser.phoneNumber,
      department: updatedUser.department,
      role: updatedUser.role,
      isAvailable: updatedUser.isAvailable,
    },
  });
}));

// @route   PUT /api/auth/availability
// @desc    Update delivery boy availability
// @access  Private (Delivery only)
router.put('/availability', protect, asyncHandler(async (req, res) => {
  if (req.user.role !== 'delivery') {
    return res.status(403).json({ success: false, message: 'Only delivery boys can update availability' });
  }

  const user = await User.findById(req.user._id);

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  user.isAvailable = req.body.isAvailable;
  await user.save();

  res.json({
    success: true,
    message: 'Availability updated successfully',
    data: {
      isAvailable: user.isAvailable,
    },
  });
}));

module.exports = router;
