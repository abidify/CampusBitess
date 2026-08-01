const express = require('express');
const { body, validationResult } = require('express-validator');
const Food = require('../models/Food');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/food
// @desc    Get all food items
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, search, available } = req.query;
    let query = {};

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    if (available === 'true') {
      query.isAvailable = true;
    }

    const foods = await Food.find(query).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: foods.length,
      data: foods,
    });
  } catch (error) {
    console.error('Get foods error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   GET /api/food/:id
// @desc    Get single food item
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (food) {
      res.json({
        success: true,
        data: food,
      });
    } else {
      res.status(404).json({ success: false, message: 'Food item not found' });
    }
  } catch (error) {
    console.error('Get food error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   POST /api/food
// @desc    Create new food item (Admin only)
// @access  Private/Admin
router.post(
  '/',
  protect,
  adminOnly,
  [
    body('name').trim().notEmpty().withMessage('Food name is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('image').trim().notEmpty().withMessage('Image URL is required'),
    body('category').isIn(['breakfast', 'lunch', 'dinner', 'snacks', 'beverages', 'desserts']).withMessage('Invalid category'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const { name, description, price, image, category, preparationTime, isAvailable } = req.body;

      const food = await Food.create({
        name,
        description,
        price,
        image,
        category,
        preparationTime: preparationTime || 20,
        isAvailable: isAvailable !== undefined ? isAvailable : true,
      });

      res.status(201).json({
        success: true,
        message: 'Food item created successfully',
        data: food,
      });
    } catch (error) {
      console.error('Create food error:', error);
      res.status(500).json({ success: false, message: 'Server error' });
    }
  }
);

// @route   PUT /api/food/:id
// @desc    Update food item (Admin only)
// @access  Private/Admin
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (food) {
      food.name = req.body.name || food.name;
      food.description = req.body.description || food.description;
      food.price = req.body.price !== undefined ? req.body.price : food.price;
      food.image = req.body.image || food.image;
      food.category = req.body.category || food.category;
      food.preparationTime = req.body.preparationTime || food.preparationTime;
      food.isAvailable = req.body.isAvailable !== undefined ? req.body.isAvailable : food.isAvailable;
      food.updatedAt = Date.now();

      const updatedFood = await food.save();

      res.json({
        success: true,
        message: 'Food item updated successfully',
        data: updatedFood,
      });
    } else {
      res.status(404).json({ success: false, message: 'Food item not found' });
    }
  } catch (error) {
    console.error('Update food error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   DELETE /api/food/:id
// @desc    Delete food item (Admin only)
// @access  Private/Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);

    if (food) {
      await food.deleteOne();
      res.json({
        success: true,
        message: 'Food item deleted successfully',
      });
    } else {
      res.status(404).json({ success: false, message: 'Food item not found' });
    }
  } catch (error) {
    console.error('Delete food error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;