# StoreRate — Full-Stack Store Rating Web Application

![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14%2B-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6.x-2D3748?logo=prisma&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

A full-stack, role-based **Store Rating Web Application** built with React, Vite, Node.js, Express, PostgreSQL, and Prisma ORM.

It provides a unified authentication portal that routes users to dedicated dashboards based on their role (`ADMIN`, `USER`, or `STORE_OWNER`), enforces backend role-based authorization, validates all inputs on both client and server, and dynamically calculates store average ratings from submitted reviews.

---

## Role Permissions Matrix

| Capability | Admin (`ADMIN`) | Normal User (`USER`) | Store Owner (`STORE_OWNER`) |
| :--- | :---: | :---: | :---: |
| Unified Login & Logout | Yes | Yes | Yes |
| Public Self-Registration (`/signup`) | — | Yes | — |
| Change Password | — | Yes | Yes |
| View Platform Stats (Users / Stores / Ratings) | Yes | — | — |
| Create Users (Any Role) & Stores | Yes | — | — |
| Filter, Sort & Paginate Users & Stores | Yes | Stores Only | Own Ratings |
| Search Stores & Submit / Edit 1–5 Ratings | — | Yes | — |
| View Own Store Average Rating & Raters | — | — | Yes |

---

## Features

### Unified Authentication & Security
- Single login page (`/login`) supporting **Admin**, **Normal User**, and **Store Owner** accounts with automatic role-based redirection.
- Public signup (`/signup`) strictly creates `USER` accounts.
- JWT-based stateless authentication (`requireAuth`) and role-based route protection (`requireRole(...roles)`).
- `bcryptjs` password hashing — password hashes are never returned in API responses.
- Centralized Express error handling with consistent JSON responses (`{ success: false, message }`).
- Security middleware: `helmet`, configurable `cors`, `zod` request/query validation, and Prisma parameterized queries.

### Admin Portal (`/admin`)
- **Dashboard Statistics**: Cards for Total Users, Total Stores, and Total Ratings, plus recent users and stores.
- **User Management (`/admin/users`)**: Create `ADMIN`, `USER`, or `STORE_OWNER` accounts; filter by Name, Email, Address, and Role; sort ascending/descending across columns; paginated listing.
- **User Details (`/admin/users/:id`)**: View full user profile; if the user is a `STORE_OWNER`, view their owned stores and dynamically calculated store ratings.
- **Store Management (`/admin/stores`)**: Register new stores (optionally assigning a `STORE_OWNER`), filter by Name, Email, and Address, sort by Name, Email, Address, or Overall Rating, and paginate results.

### Normal User Portal (`/user`)
- **User Dashboard (`/user`)**: Summary stats (available stores, rated stores, average rating given) and top-rated stores.
- **Browse & Rate Stores (`/user/stores`)**: Search stores via backend API query parameters (Name & Address), sort columns, submit ratings (`1–5`), and edit existing ratings. Enforces one rating per user per store.
- **Change Password (`/user/change-password`)**: Securely update password after verifying current password.

### Store Owner Portal (`/owner`)
- **Owner Dashboard (`/owner`)**: Displays the owner's store details, dynamically calculated overall **Average Rating** (e.g., `4.3 / 5`), total ratings count, and a searchable/sortable/paginated table of users who rated the store (`User Name`, `Email`, `Rating`, `Submitted Date`).
- Strict data isolation: a Store Owner can only view ratings for stores they own.
- **Change Password (`/owner/change-password`)**.

---

## Tech Stack

- **Frontend**: React 18, Vite, React Router DOM, Axios, Lucide React, Modern Responsive CSS
- **Backend**: Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, Zod, Helmet, CORS, Morgan
- **Database**: PostgreSQL, Prisma ORM
- **Testing**: Node.js built-in test runner (`node --test`) + Supertest

---

## Architecture & Project Structure

```text
store-rating-app/
├── .github/
│   └── workflows/
│       └── ci.yml                 # CI workflow (backend unit tests + frontend build)
├── backend/
│   ├── prisma/
│   │   ├── migrations/            # Prisma PostgreSQL SQL migrations
│   │   ├── schema.prisma          # PostgreSQL models & constraints
│   │   └── seed.js                # Idempotent demo data seeder
│   ├── src/
│   │   ├── config/
│   │   │   ├── env.js             # Environment validation & config
│   │   │   └── prisma.js          # Shared PrismaClient instance
│   │   ├── controllers/           # HTTP request/response handlers
│   │   ├── middleware/            # Auth, role guard, validation, error handler
│   │   ├── routes/                # Express route definitions
│   │   ├── services/              # Business logic & Prisma queries
│   │   ├── utils/                 # ApiError, asyncHandler, JWT helpers
│   │   ├── validators/            # Zod schemas (body, params, query)
│   │   ├── app.js                 # Express app assembly
│   │   └── server.js              # Server startup & graceful shutdown
│   ├── tests/
│   │   ├── validators.test.js     # Validation rule unit tests
│   │   └── api.integration.test.js # End-to-end API integration tests
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/            # Reusable UI (Navbar, Sidebar, Table, Modal, etc.)
│   │   ├── context/               # AuthContext & ToastContext
│   │   ├── hooks/                 # useAuth, useToast, useDebounce
│   │   ├── layouts/               # DashboardLayout
│   │   ├── pages/                 # Role-based pages (admin, user, owner, auth)
│   │   ├── services/              # Axios API client & domain services
│   │   ├── styles/                # Responsive design system CSS
│   │   ├── utils/                 # Client validators & formatters
│   │   ├── App.jsx                # Route definitions & role guards
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── .gitignore
├── LICENSE
└── README.md
```

---

## Database Schema

1. **`User`**
   - `id` (PK, Auto-increment Int)
   - `name` (`VarChar(60)`, validated 20–60 characters)
   - `email` (`VarChar(255)`, unique)
   - `password` (`VarChar(255)`, bcrypt hash)
   - `address` (`VarChar(400)`, max 400 characters)
   - `role` (`ADMIN | USER | STORE_OWNER`)
   - `createdAt`, `updatedAt`
2. **`Store`**
   - `id` (PK, Auto-increment Int)
   - `name` (`VarChar(60)`, validated 20–60 characters)
   - `email` (`VarChar(255)`, unique)
   - `address` (`VarChar(400)`)
   - `ownerId` (Nullable FK → `User.id`, `onDelete: SetNull`)
   - `createdAt`, `updatedAt`
3. **`Rating`**
   - `id` (PK, Auto-increment Int)
   - `userId` (FK → `User.id`, `onDelete: Cascade`)
   - `storeId` (FK → `Store.id`, `onDelete: Cascade`)
   - `rating` (Int, `1–5` enforced by validation & PostgreSQL `CHECK` constraint)
   - `createdAt`, `updatedAt`
   - Composite unique constraint on `(userId, storeId)` ensuring one rating per user per store.

> Average ratings are **never stored permanently**; they are computed dynamically via Prisma aggregations whenever stores or owner dashboards are queried.

---

## Validation Rules (Frontend & Backend)

- **Name**: Minimum 20 characters, maximum 60 characters.
- **Address**: Required, maximum 400 characters.
- **Email**: Valid standard email format.
- **Password**: 8–16 characters, at least one uppercase letter, and at least one special character (e.g., `Mohit@123`).
- **Rating**: Integer between `1` and `5`.

---

## Local Setup & Installation

### 1. Prerequisites
- **Node.js** v18+ (tested on v20.19.1)
- **PostgreSQL** v14+ running locally

### 2. PostgreSQL Setup
Create a PostgreSQL database (for example, `store_rating_db`):
```sql
CREATE DATABASE store_rating_db;
```

### 3. Backend Setup
```bash
cd backend
npm install
```

Create `backend/.env` (directly inside `backend/`, not inside `backend/tests/`) from `backend/.env.example`:
```env
NODE_ENV=development
PORT=5000
DATABASE_URL="postgresql://postgres:your_postgres_password@localhost:5432/store_rating_db?schema=public"
JWT_SECRET="replace_with_a_long_random_secret_string_at_least_32_chars"
JWT_EXPIRES_IN="1d"
CORS_ORIGIN="http://localhost:5173"
```

Run Prisma migrations, generate client, and seed demo data:
```bash
npx prisma generate
npx prisma migrate dev
npm run seed
```
*(Or using the npm scripts defined in `backend/package.json`: `npm run prisma:generate`, `npm run prisma:migrate`, `npm run seed`.)*

Start the backend development server:
```bash
npm run dev
```
The API will be available at `http://localhost:5000/api`.

### 4. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
```

Create `frontend/.env` from `frontend/.env.example`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend development server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Demo Credentials

> **Security Note:** These demo credentials are for local development and evaluation only. Never use them in production.

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `Admin@123` |
| **Normal User** | `user@example.com` | `User@1234` |
| **Store Owner** | `owner@example.com` | `Owner@123` |

Additional seeded accounts:
- Normal Users: `priya.user@example.com` (`Priya@123`), `arjun.user@example.com` (`Arjun@123`)
- Store Owners: `owner2@example.com` (`Owner2@12`), `owner3@example.com` (`Owner3@12`)

---

## API Endpoint Documentation

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new `USER` account |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Authenticated | Fetch current authenticated user |
| `PUT` | `/api/auth/password` | Authenticated | Change current user's password |

### Admin (`/api/admin`) — Requires `ADMIN`
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | Total users, stores, and ratings counts |
| `POST` | `/api/admin/users` | Create user with any role |
| `GET` | `/api/admin/users` | Filter (`name`, `email`, `address`, `role`), sort (`sortBy`, `order`), paginate (`page`, `limit`) |
| `GET` | `/api/admin/users/:id` | User details (includes owned store ratings for `STORE_OWNER`) |
| `POST` | `/api/admin/stores` | Create a new store |
| `GET` | `/api/admin/stores` | Filter, sort (including `rating`), and paginate stores |

### Stores & Ratings (`/api/stores`, `/api/ratings`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/stores` | Authenticated | Search/filter (`search`, `name`, `address`), sort, paginate stores with `averageRating` & `myRating` |
| `GET` | `/api/stores/:id` | Authenticated | Single store details with rating summary |
| `POST` | `/api/ratings` | `USER` | Submit initial rating (`1–5`) for a store |
| `PUT` | `/api/ratings/:id` | `USER` | Update own existing rating |
| `GET` | `/api/ratings/my` | `USER` | List all ratings submitted by current user |

### Store Owner (`/api/owner`) — Requires `STORE_OWNER`
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/owner/dashboard` | Average rating, total ratings, and owned store summary |
| `GET` | `/api/owner/ratings` | Search, sort, and paginate users who rated the owner's store(s) |

---

## Testing

Run backend unit tests (no database required):
```bash
cd backend
npm run test:unit
```

Run the full backend test suite including API integration tests (requires PostgreSQL running and migrated/seeded):
```bash
cd backend
npm test
```

---

## Screenshots

- `[Login Page]` — Unified login screen with validation & quick demo fill
- `[Admin Dashboard]` — Platform statistics cards, users & stores management
- `[User Store Directory]` — Searchable store list with interactive 1–5 rating modal
- `[Store Owner Dashboard]` — Store average rating summary and customer ratings table

---

## Security Considerations
- Passwords hashed with `bcryptjs` (salt rounds: 10) and stripped from all API responses.
- JWT tokens signed with `JWT_SECRET` and verified on every protected request.
- Backend role checks enforced independently of frontend route guards.
- Query parameters validated and whitelisted via Zod to prevent arbitrary field sorting or injection.
- `.env` files are excluded via `.gitignore` and never committed.

---

## Future Improvements
- Refresh token rotation & HTTP-only cookie session option.
- Store categories, pagination page-size selector, and CSV export for Admins.
- Automated Playwright/Cypress end-to-end UI test suite.

---

## License

This project is licensed under the [MIT License](LICENSE).
