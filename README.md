# Budget Buddy

A React budget tracking app with authentication and MySQL persistence via a local XAMPP MySQL server.

## Prerequisites

- Node.js 18+
- XAMPP with MySQL running

## Quick Start

### 1. Configure Environment Variables

Copy `.env.example` to `.env` and update any MySQL credentials if needed:

```bash
cp .env.example .env
```

The default values are:

```bash
VITE_API_BASE=http://localhost:3002
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=budget_buddy
JWT_SECRET=budget-buddy-super-secret-key-change-in-production
PORT=3002
```

### 2. Initialize Database

Run the database initialization script to create the schema:

```bash
node init-db.js
```

This creates the `budget_buddy` database and the required tables: `users`, `expenses`, `incomes`, and `wallets`.

### 3. Seed Demo Data

Run the demo seeding script to create a shared demo user and sample transactions:

```bash
npm run demo
```

Use the demo account to sign in:

- Email: `demo@budgetbuddy.com`
- Password: `Demo1234`

### 4. Install Dependencies

```bash
npm install
```

### 5. Start Services

In one terminal, start the backend API server:

```bash
npm run server
```

The backend will listen on `http://localhost:3002`.

In another terminal, start the frontend dev server:

```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`.

## Features

- **Authentication**: Sign up and sign in with email and password
- **Expense & Income Tracking**: Add, view, and categorize transactions
- **Budget Dashboard**: See balance, expenses, and income at a glance
- **Navigation**: Home, Charts, Assessments, Reports, and Profile pages
- **Persistent Storage**: All data saved to local MySQL database
- **JWT-based Auth**: Secure token-based authentication with localStorage

## Project Structure

```
src/
  components/
    Layout.jsx              # Main app shell with navigation
    ExpenseIncomeForm.jsx   # Form for adding expenses/income
    BudgetSummary.jsx       # Summary cards component
    SuggestionCard.jsx      # AI suggestion cards
  pages/
    Home.jsx                # Main dashboard
    Charts.jsx              # Placeholder for charts
    Assessments.jsx         # Placeholder for assessments
    Reports.jsx             # Placeholder for reports
    Profile.jsx             # User profile page
    SignIn.jsx              # Login page
    Register.jsx            # Registration page
  lib/
    api.js                  # REST API client helper
    authContext.jsx         # Auth state management
  utils/
    format.js               # Currency formatting
  App.jsx                   # Main app routing
  main.jsx                  # React entry point
  index.css                 # Global styles

server.js                   # Express backend API
init-db.js                  # Database initialization script
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Create new user
- `POST /api/auth/login` - Sign in user
- `GET /api/auth/me` - Get current user (requires token)

### Expenses
- `GET /api/expenses` - List user expenses (requires token)
- `POST /api/expenses` - Create expense (requires token)

### Incomes
- `GET /api/incomes` - List user incomes (requires token)
- `POST /api/incomes` - Create income (requires token)

## Notes

- Authentication tokens are stored in `localStorage` as `bb_token`
- The backend expects a `Bearer` token in the `Authorization` header
- All timestamps are stored in UTC in the database
- Amounts are stored as DECIMAL(12,2) for precision
