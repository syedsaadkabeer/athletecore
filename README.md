# AthleteCore – Gym Management Platform

A multi-gym web app where each gym owner registers, adds staff and manages their own members, fees and attendance. Every gym's data is kept separate.

## Features
- Gym registration with email verification, and password reset by email link
- Two-step login: gym account first, then admin or manager
- Admin and manager roles: managers can add and view, only admins can edit or delete
- Admin-managed manager accounts, plus an activity log of who did what
- Member profiles with encrypted NIC numbers and editable membership numbers
- Search members by name, phone number or membership number
- One monthly fee per gym, set by the admin in Settings
- Monthly paid/unpaid tracking with uploaded payment proof (JPG, PNG or PDF)
- Attendance calendar (P / A) with gym closed days
- Admin analytics: monthly revenue, new members and active members (21+ days)
- Settings: business name, monthly fee and password

## Tech stack
Next.js, TypeScript, PostgreSQL, REST APIs, Tailwind CSS, Resend (email)

## Run locally
1. Install dependencies: `npm install`
2. Create the database:
   ```
   psql -U postgres -c "CREATE DATABASE athletecore;"
   psql -U postgres -d athletecore -f database/schema.sql
   ```
3. Generate two secrets, running the command twice:
   ```
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
4. Create `.env.local`:
   ```
   DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/athletecore
   JWT_SECRET=FIRST_SECRET
   DATA_KEY=SECOND_SECRET
   APP_URL=http://localhost:3000
   RESEND_API_KEY=optional
   EMAIL_FROM=AthleteCore <onboarding@resend.dev>
   ```
   Without `RESEND_API_KEY`, emails are printed in the terminal instead of being sent.
5. Start the app: `npm run dev`, then open http://localhost:3000/signup
6. Set the monthly fee in **Settings** before recording payments.

## Roadmap
Fingerprint scanner check-in, deployment, and sending email from a custom domain.