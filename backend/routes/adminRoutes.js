const express = require('express');
const User = require('../models/User');
const Order = require('../models/Order');
const Food = require('../models/Food');
const { protect, adminOnly } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

// @route   GET /api/admin/dashboard
// @desc    Get dashboard statistics
// @access  Private/Admin
router.get('/dashboard', protect, adminOnly, asyncHandler(async (req, res) => {
  // Get counts in parallel for better performance
  const [totalUsers, totalDeliveryBoys, totalFoodItems, totalOrders] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'delivery' }),
    Food.countDocuments(),
    Order.countDocuments(),
  ]);
  
  // Get order statistics in parallel
  const [pendingOrders, pickedOrders, deliveredOrders, cancelledOrders] = await Promise.all([
    Order.countDocuments({ status: 'pending' }),
    Order.countDocuments({ status: 'picked' }),
    Order.countDocuments({ status: 'delivered' }),
    Order.countDocuments({ status: 'cancelled' }),
  ]);
  
  // Calculate total revenue
  const revenueResult = await Order.aggregate([
    { $match: { status: 'delivered' } },
    { $group: { _id: null, total: { $sum: '$totalAmount' } } }
  ]);
  const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

  // Get recent orders
  const recentOrders = await Order.find()
    .populate('customer', 'fullName')
    .populate('deliveryBoy', 'fullName')
    .sort({ createdAt: -1 })
    .limit(10);

  // Get popular food items
  const popularFood = await Food.find()
    .sort({ totalOrders: -1 })
    .limit(5);

  res.json({
    success: true,
    data: {
      counts: {
        totalUsers,
        totalDeliveryBoys,
        totalFoodItems,
        totalOrders,
      },
      orders: {
        pending: pendingOrders,
        picked: pickedOrders,
        delivered: deliveredOrders,
        cancelled: cancelledOrders,
      },
      totalRevenue,
      recentOrders,
      popularFood,
    },
  });
}));

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private/Admin
router.get('/users', protect, adminOnly, asyncHandler(async (req, res) => {
  const { role } = req.query;
  let query = {};
  
  if (role) {
    query.role = role;
  } else {
    query.role = { $in: ['customer', 'delivery'] };
  }

  const users = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: users.length,
    data: users,
  });
}));

// @route   GET /api/admin/users/:id
// @desc    Get single user details
// @access  Private/Admin
router.get('/users/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  // Get user's order history
  let orderHistory = [];
  if (user.role === 'customer') {
    orderHistory = await Order.find({ customer: user._id })
      .populate('items.food', 'name')
      .sort({ createdAt: -1 });
  } else if (user.role === 'delivery') {
    orderHistory = await Order.find({ deliveryBoy: user._id })
      .populate('items.food', 'name')
      .sort({ createdAt: -1 });
  }

  res.json({
    success: true,
    data: {
      user,
      orderHistory,
    },
  });
}));

// @route   DELETE /api/admin/users/:id
// @desc    Delete a user
// @access  Private/Admin
router.delete('/users/:id', protect, adminOnly, asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  // Prevent deleting admin users
  if (user.role === 'admin') {
    return res.status(403).json({ success: false, message: 'Cannot delete admin users' });
  }

  await user.deleteOne();

  res.json({
    success: true,
    message: 'User deleted successfully',
  });
}));

// @route   GET /api/admin/orders
// @desc    Get all orders with filters
// @access  Private/Admin
router.get('/orders', protect, adminOnly, asyncHandler(async (req, res) => {
  const { status, paymentStatus, startDate, endDate } = req.query;
  let query = {};

  if (status && status !== 'all') {
    query.status = status;
  }

  if (paymentStatus && paymentStatus !== 'all') {
    query.paymentStatus = paymentStatus;
  }

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) {
      query.createdAt.$gte = new Date(startDate);
    }
    if (endDate) {
      query.createdAt.$lte = new Date(endDate);
    }
  }

  const orders = await Order.find(query)
    .populate('customer', 'fullName email phoneNumber')
    .populate('deliveryBoy', 'fullName phoneNumber')
    .populate('items.food', 'name image')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: orders.length,
    data: orders,
  });
}));

// @route   GET /api/admin/delivery-reports
// @desc    Get delivery boy performance reports
// @access  Private/Admin
router.get('/delivery-reports', protect, adminOnly, asyncHandler(async (req, res) => {
  const deliveryBoys = await User.find({ role: 'delivery' })
    .select('-password')
    .sort({ totalOrdersPicked: -1 });

  // Get detailed stats for each delivery boy
  const reports = await Promise.all(
    deliveryBoys.map(async (boy) => {
      const [deliveredOrders, pickedOrders] = await Promise.all([
        Order.countDocuments({ deliveryBoy: boy._id, status: 'delivered' }),
        Order.countDocuments({ deliveryBoy: boy._id, status: 'picked' }),
      ]);

      return {
        _id: boy._id,
        fullName: boy.fullName,
        email: boy.email,
        phoneNumber: boy.phoneNumber,
        department: boy.department,
        isAvailable: boy.isAvailable,
        totalOrdersPicked: boy.totalOrdersPicked,
        totalEarnings: boy.totalEarnings,
        deliveredOrders,
        pickedOrders,
        joinedDate: boy.createdAt,
      };
    })
  );

  res.json({
    success: true,
    count: reports.length,
    data: reports,
  });
}));

// @route   POST /api/admin/create-admin
// @desc    Create admin user (secured with secret or check if no admin exists)
// @access  Public
router.post('/create-admin', asyncHandler(async (req, res) => {
  // Logic: Only allow creation if no admin exists OR if a special secret is provided
  const adminCount = await User.countDocuments({ role: 'admin' });
  
  if (adminCount > 0 && req.body.adminSecret !== process.env.ADMIN_CREATION_SECRET) {
    return res.status(403).json({ 
      success: false, 
      message: 'Admin already exists. Use super-admin secret to create more admins.' 
    });
  }

  const { fullName, email, phoneNumber, password, department } = req.body;

  const adminExists = await User.findOne({ email });
  if (adminExists) {
    return res.status(400).json({ success: false, message: 'User already exists' });
  }

  const admin = await User.create({
    fullName,
    email,
    phoneNumber,
    password,
    department,
    role: 'admin',
  });

  res.status(201).json({
    success: true,
    message: 'Admin created successfully',
    data: {
      _id: admin._id,
      fullName: admin.fullName,
      email: admin.email,
      role: admin.role,
    },
  });
}));

module.exports = router;