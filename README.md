# CampusBites - Campus Food Delivery System

A full-stack food delivery website designed specifically for college environments. Students and teachers can order food from nearby restaurants, and delivery is handled by registered BS students as a part-time job.

## Features

### For Customers (Students/Teachers)
- User registration and login with role-based access
- Browse food menu with categories
- Add items to cart and manage quantities
- Multiple payment options (Cash on Delivery, Easypaisa, JazzCash, Bank Transfer)
- Order tracking and history
- Profile management
- AI Recipe Assistant (Chatbot for student-friendly recipes)

### For Delivery Boys (BS Students)
- Availability toggle (online/offline)
- View available orders in real-time
- Pick orders with one click
- Mark orders as delivered
- Track earnings and completed deliveries
- Order polling every 10 seconds for new orders

### For Admin
- Dashboard with statistics and analytics
- Manage food items (Add, Edit, Delete)
- Manage users (View, Delete)
- Track all orders with filters
- Delivery boy performance reports
- Revenue tracking

## Tech Stack

### Frontend
- HTML5
- CSS3 (Custom CSS with CSS Variables)
- JavaScript (Vanilla JS - No frameworks)
- Font Awesome for icons

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose ODM
- JWT for authentication
- bcryptjs for password hashing

## Project Structure

```
campus-food-delivery/
│
├── /frontend                     # Static frontend files
│   ├── index.html               # Home page
│   ├── login.html               # Login page
│   ├── register.html            # Registration page
│   ├── menu.html                # Food menu page
│   ├── cart.html                # Shopping cart page
│   ├── checkout.html            # Checkout page
│   ├── customer-dashboard.html  # Customer dashboard
│   ├── delivery-dashboard.html  # Delivery boy dashboard
│   ├── admin-panel.html         # Admin panel
│   ├── /css
│   │   ├── style.css            # Global styles
│   │   ├── auth.css             # Authentication styles
│   │   └── dashboard.css        # Dashboard styles
│   ├── /js
│   │   ├── api.js               # API service
│   │   ├── auth.js              # Authentication logic
│   │   ├── cart.js              # Cart management
│   │   ├── catalog.js           # Food catalog rendering
│   │   ├── checkout.js          # Checkout process
│   │   ├── customer.js          # Customer dashboard functions
│   │   ├── delivery.js          # Delivery boy functions
│   │   ├── admin.js             # Admin functions
│   │   ├── realtime.js          # Real-time order updates (SSE)
│   │   └── recipe-assistant.js  # AI Recipe Chatbot logic
│   └── /assets
│       └── /images              # Images and icons
│
├── /backend                      # Node.js server
│   ├── /models
│   │   ├── User.js              # User model
│   │   ├── Food.js              # Food item model
│   │   └── Order.js             # Order model
│   ├── /routes
│   │   ├── authRoutes.js        # Authentication routes
│   │   ├── foodRoutes.js        # Food item routes
│   │   ├── orderRoutes.js       # Order routes
│   │   └── adminRoutes.js       # Admin routes
│   ├── /middleware
│   │   └── auth.js              # JWT middleware
│   ├── /config
│   │   └── db.js                # Database configuration
│   ├── server.js                # Main server file
│   └── package.json
│
├── .env.example                 # Environment variables template
└── README.md                    # This file
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd campus-food-delivery
```

### Step 2: Setup Backend
```bash
cd backend
npm install
```

### Step 3: Configure Environment Variables
Create a `.env` file in the backend directory:
```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:
```env
MONGODB_URI=mongodb://localhost:27017/campus_food_delivery
JWT_SECRET=your_super_secret_jwt_key_here
PORT=5000
NODE_ENV=development
```

### Step 4: Start MongoDB
Make sure MongoDB is running on your system:
```bash
# For Windows (if installed as service)
net start MongoDB

# For macOS/Linux
sudo systemctl start mongod
```

### Step 5: Start the Backend Server
```bash
npm start
# or for development with auto-reload
npm run dev
```

The server will start on `http://localhost:5000`

### Step 6: Setup Frontend
The frontend is static HTML/CSS/JS. You can serve it using any static file server:

**Option 1: Using VS Code Live Server extension**
- Install the "Live Server" extension
- Right-click on `frontend/index.html`
- Select "Open with Live Server"

**Option 2: Using Python (if installed)**
```bash
cd frontend
python -m http.server 3000
```

**Option 3: Using Node.js http-server**
```bash
npm install -g http-server
cd frontend
http-server -p 3000
```

The frontend will be available at `http://localhost:3000`

### Step 7: Create Admin User
To create an admin user, send a POST request to:
```bash
POST http://localhost:5000/api/admin/create-admin
Content-Type: application/json

{
  "fullName": "Admin User",
  "email": "admin@campusbites.com",
  "phoneNumber": "03001234567",
  "password": "admin123",
  "department": "Administration"
}
```

Or use the frontend registration and manually update the user role in MongoDB.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/availability` - Update delivery boy availability

### Food Items
- `GET /api/food` - Get all food items
- `GET /api/food/:id` - Get single food item
- `POST /api/food` - Create food item (Admin)
- `PUT /api/food/:id` - Update food item (Admin)
- `DELETE /api/food/:id` - Delete food item (Admin)

### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/my-orders` - Get customer's orders
- `GET /api/orders/available` - Get available orders (Delivery)
- `GET /api/orders/my-pickups` - Get delivery boy's pickups
- `GET /api/orders/:id` - Get single order by ID
- `GET /api/orders/stream` - Subscribe to real-time order updates (SSE)
- `POST /api/orders` - Create new order
- `PUT /api/orders/:id/pick` - Pick an order (Delivery)
- `PUT /api/orders/:id/deliver` - Mark order as delivered
- `PUT /api/orders/:id/cancel` - Cancel an order
- `PUT /api/orders/:id/payment` - Update payment status (Admin)

### Admin
- `GET /api/admin/dashboard` - Get dashboard statistics
- `GET /api/admin/users` - Get all users
- `GET /api/admin/users/:id` - Get single user details
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/orders` - Get all orders with filters
- `GET /api/admin/delivery-reports` - Get delivery boy reports
- `POST /api/admin/create-admin` - Create admin user

## User Roles

### Customer
- Can browse food menu
- Can add items to cart
- Can place orders
- Can view order history
- Can update profile

### Delivery Boy
- Can toggle availability status
- Can view available orders
- Can pick orders
- Can mark orders as delivered
- Can view earnings and stats

### Admin
- Full access to all features
- Can manage food items
- Can manage users
- Can view all orders
- Can view reports and analytics

## Default Credentials

### Admin
- Email: admin@campusbites.com
- Password: admin123

### Sample Customer
- Email: customer@example.com
- Password: customer123

### Sample Delivery Boy
- Email: delivery@example.com
- Password: delivery123

## Design Guidelines

### Colors
- Primary: `#ff6b35` (Orange)
- Secondary: `#1a1a1a` (Dark)
- Background: `#f5f5f5` (Light Gray)
- Text: `#333333` (Dark Gray)
- Success: `#28a745`
- Danger: `#dc3545`

### Fonts
- Primary: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif

## Browser Support
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License
This project is licensed under the MIT License.

## Support
For support, email support@campusbites.com or contact the development team.

---

**Happy Coding! 🍔🚀**