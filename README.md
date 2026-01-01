# Vyon London Restaurant

Premium food delivery website for Vyon London, featuring authentic Sri Lankan and International cuisine from Alhambra and Gardenia restaurants.

## Table of Contents
- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Installation](#installation)
- [Usage](#usage)
- [Default Admin Account](#default-admin-account)
- [Database Schema](#database-schema)
- [Restaurant Information](#restaurant-information)

---

## Project Overview

Vyon London is a premium food delivery platform that combines authentic Sri Lankan cuisine with international flavors. The application features a modern, responsive dark-themed UI with advanced filtering capabilities, real-time order tracking, and comprehensive user management including customer, rider, and admin roles.

---

## Features

### For Customers

#### 🏠 **Home Page (index.html)**
- **Hero Section** with auto-sliding background images (3-second rotation)
- **Interactive Category Pills** for filtering dishes
- **Featured Dishes** display with rating stars, tags
- **Statistics Display**: 50+ Signature Dishes, 15 Expert Chefs, 10K+ Happy Customers
- **Customer Testimonials** and **Newsletter Subscription**

#### 🎮 **Games & Rewards (games.html)**
- **Gamification**: Logged-in customers can play mini-games to win 5% discount promo codes.
- **Spin the Wheel, Memory Match, Lucky Scratch**
- **Dynamic Promo Codes**: Apply winning promo codes at checkout for a 5% discount.

#### 🔍 **Full Menu (fullmenu.html)**
- **Advanced Filtering System**: Category, Price range slider, Minimum rating, Dietary preferences
- **Search Functionality** and **Sorting Options**

#### 🛒 **Shopping Cart**
- **Persistent Cart** using localStorage and Database syncing
- **Quantity Controls** and **Item Removal**

#### 💳 **Checkout Process (checkout.html)**
- **Multi-step Checkout Form** with delivery location map
- **Order Summary** with individual item checkboxes
- **Payment Tabs**: Visa, Mastercard, PayPal, Amex, Cash on Delivery
- **Promo Code Application** for 5% discounts won from the Games section.
- **Automated Email Notifications**: Order confirmations and delivery alerts sent automatically via Nodemailer.

#### 👤 **User Authentication & OTP Registration (authpage.html)**
- **Secure Registration** with automated 6-digit OTP email verification via Nodemailer.
- **Role-based Authentication**: Customers, Riders, and Admins are seamlessly redirected to their respective dashboards.

#### 👤 **User Profile (profile.html) & My Orders (myorder.html)**
- **Profile Information Management** including photo upload
- **Order History** with detailed status tracking

#### 🚚 **Order Tracking (track.html)**
- **Live Map Tracking** (Leaflet.js with OpenStreetMap)
- **Status Timeline** and **ETA Countdown**

---

### For Riders

#### 🛵 **Careers Page (career.html)**
- **Rider Application System**: Fill out a comprehensive application, submit required documents (photos, police report), and specify available times.

#### 📱 **Rider Dashboard (rider-dashboard.html)**
- **Overview**: Check earnings, completed deliveries, and current rating.
- **Delivery Requests**: Accept new delivery orders assigned by the admin.
- **Active Delivery**: Track current delivery progress and mark as delivered.
- **Earnings & Salary**: View monthly salary generated automatically.

---

### For Admins

#### 📊 **Admin Dashboard (admin.html)**
- **Statistics Overview**: Total Orders, Revenue, Total Customers, Active Foods.
- **Order Management**: Assign riders, update order statuses, and track active deliveries.
- **Rider Approvals**: Review rider applications, view uploaded documents, and approve/reject applications. Upon approval, an email is automatically sent to the rider with their temporary password and login instructions.
- **Menu Management**: Full CRUD capabilities for menu items.
- **Employees Management**: Add/remove employees and set hourly rates.
- **Attendance & Salary Management**: Track employee sign-ins, calculate monthly salary based on hourly rate.
- **Sales Analysis**: View graphical charts of monthly top-selling food items and total revenue.

---

## Tech Stack

### Frontend
- **HTML5, Tailwind CSS, Font Awesome**
- **GSAP** (Animations)
- **Leaflet.js** (Interactive maps)
- **Chart.js** (Data visualization)

### Backend
- **Node.js, Express.js**
- **better-sqlite3** (SQLite database)
- **Multer** (File uploads)
- **Nodemailer** (Automated Emailing System)

---

## Project Structure

```
Vyon London Resturant/
├── server.js                          # Main Express server entry point
├── database.sqlite                    # SQLite database file
├── package.json                         # Project dependencies
├── Frontend/                          # All frontend HTML files
│   ├── index.html                       # Home page
│   ├── games.html                       # Games & Rewards
│   ├── career.html                      # Rider Applications
│   ├── rider-dashboard.html             # Rider Dashboard
│   ├── fullmenu.html                    # Full menu with filters
│   ├── checkout.html                    # Checkout page
│   ├── authpage.html                    # Login/Signup/OTP page
│   ├── admin.html                       # Admin dashboard
│   ├── track.html                       # Order tracking page
│   └── Images/                          # Uploaded images (riders, food, etc.)
│
└── subservers/                        # Backend route handlers
    ├── authpage.js                      # Auth & OTP generation
    ├── checkout.js                      # Order placement & notifications
    ├── email.js                         # Nodemailer templates and setup
    ├── games.js                         # Gamification promo code validation
    ├── careers.js                       # Rider applications & admin approvals
    ├── rider.js                         # Rider dashboard data
    ├── Cart.js                          # Shopping cart routes
    ├── fullmenu.js                      # Menu display JavaScript
    ├── menu.js                          # Menu CRUD routes
    ├── myorder.js                       # Orders retrieval routes
    └── track.js                         # Order tracking & management
```

---

## API Endpoints

*(Partial list highlighting core features)*

- **Auth**: `/api/auth/register`, `/api/auth/login`, `/api/auth/verify-otp`
- **Email/Notifications**: Managed internally via `subservers/email.js`
- **Games**: `/api/games/generate-promo`, `/api/games/validate-promo`
- **Careers/Riders**: `/api/careers/apply`, `/api/careers/applications`, `/api/careers/approve/:id`
- **Rider Dashboard**: `/api/rider/dashboard/:id`, `/api/rider/requests/:id`, `/api/rider/accept/:orderId`, `/api/rider/complete/:orderId`
- **Cart/Checkout**: `/api/cart/add`, `/api/checkout/place`
- **Admin**: `/api/menu`, `/api/entry/employees`, `/api/track/admin/orders`

---

## Installation

1. **Navigate to the project directory:**
   ```bash
   cd "Vyon London Resturant"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```
   *(Ensure you have `express`, `better-sqlite3`, `multer`, and `nodemailer` installed).*

3. **Start the server:**
   ```bash
   npm run start
   # Or using node directly:
   node server.js
   ```

4. **Access the application:**
   Visit `http://localhost:3000`

---

## Default Admin Account

| Field | Value |
|-------|-------|
| **Email** | `admin@gmail.com` |
| **Password** | `admin123` |

---

## License & Support

© 2026 Vyon London. All rights reserved.
For any issues, contact: orders@vyonlondon.com or (+94) 777 864 864.