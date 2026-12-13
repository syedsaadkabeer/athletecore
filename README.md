# AthleteCore – Gym Management Ecosystem

A web app for managing a gym's members and fee payments.

## Features
- Login with admin and manager roles (only admins can delete members)
- Member registration, editing and search
- Fee payment recording and payment history
- Dashboard with active members and monthly collections

## Tech stack
Next.js, TypeScript, PostgreSQL, REST APIs, Tailwind CSS

## Run locally
1. Install dependencies: `npm install`
2. Create the database:
   ```
   psql -U postgres -c "CREATE DATABASE athletecore;"
   psql -U postgres -d athletecore -f database/schema.sql
   ```
3. Create `.env.local`:
   ```
   DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/athletecore
   JWT_SECRET=YOUR_LONG_RANDOM_SECRET
   ```
4. Create an admin:
   ```
   node --env-file=.env.local database/create-user.mjs "Name" you@example.com YourPassword admin
   ```
5. Start the app: `npm run dev`, then open http://localhost:3000