const Food = require('../models/Food');
const User = require('../models/User');

const demoUsers = [
  {
    fullName: 'Campus Admin',
    email: 'admin@campusbites.com',
    phoneNumber: '03001234567',
    password: 'admin123',
    department: 'Administration',
    role: 'admin',
  },
  {
    fullName: 'Ali Customer',
    email: 'customer@example.com',
    phoneNumber: '03001234568',
    password: 'customer123',
    department: 'Computer Science',
    role: 'customer',
  },
  {
    fullName: 'Usman Delivery',
    email: 'delivery@example.com',
    phoneNumber: '03001234569',
    password: 'delivery123',
    department: 'Software Engineering',
    role: 'delivery',
    isAvailable: true,
  },
];

const demoFoods = [
  {
    name: 'Chicken Biryani',
    description: 'Fragrant basmati rice with tender chicken and campus-style spices.',
    price: 250,
    image: 'assets/images/food/biryani.jpg',
    category: 'lunch',
    preparationTime: 25,
    rating: 4.8,
    totalOrders: 18,
  },
  {
    name: 'Beef Burger',
    description: 'Juicy beef burger with lettuce, tomato, and house sauce.',
    price: 350,
    image: 'assets/images/food/burger.jpg',
    category: 'lunch',
    preparationTime: 20,
    rating: 4.6,
    totalOrders: 14,
  },
  {
    name: 'Chicken Pizza',
    description: 'Cheesy chicken pizza loaded with peppers and olives.',
    price: 599,
    image: 'assets/images/food/pizza.jpg',
    category: 'dinner',
    preparationTime: 30,
    rating: 4.7,
    totalOrders: 11,
  },
  {
    name: 'Chicken Roll',
    description: 'Spicy chicken roll wrapped in soft paratha with chutney.',
    price: 180,
    image: 'assets/images/food/roll.jpg',
    category: 'snacks',
    preparationTime: 15,
    rating: 4.5,
    totalOrders: 9,
  },
  {
    name: 'Club Sandwich',
    description: 'Triple-layer sandwich with chicken, egg, and fresh vegetables.',
    price: 220,
    image: 'assets/images/food/sandwich.jpg',
    category: 'breakfast',
    preparationTime: 15,
    rating: 4.4,
    totalOrders: 8,
  },
  {
    name: 'French Fries',
    description: 'Crispy golden fries served hot with signature seasoning.',
    price: 120,
    image: 'assets/images/food/fries.jpg',
    category: 'snacks',
    preparationTime: 10,
    rating: 4.3,
    totalOrders: 10,
  },
  {
    name: 'Chicken Shawarma',
    description: 'Fresh shawarma with marinated chicken and garlic sauce.',
    price: 200,
    image: 'assets/images/food/shawarma.jpg',
    category: 'snacks',
    preparationTime: 15,
    rating: 4.6,
    totalOrders: 12,
  },
  {
    name: 'Fresh Orange Juice',
    description: 'Freshly squeezed orange juice served chilled.',
    price: 150,
    image: 'assets/images/food/juice.jpg',
    category: 'beverages',
    preparationTime: 5,
    rating: 4.2,
    totalOrders: 6,
  },
];

const ensureDemoUsers = async () => {
  for (const demoUser of demoUsers) {
    const existingUser = await User.findOne({ email: demoUser.email }).select('+password');
    if (!existingUser) {
      await User.create(demoUser);
      console.log(`Seeded user: ${demoUser.email} / ${demoUser.password}`);
      continue;
    }

    existingUser.fullName = demoUser.fullName;
    existingUser.phoneNumber = demoUser.phoneNumber;
    existingUser.department = demoUser.department;
    existingUser.role = demoUser.role;
    existingUser.isAvailable = Boolean(demoUser.isAvailable);
    existingUser.password = demoUser.password;
    await existingUser.save();
    console.log(`Synced demo user credentials for: ${demoUser.email}`);
  }
};

const ensureDemoFoods = async () => {
  const foodCount = await Food.countDocuments();
  if (foodCount === 0) {
    await Food.insertMany(demoFoods);
    console.log(`Seeded ${demoFoods.length} demo food items.`);
  }
};

const bootstrapData = async () => {
  await ensureDemoUsers();
  await ensureDemoFoods();
};

module.exports = bootstrapData;
