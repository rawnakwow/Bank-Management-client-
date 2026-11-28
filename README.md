# NexaBank — Advanced Digital Banking Management System

NexaBank is a simulated digital banking platform built with **Next.js App Router, TypeScript, PostgreSQL, Prisma, Auth.js, Redux Toolkit, and RTK Query**. It demonstrates the main workflows of a banking application for three user roles: **Admin, Bank Staff, and Customer**.

The project is intended for academic assessment and software demonstration. It does **not** connect to a real bank, payment network, or external bill-payment provider. All accounts, balances, transfers, loans, and payments are simulated.

> **Assessment alignment:** This README follows the required documentation topics in the *Advanced Digital Banking Management System* project brief. It distinguishes features present in the supplied source code from recommended features that still need implementation or verification.




**GitHub Repository: https://github.com/rawnakwow/Bank-Management-client-**

**Live Demo: Add your deployed Vercel URL here.](https://bank-management-mocha.vercel.app/**
---

## Table of Contents

- [Project Overview](#project-overview)
- [Technology Stack](#technology-stack)
- [Application Features](#application-features)
- [User Roles and Permissions](#user-roles-and-permissions)
- [Redux Toolkit Architecture](#redux-toolkit-architecture)
- [RTK Query Implementation](#rtk-query-implementation)
- [Authentication Strategy](#authentication-strategy)
- [Transaction Processing Logic](#transaction-processing-logic)
- [Database Structure](#database-structure)
- [Security Implementation](#security-implementation)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Local Setup Instructions](#local-setup-instructions)
- [Demo Credentials](#demo-credentials)
- [Deployment Instructions](#deployment-instructions)
- [Feature Status and Recommended Enhancements](#feature-status-and-recommended-enhancements)
- [Known Limitations](#known-limitations)
- [Troubleshooting](#troubleshooting)

---

## Project Overview

NexaBank provides role-based banking workspaces and simulated banking operations.

### Main objectives

- Provide separate workspaces for Admin, Bank Staff, and Customer.
- Support customer registration, verification, and account creation.
- Support multiple bank accounts for a customer.
- Process internal account-to-account transfers.
- Support deposit and withdrawal requests with an approval workflow.
- Support loan applications, staff review, administrative decisions, disbursement, and installment repayment.
- Maintain transaction records and account ledger entries.
- Provide dashboards, transaction history, charts, CSV statements, and PDF receipts.
- Enforce authentication, authorization, account ownership, and server-side financial validation.

### Live project links

- **GitHub repository:** https://github.com/rawnakwow/Bank-Management-client-
- **Live application:** Add the deployed Vercel URL here after a successful deployment.

---

## Technology Stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 App Router |
| Language | TypeScript |
| UI | React 19 |
| Styling | Tailwind CSS 4 |
| Authentication | Auth.js / NextAuth |
| Database | PostgreSQL |
| ORM and database access | Prisma 7 with PostgreSQL adapter |
| Global state | Redux Toolkit |
| API data fetching and caching | RTK Query |
| Form validation | Zod and React Hook Form |
| Password/PIN hashing | bcryptjs |
| Charts | Recharts |
| PDF receipts | jsPDF |
| Email delivery utility | Nodemailer |

The project uses a feature-based Redux structure and server-side banking services rather than placing all business logic inside React components.

---

## Application Features

### 1. Admin Dashboard and Management

The Admin workspace provides access to bank-wide management operations.

Current source-code functionality includes:

- View the administrative dashboard and banking statistics.
- View and search customer records.
- View customer details and recent transaction history.
- Verify customer information.
- Activate, deactivate, or block customer profiles.
- View bank accounts.
- Create customer bank accounts.
- Update account settings, including account status and transaction limits.
- Freeze or unfreeze accounts through account-status management.
- Review and flag transactions.
- Approve or reject deposit and withdrawal requests.
- Review, approve, or reject loan applications.
- View loan information and repayment installments.

Administrative decisions are handled by server-side functions with role checks.

### 2. Bank Staff Workspace

Bank Staff can perform customer-service and operational tasks.

Current source-code functionality includes:

- Register new customers.
- View and search customers.
- Verify customer information.
- Create customer bank accounts.
- View account information.
- View transaction records.
- Search transactions by reference.
- Filter transactions by date, type, and status.
- Flag suspicious transactions and provide a reason.
- Review loan applications.
- Add internal loan notes and move eligible applications to `UNDER_REVIEW`.

Staff cannot approve loan applications, approve deposit or withdrawal requests, or update administrator-only account settings.

### 3. Customer Dashboard

Each customer has a personal banking workspace.

Current source-code functionality includes:

- View personal account information and balances.
- View multiple accounts belonging to the same customer.
- View recent transactions.
- View deposits, withdrawals, and account activity.
- Transfer funds to another eligible account inside the simulated bank.
- Submit deposit requests.
- Submit withdrawal requests.
- Apply for loans.
- Track loan status and installments.
- Repay the next outstanding loan installment using a transaction PIN.
- Make simulated bill payments.
- View account statements and download CSV files.
- Download PDF transaction receipts.

### 4. Account Management

Supported account types:

- Savings Account
- Current Account
- Business Account

Account records include an account number, owner, type, status, balance, daily limit, single-transaction limit, minimum balance, and creation date.

Supported account statuses:

- `ACTIVE`
- `FROZEN`

Customer profile statuses:

- `ACTIVE`
- `INACTIVE`
- `BLOCKED`

### 5. Fund Transfers

Customers can transfer funds using the recipient's account number.

The transfer workflow validates:

- Source account ownership.
- Source and recipient account status.
- Recipient account existence.
- Available balance and minimum balance.
- Single-transaction limit.
- Daily transfer limit.
- Transaction PIN.
- Duplicate request/idempotency key.

A successful transfer updates the sender and receiver balances inside a database transaction and creates corresponding debit and credit ledger entries.

### 6. Deposit and Withdrawal Requests

Customers can submit deposit or withdrawal requests with an account, amount, and description.

Request statuses:

- `PENDING`
- `APPROVED`
- `REJECTED`

An administrator reviews the request. When approved, the system updates the account balance and creates a corresponding transaction and ledger entry. Rejected requests retain the decision reason.

### 7. Loan Management

The loan workflow includes:

1. Customer submits a loan application.
2. Staff reviews the application and may add an internal note.
3. The application moves to `UNDER_REVIEW`.
4. Admin approves or rejects the application.
5. An approved loan is recorded through a loan-disbursement transaction.
6. The system creates an installment schedule.
7. The customer can repay the next outstanding installment using the transaction PIN.

Loan statuses:

- `PENDING`
- `UNDER_REVIEW`
- `APPROVED`
- `REJECTED`
- `ACTIVE`
- `COMPLETED`

**Note:** The current loan disbursement logic describes a simulated zero-interest loan. This is an educational workflow, not a real credit or interest calculation service.

### 8. Transactions, Statements, and Receipts

Supported transaction types:

- Deposit
- Withdrawal
- Fund Transfer
- Loan Disbursement
- Loan Repayment

Transaction records include a unique reference, actor, sender/receiver where applicable, amount, fee, description, status, and timestamp.

The transaction workspace supports:

- Transaction history.
- Search by transaction reference.
- Date filtering.
- Type and status filtering.
- Pagination (15 records per page).
- Manual suspicious-transaction flagging by Admin or Staff.
- PDF transaction receipt generation.

Customers can retrieve account statement entries for a date range and export them as CSV.

### 9. Simulated Bill Payments

The project contains a bill-payment catalogue for example categories such as electricity, gas, water, telecom, TV, education, insurance, and government services.

The current implementation:

- Validates the selected biller and account-number format.
- Checks account ownership and account status.
- Checks available balance and the single-transaction limit.
- Calculates a 0.5% convenience fee.
- Debits the account and records a transaction and ledger entry.

**Important:** This is a simulated payment workflow. It does not submit payments to DESCO, DPDC, WASA, telecom operators, universities, insurers, government systems, or any external biller.

### 10. Data Visualization

The dashboard uses Recharts for visual summaries, including account and transaction distribution/activity views. Dashboard information is requested through the server-backed dashboard API rather than being described as a live connection to an external banking data source.

---

## User Roles and Permissions

Authorization is enforced in server-side code. The interface also checks the user's role before rendering the corresponding workspace.

| Capability | Admin | Bank Staff | Customer |
|---|:---:|:---:|:---:|
| View bank-wide dashboard | Yes | Operational workspace | No |
| View own dashboard | Yes | Yes | Yes |
| Register customers | Yes | Yes | No |
| Search/view customers | Yes | Yes | Own profile only |
| Verify customer information | Yes | Yes | No |
| Activate/deactivate/block customers | Yes | No | No |
| Create bank accounts | Yes | Yes | No |
| Update account settings and limits | Yes | No | No |
| View account information | All accounts | Operational access | Own accounts |
| Transfer funds | No | No | Yes |
| Submit deposit/withdrawal requests | No | No | Yes |
| Approve/reject deposit/withdrawal requests | Yes | No | No |
| View transaction records | Bank-wide | Operational access | Own transactions |
| Flag transactions | Yes | Yes | No |
| Apply for a loan | No | No | Yes |
| Review loans and add internal notes | No | Yes | No |
| Approve/reject loans | Yes | No | No |
| Repay a loan installment | No | No | Yes |
| Simulated bill payment | No | No | Yes |

The server derives the authenticated user from the session and checks the user's current database role and status. Customer-owned resources are scoped to the authenticated customer.

---

## Redux Toolkit Architecture

Redux Toolkit is used for global client-side state management.

### Store configuration

The store is configured in:

- `src/redux/store.ts`
- `src/redux/provider.tsx`
- `src/redux/hooks.ts`
- `src/redux/base-api.ts`

The store combines feature slices and the RTK Query API reducer.

### Feature slices

| Slice | Responsibility |
|---|---|
| `authSlice` | Client authentication/user state |
| `accountsSlice` | Account-related client state and selected account |
| `transactionsSlice` | Transaction-related client state |
| `loansSlice` | Loan-related client state |

Feature files are organized under `src/features/`.

### Typed hooks

The application provides typed Redux hooks:

- `useAppDispatch`
- `useAppSelector`

Use these hooks in client components instead of untyped access to the Redux store.

---

## RTK Query Implementation

RTK Query is configured through `createApi` and `fetchBaseQuery`.

**Base API:** `src/redux/base-api.ts`

The base API:

- Uses `/api` as its base URL.
- Sends same-origin credentials.
- Defines cache tags for accounts, transactions, requests, loans, customers, dashboard, and authentication.

Feature endpoints are injected into the shared API:

| Feature file | Main query/mutation |
|---|---|
| `src/features/accounts/accountsApi.ts` | `getAccounts` |
| `src/features/customers/customersApi.ts` | `getCustomers` |
| `src/features/dashboard/dashboardApi.ts` | `dashboard`, `me`, `operation` |
| `src/features/loans/loansApi.ts` | `getLoans` |
| `src/features/requests/requestsApi.ts` | `getRequests` |
| `src/features/transactions/transactionsApi.ts` | `getTransactions` |

The dashboard API also provides a shared mutation that invalidates relevant cache tags after banking operations.

---

## Authentication Strategy

The application uses Auth.js / NextAuth with JWT-based sessions.

### Current authentication methods

1. **Email and password:** Credentials provider validates the submitted data and compares the password against the stored bcrypt hash.
2. **Google OAuth:** Optional provider. It is enabled only when both Google OAuth environment variables are configured. Google sign-in checks the email and local user status; a new Google user is provisioned with the Customer role.

### Session configuration

- Session strategy: JWT
- Maximum session age: 8 hours
- Sign-in page: `/login`
- Auth route: `/api/auth/[...nextauth]`

The server-side `actor()` function retrieves the authenticated user from the session and checks the current user record and account status before protected banking operations.

**Authentication limitation:** Phone OTP and sensitive-operation two-factor authentication are not complete end-to-end in the supplied source. Do not treat them as enabled production security features.

---

## Transaction Processing Logic

Financial operations are implemented in server-side services in `src/server/banking.ts`.

### Transfer workflow

1. Authenticate the customer.
2. Validate the transfer request with the Zod schema.
3. Validate the transaction PIN.
4. Check the source account and ownership.
5. Check recipient account existence and status.
6. Validate available balance and account limits.
7. Check the idempotency key and request fingerprint.
8. Execute sender debit, receiver credit, transaction creation, and ledger-entry creation in a database transaction.
9. Return the transaction reference.

### Transaction consistency

The banking service uses Prisma database transactions with serializable isolation for core financial workflows. Serialization conflicts (`P2034`) are retried a limited number of times.

The transaction model stores an idempotency key and request fingerprint for supported repeatable operations. Transaction entries record debit and credit movements against the relevant accounts.

### Deposit and withdrawal workflow

Requests are first stored as `PENDING`. An administrator's approval or rejection is processed in a database transaction. Approved requests update the account balance and create a transaction record and ledger entry.

### Loan workflow

Loan approval creates a disbursement transaction and installment records. Repayment debits the customer's selected loan account and records a loan-repayment transaction.

---

## Database Structure

The database is PostgreSQL and is accessed through Prisma.

The Prisma schema is located at `prisma/schema.prisma`.

### Main models

| Model | Purpose |
|---|---|
| `User` | Customer, Staff, and Admin identity, role, status, password hash, and PIN hash |
| `BankAccount` | Account number, owner, type, status, balance, and limits |
| `Transaction` | Banking transaction reference, type, status, amount, fee, and participants |
| `TransactionEntry` | Debit/credit ledger entries associated with a transaction and account |
| `BankingRequest` | Deposit and withdrawal request workflow |
| `Loan` | Loan application, decision, outstanding amount, and disbursement reference |
| `Installment` | Scheduled loan repayments and payment status |
| `LoanNote` | Internal staff notes attached to loan applications |
| `AuditLog` | Records selected administrative and operational actions |
| `PinAttempt` | Tracks transaction PIN attempts |
| `SecurityOtp` | Data model reserved for sensitive-operation OTP verification |

### Important relationships

- One user can own multiple bank accounts.
- One user can submit multiple loan applications.
- One bank account can have multiple transactions and banking requests.
- A transaction can have multiple ledger entries.
- A loan can have multiple installments and internal notes.
- A loan disbursement and installment repayment can be linked to transaction records.

Balances and financial amounts use Prisma Decimal fields rather than JavaScript floating-point values for the main banking data model.

---

## Security Implementation

The supplied source code includes the following protections:

- Passwords are stored as bcrypt hashes, not plain text.
- Transaction PINs are stored as bcrypt hashes.
- Server-side authentication is required for protected banking API routes.
- Role checks restrict privileged operations.
- Customer account, transaction, and loan queries are scoped to the authenticated customer where applicable.
- Account and account-owner status are checked before financial operations.
- Available balance and minimum-balance checks are performed on the server.
- Transfer single-transaction and daily limits are validated on the server.
- Transaction PIN attempts are rate-limited.
- Core transfer and repayment operations use database transactions and idempotency checks.
- Zod schemas validate request payloads.
- Selected management actions are written to audit logs.
- Core catch-all API write requests include an origin check.

### Security and deployment warning

This project is a simulated assessment application. It has not been independently security-audited and must not be used to hold real funds, process real payments, or store real banking credentials. Before any production use, complete a security review, implement and test the remaining security controls, review database permissions, and use a proper secrets-management process.

---

## Project Structure

```text
Bank-Management-client/
│
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── supabase-lockdown.sql
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── [role]/
│   │   │   ├── [section]/
│   │   │   └── layout.tsx
│   │   ├── api/
│   │   │   ├── [...path]/
│   │   │   ├── auth/
│   │   │   ├── bill-pay/
│   │   │   └── security/
│   │   ├── institutional-access/
│   │   ├── login/
│   │   └── workspace/
│   │
│   ├── components/
│   │   ├── forms/
│   │   ├── home/
│   │   ├── layout/
│   │   ├── portal/
│   │   ├── security/
│   │   └── ui/
│   │
│   ├── features/
│   │   ├── accounts/
│   │   ├── auth/
│   │   ├── customers/
│   │   ├── dashboard/
│   │   ├── loans/
│   │   ├── requests/
│   │   └── transactions/
│   │
│   ├── lib/
│   ├── redux/
│   ├── schemas/
│   ├── server/
│   └── types/
│
├── next.config.ts
├── package.json
├── package-lock.json
├── prisma.config.ts
└── tsconfig.json
```

### Important source directories

- `src/app/` — Next.js App Router pages and API routes.
- `src/components/` — Reusable UI, homepage, dashboard, forms, and portal components.
- `src/features/` — Redux slices and RTK Query feature endpoints.
- `src/redux/` — Store, provider, typed hooks, and base API.
- `src/server/` — Server-side authorization, queries, and banking business logic.
- `src/schemas/` — Zod validation schemas.
- `src/lib/` — Database client, formatting, email utilities, and PDF/CSV helpers.
- `prisma/` — Database schema and seed script.

Generated Prisma client files are under `src/generated/prisma/`. Regenerate them with the Prisma CLI after schema changes.

---

## Environment Variables

Create a `.env` file in the project root. Do not commit this file or expose its values in client-side code.

```env
# PostgreSQL
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
DIRECT_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"

# Auth.js / NextAuth
AUTH_SECRET="REPLACE_WITH_A_RANDOM_SECRET_OF_AT_LEAST_32_CHARACTERS"

# Optional Google OAuth
AUTH_GOOGLE_ID=""
AUTH_GOOGLE_SECRET=""

# Optional Gmail SMTP configuration for email delivery utilities
GMAIL_USER=""
GMAIL_APP_PASSWORD=""

# Optional Twilio Verify configuration for the phone-code sending route
TWILIO_ACCOUNT_SID=""
TWILIO_AUTH_TOKEN=""
TWILIO_VERIFY_SERVICE_SID=""
```

### Variable descriptions

| Variable | Required? | Purpose |
|---|---|---|
| `DATABASE_URL` | Yes | Runtime PostgreSQL connection used by the application |
| `DIRECT_URL` | Yes for Prisma CLI commands | Direct PostgreSQL connection read by `prisma.config.ts` |
| `AUTH_SECRET` | Yes | Auth.js secret; also used by the OTP hashing utility |
| `AUTH_GOOGLE_ID` | Optional | Google OAuth client ID |
| `AUTH_GOOGLE_SECRET` | Optional | Google OAuth client secret |
| `GMAIL_USER` | Optional | Gmail SMTP account used by email utilities |
| `GMAIL_APP_PASSWORD` | Optional | Gmail app password; do not use your normal Gmail password |
| `TWILIO_ACCOUNT_SID` | Optional | Twilio account SID |
| `TWILIO_AUTH_TOKEN` | Optional | Twilio authentication token |
| `TWILIO_VERIFY_SERVICE_SID` | Optional | Twilio Verify service SID |

Generate a strong Auth.js secret, for example:

```bash
openssl rand -base64 32
```

Use separate credentials for development and deployment. Never commit real database passwords, OAuth secrets, SMTP credentials, or Twilio tokens.

---

## Local Setup Instructions

### Prerequisites

- Node.js 20.9 or newer.
- npm.
- PostgreSQL database.
- Git.
- A configured `.env` file.

### 1. Clone the repository

```bash
git clone https://github.com/rawnakwow/Bank-Management-client-
cd Bank-Management-client-
```

### 2. Install dependencies

```bash
npm ci
```

If you intentionally change dependencies, update both `package.json` and `package-lock.json` and commit both files.

### 3. Configure environment variables

Create `.env` in the project root and provide at least:

- `DATABASE_URL`
- `DIRECT_URL`
- `AUTH_SECRET`

The Prisma CLI configuration reads `DIRECT_URL`. The running application uses `DATABASE_URL`.

### 4. Generate the Prisma client

```bash
npx prisma generate
```

### 5. Create/update the database schema

For the initial educational setup:

```bash
npx prisma db push
```

The supplied archive does not include a Prisma migrations history. For a production-grade deployment, introduce and commit a proper migration history rather than relying on `db push` as the long-term schema deployment process.

### 6. Seed demo data

```bash
npx prisma db seed
```

The seed script creates demo Admin, Staff, Customer, and recipient Customer users. It also creates sample customer accounts and opening ledger transactions.

### 7. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### 8. Create a production build locally

```bash
npm run build
```

Start the production server locally with:

```bash
npm run start
```

---

## Demo Credentials

Run the database seed command before using these credentials.

**Shared demo password:** `DemoBank!2026`  
**Shared transaction PIN:** `1234`

| Role | Email | Password |
|---|---|---|
| Admin | `admin@nexabank.demo` | `DemoBank!2026` |
| Bank Staff | `staff@nexabank.demo` | `DemoBank!2026` |
| Customer | `customer@nexabank.demo` | `DemoBank!2026` |
| Recipient Customer | `receiver@nexabank.demo` | `DemoBank!2026` |

### Seeded customer accounts

| Owner | Account number | Type | Opening balance |
|---|---|---|---:|
| Customer | `1000000001` | Savings | ৳85,000 |
| Customer | `1000000002` | Current | ৳40,000 |
| Recipient Customer | `1000000003` | Savings | ৳85,000 |

These are fictional demonstration records. Do not use the demo password or PIN in a public production environment. Change or remove demo users before making the application available beyond the assessment environment.

---

## Deployment Instructions

The project can be deployed to Vercel with a hosted PostgreSQL database.

### 1. Push the source code to GitHub

Commit the application source, `package.json`, and `package-lock.json`.

### 2. Import the repository into Vercel

- Select the correct GitHub repository.
- Select the branch to deploy (normally `main`).
- Set the Root Directory to the folder containing `package.json`.
- Select the Next.js framework preset.

### 3. Add environment variables

Add the required production values in Vercel:

- `DATABASE_URL`
- `DIRECT_URL`
- `AUTH_SECRET`

Add optional OAuth, Gmail, or Twilio variables only if the corresponding integrations are configured and tested.

### 4. Configure the build

Recommended build command:

```bash
npx prisma generate && npm run build
```

The Prisma CLI requires `DIRECT_URL` because it is referenced in `prisma.config.ts`.

Recommended install command:

```bash
npm ci
```

### 5. Prepare the production database

Before using the deployed application:

1. Create the PostgreSQL database.
2. Set the correct production database URLs.
3. Apply the Prisma schema using the deployment process chosen for the database.
4. Seed demo records only if they are needed for evaluation.
5. Verify all role-based demo logins and banking workflows.

Do not run a demo seed against a real banking database.

### 6. Deploy and verify

After deployment, verify:

- The homepage loads.
- Login works.
- Admin, Staff, and Customer workspaces are separated.
- Database-backed dashboard data loads.
- Account and transaction pages load.
- Transfers and approval workflows behave correctly.
- Loan applications and repayments work.
- CSV statements and PDF receipts can be generated.

### 7. Important dependency deployment check

The supplied project source declares `decimal.js` in `package.json`, and the bill-payment API imports it. If Vercel reports:

```text
Module not found: Can't resolve 'decimal.js'
```

check that:

- The deployed commit includes `decimal.js` in `dependencies`.
- The matching `package-lock.json` change is committed.
- Vercel is deploying the latest intended commit, not an older commit.
- The Vercel Root Directory points to the folder containing the correct `package.json`.

The deployment log previously shared for commit `079d678` reported this missing-module error. A successful deployment must be confirmed from a new build log; the error log alone does not establish that the issue has been resolved.

---

## Feature Status and Recommended Enhancements

The project brief includes mandatory requirements and optional bonus recommendations. The following status is based on inspection of the supplied source files, not on a successful end-to-end production test.

| Project brief requirement | Status in supplied source |
|---|---|
| Admin, Staff, and Customer roles | Implemented in server-side role checks |
| Customer registration and verification | Implemented |
| Account creation and account management | Implemented |
| Customer account ownership checks | Implemented in core account and transaction queries |
| Internal fund transfer | Implemented with transactional balance updates |
| Transaction PIN validation | Implemented with bcrypt comparison and attempt limiting |
| Deposit and withdrawal approval workflow | Implemented with Admin decision |
| Loan application and Staff review | Implemented |
| Admin loan approval/rejection and disbursement | Implemented |
| Loan installment schedule and repayment | Implemented |
| Redux Toolkit store and feature slices | Implemented |
| RTK Query base API and feature endpoints | Implemented |
| Recharts dashboards | Present in dashboard components |
| PDF transaction receipts | Implemented |
| CSV account statement export | Implemented |
| Configurable account transaction limits | Account fields and Admin update logic are present |
| Automated suspicious-transaction detection | Not implemented; manual flagging is present |
| Customer banking notifications | Not implemented as a complete notification workflow |
| Two-factor authentication for sensitive operations | Not complete; security OTP API routes are currently placeholders |
| Complete phone OTP sign-in | Not complete end-to-end |
| Complete dark mode | Not implemented in the supplied source |
| External payment gateway/biller integration | Not implemented; bill payment is simulated |

### Recommended next development priorities

1. Complete and test all authentication flows, including any intended OTP verification.
2. Implement notifications for transfers, deposits, withdrawals, and loan decisions.
3. Add rule-based suspicious transaction detection and an Admin review workflow.
4. Implement a consistent light/dark theme across all role workspaces.
5. Add automated unit, integration, and end-to-end tests for financial workflows.
6. Add and maintain Prisma migration files for controlled database changes.
7. Complete a security review of all API routes, account ownership checks, and financial operations.
8. Verify the production build and all major workflows after each deployment.

---

## Known Limitations

- This application is a simulation and does not move real money.
- The bill-payment module does not call external biller/payment APIs.
- The current source has placeholder security OTP send/verify endpoints; they return HTTP `501`.
- Phone-code sending has a Twilio route, but the complete phone OTP authentication flow is not wired end-to-end in the supplied Auth.js configuration.
- Automated notifications and automatic suspicious-transaction detection are not complete.
- The email OTP send route references an `emailOtp` Prisma delegate, but the supplied Prisma schema defines `SecurityOtp` and does not define an `EmailOtp` model. Reconcile this schema/service mismatch before enabling email OTP.
- The supplied project archive does not contain a Prisma migrations history.
- No automated test script is currently defined in `package.json`.
- A successful production build and deployment must be verified using the latest committed source and the target deployment environment.

---

## Troubleshooting

### `Module not found: Can't resolve 'decimal.js'`

Run:

```bash
npm install decimal.js@10.6.0
```

Then commit both dependency files:

```bash
git add package.json package-lock.json
git commit -m "Fix decimal.js dependency"
git push origin main
```

Deploy the new commit in Vercel.

### Prisma cannot find `DIRECT_URL`

Add `DIRECT_URL` to the root `.env` file for local Prisma CLI commands and to the Vercel environment variables for deployment builds.

### Database connection fails

Check:

- PostgreSQL server availability.
- Database name, username, password, host, and port.
- SSL requirements of the database provider.
- `DATABASE_URL` for application runtime.
- `DIRECT_URL` for Prisma CLI configuration.

### Demo login fails

1. Confirm that the database is connected.
2. Run `npx prisma db push`.
3. Run `npx prisma db seed`.
4. Use the exact demo email and password listed above.
5. Check whether the demo user already exists with a different password; the seed uses `upsert` with an empty update object and does not reset existing users' passwords.

### Deployment uses an older version

Check the commit hash shown in Vercel's deployment log. Confirm that the latest source and dependency lockfile are committed to the branch connected to Vercel. Redeploy the new commit rather than retrying an old failed deployment.

---

## Project Disclaimer

NexaBank is an educational digital banking simulation created to demonstrate modern web application architecture, role-based access, database-backed financial workflows, transaction consistency, and user-interface design.

All demo users, balances, account numbers, transactions, and loan records are fictional. The system must not be used as a real banking service.
