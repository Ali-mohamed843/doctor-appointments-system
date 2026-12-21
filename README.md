# Doc

Doctor appointment booking API built with Node.js + Express.

## Features

- Authentication with JWT and role-based access (Admin / Doctor / Patient)
- Doctor availability management
- Appointment booking with double-booking prevention
- Appointment statuses: pending, confirmed, completed, cancelled
- Email confirmations (registration and booking)

## Tech stack

- Node.js + Express
- Database: MongoDB (Mongoose) or PostgreSQL
- JWT for authentication
- Nodemailer for emails

## Getting started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in the values.
3. Run the server:
   ```bash
   npm run dev
   ```

## Environment variables

See `.env.example` for the full list.
