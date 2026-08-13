# ShopPOS — Multi-Store E-Commerce & Point of Sale System

A production-ready **multi-store e-commerce + Point of Sale (POS)** platform built with **React, Vite, Node.js, Express, MySQL, JWT authentication, Railway, Vercel, and Brevo transactional email**.

ShopPOS supports both online customers and in-store staff/admin operations while keeping inventory synchronized across both sales channels.

---

## 🚀 Live Deployment

| Application | URL |
|---|---|
| **Customer Website** | https://shoppo-store.vercel.app/ |
| **Admin Portal** | https://shoppo-store.vercel.app/admin/login |
| **Backend API** | https://zippy-tenderness-production-9456.up.railway.app |
| **Database Health Check** | https://zippy-tenderness-production-9456.up.railway.app/api/test-db |

### Production Status

- ✅ Frontend deployed on **Vercel**
- ✅ Backend deployed on **Railway**
- ✅ MySQL database hosted on **Railway**
- ✅ Customer checkout tested in production
- ✅ Admin order management tested in production
- ✅ Multi-store isolation tested
- ✅ Transactional confirmation email tested in production
- ✅ Transactional order-status email tested in production

---

## 📌 Project Overview

ShopPOS is designed as a **multi-store commerce platform** where each store owner has an isolated management account and store-specific data.

The platform combines:

- Online shopping for customers
- Store administration
- Product management
- POS billing
- Shared inventory
- Order management
- Customer order history
- Transactional email notifications
- Multi-store data isolation

The key business rule is that **online orders and POS sales operate on the same inventory**, so stock stays synchronized across both channels.

---

## ✨ Core Features

### 👤 Multi-Store Authentication

- Store-owner registration
- Store-owner login
- JWT-based authentication
- Store-specific ownership and authorization
- Store-level data isolation
- Separate product/order visibility per store

### 🛍️ Customer E-Commerce

- Product listing
- Product details
- Add to cart
- Cart management
- Checkout
- Customer email collection
- Online order creation
- Order confirmation
- My Orders page
- Order status tracking

### 🧾 Admin / Store Management

- Admin login
- Dashboard
- Product management
- Product creation
- Product editing
- Product deletion
- Product stock management
- Order management
- Order status updates
- Store-specific inventory

### 💳 POS System

- POS product grid
- Product search/selection
- Cart/billing flow
- Subtotal calculation
- Total calculation
- POS order creation
- Automatic stock deduction
- POS and online orders stored together with source identification

### 📦 Inventory Synchronization

Both sales channels use the same product inventory:

```text
                 ┌─────────────────────┐
                 │   Shared MySQL DB   │
                 └──────────┬──────────┘
                            │
             ┌──────────────┴──────────────┐
             │                             │
      Online Checkout                 POS Checkout
             │                             │
             └──────────────┬──────────────┘
                            │
                     Stock Deduction
```

This prevents the online store and POS system from maintaining separate stock counts.

### 📧 Transactional Email

The final production implementation uses **Brevo**.

Customers receive:

1. **Order Confirmation Email** after checkout
2. **Order Status Update Email** when the admin changes the order status

Both email paths were tested with a customer email address different from the original test recipient.

---

## 🏗️ Technology Stack

### Frontend

- React
- Vite
- React Router
- Axios
- Tailwind CSS
- Lucide React
- Framer Motion

### Backend

- Node.js
- Express.js
- JWT authentication
- Axios / HTTP APIs
- Brevo transactional email API

### Database

- MySQL
- Railway MySQL deployment

### Deployment

- **Frontend:** Vercel
- **Backend:** Railway
- **Database:** Railway MySQL
- **Email:** Brevo Transactional Email API

---

## 🗂️ Recommended Project Structure

```text
shoppos/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── ...
│   ├── public/
│   ├── .env.production
│   ├── vercel.json
│   ├── package.json
│   └── README.md
│
├── backend/
│   ├── routes/
│   ├── controllers/
│   ├── middleware/
│   ├── services/
│   │   └── emailService.js
│   ├── config/
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── ShopPOS_Architecture_Workflow_Updated.pdf
├── ShopPOS_ER_Diagram.pdf
└── README.md
```

### Where should `README.md` go?

Put this file in the **root of the entire project**:

```text
D:\ecommerce-pos-system\README.md
```

So your project should look like:

```text
D:\ecommerce-pos-system\
│
├── README.md              ← KEEP IT HERE
├── frontend\
├── backend\
├── ShopPOS_Architecture_Workflow_Updated.pdf
└── ShopPOS_ER_Diagram.pdf
```

This is the best location because the README describes the **whole application**, not only the frontend or backend.

---

## ⚙️ Local Development Setup

### Prerequisites

Install:

- Node.js 22+
- npm
- MySQL
- Git

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd ecommerce-pos-system
```

### 2. Install frontend dependencies

```bash
cd frontend
npm install
```

### 3. Install backend dependencies

```bash
cd ../backend
npm install
```

### 4. Configure backend environment variables

Create:

```text
backend/.env
```

Example structure:

```env
PORT=5000

DB_HOST=your-mysql-host
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your-password
DB_NAME=railway

JWT_SECRET=your-jwt-secret

BREVO_API_KEY=your-brevo-api-key
BREVO_FROM_EMAIL=your-verified-sender@example.com
BREVO_FROM_NAME=ShopPOS
```

**Never commit real secrets to Git.**

### 5. Start backend

```bash
cd backend
npm run dev
```

Expected:

```text
Server running on port 5000
```

### 6. Start frontend

In another terminal:

```bash
cd frontend
npm run dev
```

The local frontend normally runs at:

```text
http://localhost:5174
```

---

## 🔐 Demo Store Credentials

These are the test store details used during development/assessment testing.

### Store 2

```text
Store Name: Demo Shoes
Owner Name: Shmoil Owais
Email: demo@gmail.com
Password: Demo@12345
```

### Important Security Warning

The password above is included **only because this README was specifically requested as an assessment/demo document**.

Do **not** publish a README containing a real password to a public GitHub repository. If this repository will be public, remove the password before pushing it.

For GitHub/public submission, use:

```text
Email: demo@gmail.com
Password: [Provided separately]
```

---

## 🔑 Authentication Flow

```text
Store Owner
    │
    ▼
Registration
    │
    ▼
Store + Owner Account Created
    │
    ▼
Login
    │
    ▼
JWT Token
    │
    ▼
Protected Admin APIs
```

The authenticated store identity is used by protected backend operations to scope store-owned products and orders.

---

## 🧩 Order Flow

### Online Order

```text
Customer
   ↓
Browse Products
   ↓
Product Details
   ↓
Add to Cart
   ↓
Checkout
   ↓
Customer Email
   ↓
Create Online Order
   ↓
Deduct Inventory
   ↓
Send Confirmation Email
   ↓
My Orders
```

### POS Order

```text
Admin / Cashier
   ↓
POS Product Grid
   ↓
Add Products
   ↓
Billing / Total
   ↓
Create POS Order
   ↓
Deduct Inventory
```

### Order Status Update

```text
Admin
   ↓
Open Orders
   ↓
Change Status
   ↓
Database Updated
   ↓
Brevo Transactional Email
   ↓
Customer Receives Status Update
```

---

## 🛡️ Multi-Store Data Isolation

ShopPOS was specifically tested with multiple store accounts.

Example:

```text
Store 1
  ├── Adidas Runner
  ├── Nike Air Max
  └── POS Test Shoe

Store 2
  └── Demo Runner
```

Store 1 cannot see Store 2's product and Store 2 cannot see Store 1's product.

This confirms that store-owned data is isolated at the application/database access layer.

---

## 📊 Production Architecture

```text
                    ┌────────────────────────────┐
                    │       Customer Browser     │
                    │      React + Vite App      │
                    └─────────────┬──────────────┘
                                  │ HTTPS
                                  ▼
                    ┌────────────────────────────┐
                    │          Vercel            │
                    │     Frontend Deployment    │
                    └─────────────┬──────────────┘
                                  │ REST API
                                  ▼
                    ┌────────────────────────────┐
                    │          Railway           │
                    │     Node.js + Express      │
                    │       Backend API          │
                    └───────┬────────────┬───────┘
                            │            │
                     SQL / Auth     Email API
                            │            │
                            ▼            ▼
                  ┌─────────────┐  ┌─────────────┐
                  │Railway MySQL│  │    Brevo    │
                  │  Database   │  │Transactional│
                  └─────────────┘  │    Email    │
                                   └─────────────┘
```

---

## 📧 Email Architecture

The application uses Brevo for production transactional email.

```text
ShopPOS Backend
      │
      ├── Order Confirmation
      │
      └── Order Status Update
             │
             ▼
      Brevo API
             │
             ▼
      Customer Email Inbox
```

The production integration was tested successfully with an alternate recipient email address.

---

## 🧪 Testing Performed

The following scenarios were tested during development and deployment:

- Store-owner registration
- Store-owner login
- Multi-store isolation
- Product creation
- Product listing
- Product editing
- Product deletion
- Product stock updates
- POS checkout
- Online checkout
- Inventory deduction
- Shared POS/online inventory
- Combined order management
- Customer My Orders
- Admin order management
- Order status changes
- Order confirmation email
- Order status email
- Production backend health check
- Production MySQL connectivity
- Vercel frontend deployment
- Railway backend deployment

### Backend health check

```text
GET /api/test-db
```

Expected result:

```json
{
  "success": true,
  "message": "MySQL connected successfully",
  "database": [
    {
      "result": 1
    }
  ]
}
```

---

## 📄 Documentation

The project includes:

### Architecture Workflow

`ShopPOS_Architecture_Workflow_Updated.pdf`

This document covers:

- Frontend architecture
- Backend architecture
- Database layer
- Authentication
- Inventory flow
- Order flow
- Email flow
- Deployment architecture

### ER Diagram

`ShopPOS_ER_Diagram.pdf`

This document provides the database/entity relationship overview for the project.

---

## 🚢 Deployment Notes

### Frontend — Vercel

The frontend is deployed as a Vite application.

Production API environment variable:

```env
VITE_API_URL=https://zippy-tenderness-production-9456.up.railway.app/api
```

Vercel SPA routing is handled through `vercel.json` so routes such as `/admin/login` work correctly on direct navigation.

### Backend — Railway

The backend runs as a Node.js/Express service on Railway.

The production backend communicates with Railway MySQL through the private Railway network.

### Database — Railway MySQL

The production database is hosted inside the same Railway project as the backend.

---

## 🔒 Security Notes

Never commit:

```text
.env
.env.local
.env.production.local
API keys
JWT secrets
Database passwords
SMTP credentials
Brevo API keys
```

Recommended `.gitignore` entries:

```gitignore
node_modules/
.env
.env.*.local
!.env.example
dist/
```

If credentials are required for an interview/demo, provide them separately rather than publishing them in a public repository.

---

## 🎯 Assessment Highlights

ShopPOS demonstrates:

- Full-stack application development
- REST API integration
- Secure authentication flow
- Multi-tenant/store isolation
- Relational database design
- Inventory synchronization
- POS and e-commerce integration
- Transactional email automation
- Cloud deployment
- Production debugging
- End-to-end testing

The system was developed with an emphasis on **real-world business flow rather than a UI-only prototype**.

---

## 👨‍💻 Project Status

**Status: Production Deployed ✅**

The application is deployed and the primary customer, admin, order, inventory, multi-store, and transactional-email workflows have been tested against the live environment.

---

## 🔗 Quick Links

- 🌐 Customer Website: https://shoppo-store.vercel.app/
- 🛠️ Admin Portal: https://shoppo-store.vercel.app/admin/login
- 🔧 Backend API: https://zippy-tenderness-production-9456.up.railway.app
- 🗄️ Database Health Check: https://zippy-tenderness-production-9456.up.railway.app/api/test-db

---

## 📌 Submission Checklist

- [x] Customer Website URL
- [x] Admin Portal URL
- [x] Architecture Workflow PDF
- [x] ER Diagram PDF
- [x] Production backend deployed
- [x] Production database connected
- [x] Production email verified
- [x] Multi-store isolation verified
- [x] Customer checkout verified
- [x] Admin order management verified
