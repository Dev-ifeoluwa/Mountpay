# MountPay — Fintech Web App

## Overview

MountPay is a production-ready fintech MVP that allows users to create accounts, manage a wallet, send money, buy airtime/data, and view transaction history.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **Frontend**: React + Vite + TailwindCSS + shadcn/ui + Framer Motion
- **Backend**: Express 5 (TypeScript)
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: JWT (jsonwebtoken + bcryptjs)
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
├── artifacts/
│   ├── api-server/        # Express REST API (auth, wallet, transfers, airtime, beneficiaries)
│   └── mountpay/          # React + Vite frontend
├── lib/
│   ├── api-spec/          # OpenAPI 3.1 spec + Orval codegen config
│   ├── api-client-react/  # Generated React Query hooks
│   ├── api-zod/           # Generated Zod schemas
│   └── db/                # Drizzle schema + DB connection
├── scripts/               # Utility scripts (seed.ts)
```

## Features

1. **Authentication** — Register/Login/Logout with JWT, bcrypt password hashing
2. **Wallet** — View balance, fund wallet (mock payment via card or bank transfer)
3. **Transfers** — Send money to other users by email, debit/credit wallets
4. **Airtime/Data** — Buy airtime or data (mock) with network selection
5. **Transactions** — Full history with type filters
6. **Beneficiaries** — Save, view, and delete frequent recipients

## Test Accounts (after seeding)

- `alice@mountpay.test` / `password123` — ₦50,000 balance
- `bob@mountpay.test` / `password123` — ₦25,000 balance

## Key Environment Variables

- `DATABASE_URL` — PostgreSQL connection string (auto-provided by Replit)
- `JWT_SECRET` — JWT signing secret (defaults to a dev key; set in production)
- `PORT` — Server port (auto-assigned by Replit)

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/me | Current user profile |
| GET | /api/wallet | Get wallet balance |
| POST | /api/wallet/fund | Fund wallet |
| POST | /api/transfers | Transfer to another user |
| GET | /api/transactions | Transaction history |
| POST | /api/airtime | Buy airtime/data |
| GET | /api/beneficiaries | List saved beneficiaries |
| POST | /api/beneficiaries | Add beneficiary |
| DELETE | /api/beneficiaries/:id | Delete beneficiary |

## Database Schema

- **users** — id, name, email, password, createdAt
- **wallets** — id, userId, balance, createdAt
- **transactions** — id, type, amount, status, senderId, receiverId, senderName, receiverName, phoneNumber, network, note, createdAt
- **beneficiaries** — id, userId, name, email, createdAt

## Commands

```bash
# Start API server
pnpm --filter @workspace/api-server run dev

# Start frontend
pnpm --filter @workspace/mountpay run dev

# Push DB schema
pnpm --filter @workspace/db run push

# Run seed script
pnpm --filter @workspace/scripts run seed

# Regenerate API client from spec
pnpm --filter @workspace/api-spec run codegen
```
