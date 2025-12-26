# TrackDuit API Server

Backend REST API untuk aplikasi TrackDuit - Personal Finance Tracker.

## Tech Stack

- **Express.js** - Web framework
- **Knex.js** - SQL query builder
- **MySQL/MariaDB** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing

## Setup

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Configure Environment

Edit file `.env` sesuai konfigurasi database Anda:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=trackduit
```

### 3. Create Database

Buat database `trackduit` di MySQL/MariaDB:

```sql
CREATE DATABASE trackduit CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 4. Run Migrations

```bash
npm run migrate
```

### 5. Seed Data (Optional)

```bash
npm run seed
```

Ini akan membuat:
- 13 kategori default (5 income, 8 expense)
- Demo user: `demo@trackduit.com` / `demo123`
- Sample transactions, budgets, dan goals

### 6. Start Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server berjalan di `http://localhost:5000`

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user baru |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/logout` | Logout |

### Transactions

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transactions` | Get all transactions |
| GET | `/api/transactions/:id` | Get single transaction |
| POST | `/api/transactions` | Create transaction |
| PUT | `/api/transactions/:id` | Update transaction |
| DELETE | `/api/transactions/:id` | Delete transaction |

### Categories

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | Get all categories |
| POST | `/api/categories` | Create custom category |
| PUT | `/api/categories/:id` | Update category |
| DELETE | `/api/categories/:id` | Delete category |

### Budgets

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/budgets` | Get all budgets |
| POST | `/api/budgets` | Create/update budget |
| DELETE | `/api/budgets/:id` | Delete budget |

### Goals

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/goals` | Get all goals |
| POST | `/api/goals` | Create goal |
| PUT | `/api/goals/:id` | Update goal |
| POST | `/api/goals/:id/contribute` | Add contribution |
| DELETE | `/api/goals/:id` | Delete goal |

### Reports

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/summary` | Monthly summary |
| GET | `/api/reports/by-category` | Spending by category |
| GET | `/api/reports/trend` | 6-month trend |

## Scripts

```bash
npm run dev          # Start development server
npm start            # Start production server
npm run migrate      # Run migrations
npm run migrate:rollback  # Rollback migrations
npm run seed         # Run seeders
npm run db:reset     # Reset database (rollback + migrate + seed)
```
