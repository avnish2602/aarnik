# Aarnik CMS — Full Stack E-Commerce System

A production-ready CMS backend + admin panel for the Aarnik furniture e-commerce website.

## 📁 Project Structure

```
aarnik-cms/
├── backend/                    # Express.js REST API
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js     # MongoDB connection
│   │   │   ├── cloudinary.js   # Image upload (Cloudinary or local)
│   │   │   └── logger.js       # Winston logger
│   │   ├── controllers/        # Business logic
│   │   │   ├── authController.js
│   │   │   ├── productController.js
│   │   │   ├── categoryController.js
│   │   │   ├── orderController.js
│   │   │   ├── cmsController.js
│   │   │   ├── mediaController.js
│   │   │   ├── settingsController.js
│   │   │   └── dashboardController.js
│   │   ├── middleware/
│   │   │   ├── auth.js         # JWT + RBAC
│   │   │   ├── errorHandler.js
│   │   │   ├── validate.js
│   │   │   └── notFound.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Product.js      # Full product with variants, SEO, images
│   │   │   ├── Category.js     # Nested categories
│   │   │   ├── Order.js        # Orders + inquiries
│   │   │   ├── CMS.js          # Homepage, Pages, Banners, Testimonials
│   │   │   ├── Media.js
│   │   │   └── Settings.js
│   │   ├── routes/             # Express routers
│   │   ├── utils/
│   │   │   ├── AppError.js
│   │   │   ├── APIFeatures.js  # Filter/sort/paginate
│   │   │   ├── tokenUtils.js
│   │   │   └── seed.js         # DB seeder
│   │   └── server.js
│   ├── uploads/                # Local image storage (dev)
│   ├── logs/
│   ├── .env.example
│   └── package.json
│
├── admin/                      # React Admin Panel (Vite + Tailwind)
│   └── src/
│       ├── components/
│       │   ├── layout/
│       │   │   └── AdminLayout.tsx   # Sidebar + topbar
│       │   └── ui/
│       │       ├── index.tsx         # Button, Input, Table, Dialog, Badge...
│       │       ├── toaster.tsx
│       │       └── use-toast.ts
│       ├── pages/
│       │   ├── auth/LoginPage.tsx
│       │   ├── dashboard/DashboardPage.tsx
│       │   ├── products/
│       │   │   ├── ProductsPage.tsx   # List with search, filter, pagination
│       │   │   └── ProductFormPage.tsx # Create/edit with image upload
│       │   ├── categories/CategoriesPage.tsx
│       │   ├── orders/
│       │   │   ├── OrdersPage.tsx
│       │   │   └── OrderDetailPage.tsx
│       │   ├── cms/CMSPage.tsx        # Homepage / Banners / Testimonials / Pages
│       │   ├── media/MediaPage.tsx    # Grid with drag-drop upload
│       │   └── settings/
│       │       ├── SettingsPage.tsx
│       │       └── UsersPage.tsx
│       ├── services/api.ts     # All API calls with axios + token refresh
│       ├── store/authStore.ts  # Zustand auth state
│       └── App.tsx
│
├── FRONTEND_INTEGRATION.md     # Guide to connect your Next.js frontend
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- (Optional) Cloudinary account for image hosting

---

### 1. Backend Setup

```bash
cd aarnik-cms/backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your values:
# - MONGODB_URI (local or Atlas)
# - JWT_SECRET (change to random string)
# - CLOUDINARY_* (optional, falls back to local storage)

# Seed the database (creates admin user + sample data)
npm run seed

# Start development server
npm run dev
```

Backend runs at: `http://localhost:5000`

---

### 2. Admin Panel Setup

```bash
cd aarnik-cms/admin

# Install dependencies
npm install

# Create .env.local
echo "VITE_API_URL=http://localhost:5000/api" > .env.local

# Start development server
npm run dev
```

Admin panel runs at: `http://localhost:3001`

**Default login:**
- Email: `admin@aarnik.com`
- Password: `Admin@123456`
- ⚠️ Change this immediately after first login!

---

### 3. Frontend (your existing Next.js app)

See `FRONTEND_INTEGRATION.md` for step-by-step guide to replace static data with API calls.

```bash
# In your Next.js project root
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" >> .env.local
```

---

## 🔐 Authentication

JWT-based with refresh tokens and role-based access control.

| Role   | Access                                |
|--------|---------------------------------------|
| Admin  | Full access — all CRUD + user mgmt   |
| Editor | Products, categories, orders, CMS     |

**API Auth:**
```
Authorization: Bearer <access_token>
```

Access tokens expire in 7 days. Refresh tokens expire in 30 days. The admin panel handles automatic token refresh.

---

## 📡 API Reference

### Base URL: `http://localhost:5000/api`

#### Auth
| Method | Endpoint                    | Access   |
|--------|-----------------------------|----------|
| POST   | `/auth/login`               | Public   |
| POST   | `/auth/logout`              | Auth     |
| POST   | `/auth/refresh-token`       | Public   |
| GET    | `/auth/me`                  | Auth     |
| GET    | `/auth/users`               | Admin    |
| POST   | `/auth/users`               | Admin    |

#### Products
| Method | Endpoint                    | Access   |
|--------|-----------------------------|----------|
| GET    | `/products`                 | Public   |
| GET    | `/products/featured`        | Public   |
| GET    | `/products/slug/:slug`      | Public   |
| GET    | `/products/:id`             | Public   |
| POST   | `/products`                 | Editor+  |
| PATCH  | `/products/:id`             | Editor+  |
| DELETE | `/products/:id`             | Admin    |
| POST   | `/products/upload-images`   | Editor+  |

#### Categories
| Method | Endpoint                    | Access   |
|--------|-----------------------------|----------|
| GET    | `/categories?tree=true`     | Public   |
| GET    | `/categories/:id`           | Public   |
| POST   | `/categories`               | Editor+  |
| PATCH  | `/categories/:id`           | Editor+  |
| DELETE | `/categories/:id`           | Admin    |

#### Orders & Inquiries
| Method | Endpoint                    | Access   |
|--------|-----------------------------|----------|
| POST   | `/orders/inquiry`           | Public   |
| GET    | `/orders`                   | Auth     |
| GET    | `/orders/:id`               | Auth     |
| PATCH  | `/orders/:id/status`        | Editor+  |
| POST   | `/orders/:id/notes`         | Auth     |

#### CMS
| Method | Endpoint                        | Access   |
|--------|---------------------------------|----------|
| GET    | `/cms/homepage`                 | Public   |
| PUT    | `/cms/homepage/:sectionKey`     | Editor+  |
| GET    | `/cms/banners?position=hero`    | Public   |
| GET    | `/cms/testimonials`             | Public   |
| GET    | `/cms/pages`                    | Public   |
| GET    | `/cms/pages/:slugOrId`          | Public   |

#### Media
| Method | Endpoint       | Access   |
|--------|----------------|----------|
| GET    | `/media`       | Auth     |
| POST   | `/media/upload`| Auth     |
| DELETE | `/media/:id`   | Auth     |

#### Settings
| Method | Endpoint           | Access   |
|--------|--------------------|----------|
| GET    | `/settings/public` | Public   |
| GET    | `/settings`        | Admin    |
| PUT    | `/settings`        | Admin    |

#### Dashboard
| Method | Endpoint           | Access   |
|--------|--------------------|----------|
| GET    | `/dashboard/stats` | Auth     |

---

## 🔍 Query Parameters

All list endpoints support:
- `?search=keyword` — text search
- `?sort=-createdAt` — sort field (prefix `-` for descending)
- `?page=1&limit=20` — pagination
- `?status=active` — filter by field value
- `?fields=name,price` — select specific fields

---

## 🌐 Deployment

### Backend (Railway / Render / VPS)

```bash
# Set production env vars:
NODE_ENV=production
MONGODB_URI=mongodb+srv://...
JWT_SECRET=<long-random-string>
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
FRONTEND_URL=https://yoursite.com
ADMIN_URL=https://admin.yoursite.com
```

### Admin Panel (Vercel / Netlify)

```bash
npm run build
# Deploy /dist folder

# Set env:
VITE_API_URL=https://api.yoursite.com/api
```

### Next.js Frontend (Vercel)

```bash
NEXT_PUBLIC_API_URL=https://api.yoursite.com/api
```

---

## 🛡️ Security Features

- JWT access + refresh tokens with rotation
- Password hashing with bcrypt (salt rounds: 12)
- Rate limiting (100 req/15min globally, 10/15min on login)
- Helmet.js security headers
- CORS whitelist
- Role-based access control
- Input validation & sanitization
- Async error catching (no unhandled rejections)

---

## 📦 Tech Stack

| Layer      | Technology                                    |
|------------|-----------------------------------------------|
| Backend    | Node.js, Express.js, Mongoose (MongoDB)       |
| Admin UI   | React 18, Vite, Tailwind CSS, React Query     |
| State      | Zustand (auth persistence)                    |
| Auth       | JWT (access + refresh), bcrypt                |
| Images     | Cloudinary (prod) / local disk (dev)          |
| Charts     | Recharts                                      |
| Forms      | React Hook Form ready (form state in pages)   |
| Validation | express-validator                             |
| Logging    | Winston                                       |
