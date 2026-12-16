# AthleteCore – Gym Management Platform

A multi-gym web app where each gym owner registers, adds staff and manages their own members, fees and attendance. Every gym's data is kept separate.

## Features
- Gym registration and a two-step login (gym account, then admin or manager)
- Admin and manager roles: managers can add and view, only admins can edit or delete
- Admin-managed manager accounts with an activity log of who did what
- Member profiles with encrypted NIC numbers and auto-generated membership numbers
- Search members by name or phone number
- Monthly fee tracking with paid/unpaid status and uploaded payment proof (image or PDF)
- Daily attendance calendar (P / A) with gym closed days
- Admin analytics: monthly revenue, new members and active members (21+ days)

## Tech stack
Next.js, TypeScript, PostgreSQL, REST APIs, Tailwind CSS


## Run locally
1. Install dependencies: `npm install`
2. Create the database:
   ```
   psql -U postgres -c "CREATE DATABASE athletecore;"
   psql -U postgres -d athletecore -f database/schema.sql
   ```
3. Generate two secrets with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` and create `.env.local`:
   ```
   DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/athletecore
   JWT_SECRET=FIRST_SECRET
   DATA_KEY=SECOND_SECRET
   ```
4. Start the app: `npm run dev`, then open http://localhost:3000/signup to register a gym.

## Roadmap
Fingerprint scanner check-in, password reset, rate limiting and hosting.