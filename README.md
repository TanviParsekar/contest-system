# Contest System

## Overview
This is a backend system built with **Node.js, Express, and Prisma (PostgreSQL)** that allows users to participate in contests, answer questions, calculate scores, maintain a leaderboard, and manage prizes. The system supports multiple user roles with different access levels:

- **Admin**: Full CRUD on contests, manage users, update roles.
- **VIP Users**: Can access VIP and normal contests.
- **Normal Users**: Can access only normal contests.
- **Guests**: Can view contests but cannot participate unless signed up.

## Features

### User Roles & Access
- **Admin**: Access VIP and normal contests; Create, read, update, delete contests; view all users; change user roles.
- **VIP User**: Access VIP and normal contests; participate and submit answers.
- **Normal User**: Access normal contests; participate and submit answers.
- **Guest**: View contest list and contest details without logging in.

### Contest & Question Types
- **Contest access levels**: NORMAL or VIP.
- **Question types**:
  - Single-select (SINGLE)
  - Multi-select (MULTI)
  - True/False (TF)

### Leaderboard & Scoring
- Users scores calculated based on correct answers.
- Leaderboard ranks top participants per contest.
- Prizes awarded to highest scorers.

### User History
- Users can view contest participation history.
- Users can see prizes won.

### Additional Features
- Admin routes for managing contests and users.
- Role updates for users by admin.
- Optional authentication middleware for guest access.
- Proper error handling.
- Rate-limiting applied for API requests.
- Full Postman collection for testing.

## Tech Stack
- Node.js
- Express.js
- Prisma ORM
- PostgreSQL
- Zod for validation
- JWT for authentication
- Rate-limiting for security

## Setup Instructions

1. **Clone the repository**
```bash
git clone <repo-url>
cd <project-folder>
```

2. **Install dependencies**
```bash
npm install
```

3. **Create a .env file**
```bash
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE
JWT_SECRET=your_super_secret_key
PORT=5000
```

4. **Run migrations**
```bash
npx prisma migrate dev --name init
```

5. **Start server**
```bash
npm run dev
```

## API Documentation & Testing

Postman collection included: `ContestSystem.postman_collection.json`

**Endpoints:**

- **Auth**: `/auth/signup`, `/auth/login`
- **Contests**: `/contests`, `/contests/:id`, `/contests/:id/join`, `/contests/:id/submit`, `/contests/:id/leaderboard`
- **Users**: `/users/me/history`, `/users/me/prizes`
- **Admin**: `/admin/contests`,`/admin/contests/:id`, `/admin/users`, `/admin/users/:id/role`

**Testing:**

- All endpoints tested in Postman.
- Guests can view contests.
- VIP/Normal users can participate in contests.
- Admin can perform all CRUD and user management operations.

**Notes:**

- All timestamps use ISO format.
- VIP contests are restricted for Normal users.
- Proper error handling implemented.
- Rate limiting: 200 requests per 15 minutes.
