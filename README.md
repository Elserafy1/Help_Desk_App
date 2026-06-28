# HelpDesk Lite

A lightweight internal helpdesk web application for submitting, tracking, and resolving support requests.

**Submit, track, and resolve internal support requests in one lightweight workspace.**

## Tech Stack

- **Backend:** Node.js, Express.js, Prisma ORM, SQLite
- **Frontend:** React, Vite, Tailwind CSS, Axios, React Router
- **Auth:** JWT + bcrypt password hashing

## Project Structure

```
helpdesk-lite/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── index.js
│   │   ├── constants.js
│   │   ├── middleware/auth.js
│   │   ├── routes/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── utils/
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js 18+ and npm

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
npm run db:setup
npm run dev
```

The API runs at **http://localhost:3001**.

### 2. Frontend (new terminal)

```bash
cd frontend
npm install
npm run dev
```

The app runs at **http://localhost:5173**.

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Employee | employee@demo.com | Employee123! |
| Support | support@helpdesklite.com | Support123! |
| Manager/Admin | manager@helpdesklite.com | Manager123! |

## Role Handling & Reserved Emails

- **Employee signup** is open on `/signup` and always creates `EMPLOYEE` accounts.
- **Support** and **Manager** accounts cannot be created via public signup.
- Reserved emails blocked at signup:
  - `support@helpdesklite.com`
  - `manager@helpdesklite.com`
- Attempting signup with a reserved email returns: **"This email is reserved for internal staff."**
- Managers create additional support accounts from **Admin → Create Support Account**.

## Features by Role

### Employee
- Submit tickets with category, priority, and optional due date
- View own tickets only
- Reply when status is *Waiting for User*
- Close resolved tickets
- Browse FAQ and manage profile

### Support Staff
- View/filter/search all tickets
- Assign tickets (self or via manager)
- Update status, priority, internal/public comments
- Mark duplicates and link to originals
- Manage FAQ entries

### Manager/Admin
- Dashboard metrics and delayed ticket overview
- Manage users and create support accounts
- Full ticket control (assign, status, priority)
- FAQ management

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/signup | Employee registration |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Current user |
| POST | /api/auth/change-password | Change password |
| GET/PUT | /api/users/me | Profile |
| GET | /api/users/admin/users | List users (manager) |
| POST | /api/users/admin/support-users | Create support user |
| POST/GET | /api/tickets | Create / list tickets |
| GET | /api/tickets/my | Employee tickets |
| GET/PUT | /api/tickets/:id/* | Ticket details & updates |
| GET/POST/PUT/DELETE | /api/faqs | FAQ CRUD |
| GET | /api/dashboard/* | Role dashboards |

## Environment Variables

Copy `backend/.env.example` to `backend/.env`:

```
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key"
PORT=3001
```

## Scripts

**Backend**
- `npm run dev` — start API with watch mode
- `npm run db:setup` — push schema + seed demo data
- `npm run db:seed` — re-run seed script

**Frontend**
- `npm run dev` — start Vite dev server
- `npm run build` — production build

## Duplicate Detection

When creating a ticket, the API checks for open tickets from the same user with the same category and similar title. If found, the UI warns: *"You may already have a similar open ticket."* Users can view the existing ticket or continue creating a new one.

## License

MIT — internal MVP for local development and learning.
