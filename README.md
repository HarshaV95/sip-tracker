# SIP Tracker & Portfolio Valuation System

Backend API built with **Node.js + Express + PostgreSQL (Supabase)**
for managing SIPs, mutual funds, and investor portfolios.

---

## Setup Instructions

### 1. Clone and install
```bash
npm install
```

### 2. Configure environment variables
```bash
cp .env.example .env
```
Open `.env` and fill in your Supabase credentials.
Get them from: **Supabase Dashboard → Project Settings → API → Connection String**
Use the **direct connection** host (starts with `db.`).

### 3. Set up the database
In your Supabase dashboard, go to **SQL Editor → New Query**.
Run `sql/01_schema.sql` first, then `sql/02_seed_data.sql`.

### 4. Run the server
```bash
npm run dev      # development (auto-restarts on file change)
npm start        # production
```

Server starts at `http://localhost:3000`

---

## API Reference

### Investor APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/investors` | Create a new investor |
| GET | `/api/investors/:investorId` | Get investor + portfolios |
| GET | `/api/investors/:investorId/holdings` | Get all fund holdings with current value |
| GET | `/api/investors/:investorId/networth` | Get total portfolio networth |

**POST /api/investors** — Request Body:
```json
{
  "full_name":   "Arjun Sharma",
  "email":       "arjun@email.com",
  "phone":       "9876543210",
  "pan_number":  "ABCPS1234A"
}
```

---

### Fund APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/funds` | Add a new mutual fund |
| GET | `/api/funds` | List all funds (optional `?category=Equity`) |
| PUT | `/api/funds/:fundId/nav` | Update NAV (triggers audit log) |

**PUT /api/funds/:fundId/nav** — Request Body:
```json
{ "nav": 92.5500 }
```

---

### SIP APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sips` | Register a new SIP |
| GET | `/api/sips/:sipId` | Get SIP details |
| POST | `/api/sips/:sipId/process` | Process one installment (uses DB transaction) |
| GET | `/api/sips/:sipId/transactions` | Get transaction history |

**POST /api/sips** — Request Body:
```json
{
  "investor_id":   1,
  "portfolio_id":  1,
  "fund_id":       1,
  "amount":        5000,
  "execution_day": 5,
  "start_date":    "2024-01-05"
}
```

---

## Database Schema

```
investors ──< portfolios ──< sips ──< sip_transactions
                                           │
mutual_funds ──────────────────────────────┘
```

Five tables, all in 3rd Normal Form. Foreign keys enforce referential integrity.

A database trigger (`trg_nav_update`) on `mutual_funds` automatically logs
every NAV change to `nav_audit_log`.

---

## Transaction Handling

The `POST /api/sips/:sipId/process` endpoint demonstrates proper database
transactions. It acquires a dedicated client, issues `BEGIN`, performs
all writes, then either `COMMIT`s on success or `ROLLBACK`s on any failure.
The client is always released back to the pool in the `finally` block.
