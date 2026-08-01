const express = require('express');
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const User = require('../models/User');
const Food = require('../models/Food');
const { protect, adminOnly, deliveryOnly, customerOnly } = require('../middleware/auth');
const { publishOrderEvent, subscribeToOrderEvents } = require('../utils/orderEvents');

const router = express.Router();
const DELIVERY_FEE = 50;

const populateOrderById = (orderId) => Order.findById(orderId)
  .populate('customer', 'fullName email phoneNumber department')
  .populate('deliveryBoy', 'fullName phoneNumber department')
  .populate('items.food', 'name image price');

const buildOrderItems = async (requestedItems = []) => {
  const foodIds = requestedItems.map(item => item.food).filter(Boolean);

  if (foodIds.length !== requestedItems.length) {
    throw new Error('Each order item must include a valid food reference');
  }

  const foods = await Food.find({
    _id: { $in: foodIds },
    isAvailable: true,
  });

  const foodMap = new Map(foods.map(food => [food._id.toString(), food]));
  const normalizedItems = [];
  const quantityByFoodId = new Map();
  let subtotal = 0;

  for (const item of requestedItems) {
    const quantity = Number(item.quantity);
    const food = foodMap.get(item.food.toString());

    if (!food) {
      throw new Error('One or more selected food items are unavailable');
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error('Each order item must have a valid quantity');
    }

    normalizedItems.push({
      food: food._id,
      name: food.name,
      price: food.price,
      quantity,
      image: food.image,
    });

    subtotal += food.price * quantity;
    quantityByFoodId.set(food._id.toString(), (quantityByFoodId.get(food._id.toString()) || 0) + quantity);
  }

  return {
    normalizedItems,
    subtotal,
    quantityByFoodId,
  };
};

// @route   GET /api/orders
// @desc    Get all orders (Admin: all, Customer: own, Delivery: available/picked)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    } else if (req.user.role === 'delivery') {
      // Delivery boys see pending orders OR their picked orders
      query = {
        $or: [
          { status: 'pending' },
          { deliveryBoy: req.user._id }
        ]
      };
    }
    // Admin sees all orders (no filter)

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
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/orders/stream
// @desc    Subscribe to order updates
// @access  Private
router.get('/stream', protect, (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  if (typeof res.flushHeaders === 'function') {
    res.flushHeaders();
  }

  const cleanup = subscribeToOrderEvents(req.user, res);

  req.on('close', cleanup);
});

// @route   GET /api/orders/my-orders
// @desc    Get customer's own orders
// @access  Private (Customer)
router.get('/my-orders', protect, customerOnly, async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate('deliveryBoy', 'fullName phoneNumber')
      .populate('items.food', 'name image')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error('Get my orders error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/orders/available
// @desc    Get available orders for delivery boys
// @access  Private (Delivery)
router.get('/available', protect, deliveryOnly, async (req, res) => {
  try {
    const orders = await Order.find({ status: 'pending' })
      .populate('customer', 'fullName phoneNumber')
      .populate('items.food', 'name image price')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error('Get available orders error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/orders/my-pickups
// @desc    Get delivery boy's picked orders
// @access  Private (Delivery)
router.get('/my-pickups', protect, deliveryOnly, async (req, res) => {
  try {
    const orders = await Order.find({ 
      deliveryBoy: req.user._id,
      status: { $in: ['picked', 'delivered'] }
    })
      .populate('customer', 'fullName phoneNumber')
      .populate('items.food', 'name image price')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error('Get my pickups error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'fullName email phoneNumber department')
      .populate('deliveryBoy', 'fullName phoneNumber department')
      .populate('items.food', 'name image price');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check authorization
    if (req.user.role === 'customer' && order.customer._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/orders
// @desc    Create new order
// @access  Private (Customer)
router.post(
  '/',
  protect,
  customerOnly,
  [
    body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
    body('items.*.food').notEmpty().withMessage('Each item must include a food item'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Each item must include a valid quantity'),
    body('deliveryAddress').trim().notEmpty().withMessage('Delivery address is required'),
    body('paymentMethod').isIn(['cash', 'easypaisa', 'jazzcash', 'bank_transfer']).withMessage('Invalid payment method'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const { items, deliveryAddress, paymentMethod, bankName, notes } = req.body;
      const { normalizedItems, subtotal, quantityByFoodId } = await buildOrderItems(items);

      const deliveryFee = DELIVERY_FEE;
      const totalAmount = subtotal + deliveryFee;

      const order = await Order.create({
        customer: req.user._id,
        customerName: req.user.fullName,
        customerPhone: req.user.phoneNumber,
        customerDepartment: req.user.department,
        deliveryAddress,
        items: normalizedItems,
        totalAmount,
        deliveryFee,
        paymentMethod,
        bankName: bankName || '',
        notes: notes || '',
        paymentStatus: paymentMethod === 'cash' ? 'pending' : 'pending',
      });

      const foodUpdates = Array.from(quantityByFoodId.entries()).map(([foodId, quantity]) => ({
        updateOne: {
          filter: { _id: foodId },
          update: { $inc: { totalOrders: quantity } },
        },
      }));

      if (foodUpdates.length > 0) {
        await Food.bulkWrite(foodUpdates);
      }

      const populatedOrder = await populateOrderById(order._id);
      publishOrderEvent('created', populatedOrder);

      res.status(201).json({
        success: true,
        message: 'Order placed successfully',
        data: populatedOrder,
      });
    } catch (error) {
      console.error('Create order error:', error);
      const message = error.message && error.message !== 'Server error' ? error.message : 'Server error';
      res.status(message === 'Server error' ? 500 : 400).json({ success: false, message });
    }
  }
);

// @route   PUT /api/orders/:id/pick
// @desc    Pick an order (Delivery boy)
// @access  Private (Delivery)
router.put('/:id/pick', protect, deliveryOnly, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Order is no longer available' });
    }

    // Check if delivery boy is available
    const deliveryBoy = await User.findById(req.user._id);
    if (!deliveryBoy.isAvailable) {
      return res.status(400).json({ success: false, message: 'You must be available to pick orders' });
    }

    // Assign order to delivery boy
    order.status = 'picked';
    order.deliveryBoy = req.user._id;
    order.deliveryBoyName = req.user.fullName;
    order.pickedAt = new Date();
    order.updatedAt = new Date();
    await order.save();

    const populatedOrder = await populateOrderById(order._id);
    publishOrderEvent('picked', populatedOrder);

    res.json({
      success: true,
      message: 'Order picked successfully',
      data: populatedOrder,
    });
  } catch (error) {
    console.error('Pick order error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/deliver
// @desc    Mark order as delivered
// @access  Private (Delivery)
router.put('/:id/deliver', protect, deliveryOnly, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.deliveryBoy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to deliver this order' });
    }

    if (order.status !== 'picked') {
      return res.status(400).json({ success: false, message: 'Order must be picked first' });
    }

    order.status = 'delivered';
    order.deliveredAt = new Date();
    order.updatedAt = new Date();
    if (order.paymentMethod === 'cash') {
      order.paymentStatus = 'completed';
    }
    await order.save();

    // Update delivery boy stats when order is marked as delivered
    const deliveryBoy = await User.findById(req.user._id);
    if (deliveryBoy) {
      deliveryBoy.totalOrdersPicked += 1;
      deliveryBoy.totalEarnings += DELIVERY_FEE;
      await deliveryBoy.save();
    }

    const populatedOrder = await populateOrderById(order._id);
    publishOrderEvent('delivered', populatedOrder);

    res.json({
      success: true,
      message: 'Order marked as delivered',
      data: populatedOrder,
    });
  } catch (error) {
    console.error('Deliver order error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/cancel
// @desc    Cancel an order
// @access  Private (Customer or Admin)
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Only customer who placed order or admin can cancel
    if (req.user.role === 'customer' && order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this order' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Cannot cancel order that is already picked or delivered' });
    }

    order.status = 'cancelled';
    order.updatedAt = new Date();
    await order.save();
    const populatedOrder = await populateOrderById(order._id);
    publishOrderEvent('cancelled', populatedOrder);

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: populatedOrder,
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/payment
// @desc    Update payment status (Admin only)
// @access  Private/Admin
router.put('/:id/payment', protect, adminOnly, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.paymentStatus = req.body.paymentStatus || 'completed';
    order.updatedAt = new Date();
    await order.save();
    const populatedOrder = await populateOrderById(order._id);
    publishOrderEvent('payment-updated', populatedOrder);

    res.json({
      success: true,
      message: 'Payment status updated',
      data: populatedOrder,
    });
  } catch (error) {
    console.error('Update payment error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
