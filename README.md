# CareSlot

CareSlot is a doctor appointment booking system for patients, doctors and admins, built with React, Express and MongoDB.

**Live demo:** https://careslot-rouge.vercel.app

## Features

**Patients**

- Browse doctors and filter them by specialty or name
- See each doctor's open slots for the next two weeks
- Book, reschedule and cancel appointments; changes close 24 hours before the visit by default
- Edit their profile and change their password

**Doctors**

- Set weekly working hours, slot length and time off
- Approve or decline requests with a note for the patient
- Mark visits as completed and see upcoming and past appointments
- Dashboard with today's schedule and weekly stats

**Admins**

- Approve new doctors, and block, unblock or delete users
- Manage specialties and doctor accounts
- View all appointments
- Set the booking rules: cancellation window, booking window and default slot length

**Platform**

- Sign-up sends a confirmation email; doctors also wait for admin approval
- Patients get an email when an appointment is booked, rescheduled, confirmed or declined
- Appointment statuses: `pending`, `confirmed`, `completed`, `cancelled`
- Double booking is blocked by unique database indexes, so two people can never hold the same slot even when they book at the same moment

## Tech stack

| Part     | Tools                                                                                       |
| -------- | ------------------------------------------------------------------------------------------- |
| Frontend | React 19, Vite, React Router, Redux Toolkit (RTK Query), React Hook Form, Zod, Tailwind CSS |
| Backend  | Node.js 24, Express 5, Mongoose, JSON Web Tokens, bcrypt, Nodemailer, Helmet                |
| Database | MongoDB (MongoDB Atlas in production)                                                       |
| Testing  | Node test runner with an in-memory MongoDB for the API, Vitest for the frontend             |
| Delivery | GitHub Actions for CI, Vercel for hosting                                                   |

## Project structure

```
backend/
  app.js            Express app and entry point
  config/           environment, mailer, CORS and rate limits
  controllers/      request handlers per resource
  database/         MongoDB connection
  middlewares/      auth, roles, security and error handling
  models/           Mongoose schemas
  routes/           URL to controller mapping under /api/v1
  scripts/          demo data seeding
  tests/            API tests
  utils/            scheduling, emails, tokens and validation helpers
frontend/
  src/app/          Redux store
  src/components/   shared UI
  src/features/     one folder per feature (auth, booking, admin, ...)
  src/layouts/      page shells and navigation
  src/lib/          API client and shared helpers
  src/mocks/        optional mock API for demos without a backend
vercel.json         deploys both folders as one Vercel project
```

## Run it locally

You need Node.js 24 or newer and a MongoDB database, either MongoDB Atlas or a local server.

**1. Backend**

```bash
cd backend
npm install
cp .env.example .env
```

Fill in `backend/.env`:

- `MONGODB_URI`: your MongoDB connection string
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`: two different random strings of at least 32 characters, for example from `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
- `SEED_PASSWORD`: a password of your own for the demo accounts
- The `SMTP_*` values if you want real emails (see [Emails](#emails))

Then load the demo data and start the API on http://localhost:5000:

```bash
npm run seed
npm run dev
```

`npm run seed` only runs on an empty database. If the database already has data it stops, changes nothing and prints the option needed to delete everything first. It creates `patient@careslot.test`, `doctor@careslot.test` and `admin@careslot.test`, all with your `SEED_PASSWORD`.

To add an admin to a database that is already in use, run `npm run create-admin`. It asks for the name, email and password and changes nothing else.

**2. Frontend**

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173. Vite forwards `/api` requests to the backend.

To try the frontend without a backend, set `VITE_USE_MOCKS=true` in `frontend/.env`. A mock API then runs in the browser.

## Environment variables

Backend (`backend/.env`):

| Name                                      | Purpose                                                      |
| ----------------------------------------- | ------------------------------------------------------------ |
| `MONGODB_URI`                             | MongoDB connection string                                    |
| `MONGODB_DB`                              | Database name, `careslot` by default                         |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | Token signing keys, at least 32 characters each              |
| `ACCESS_TOKEN_TTL`, `REFRESH_TOKEN_DAYS`  | Session lengths, `15m` and `7` by default                    |
| `CLIENT_URL`                              | Frontend address, used for CORS and the links in emails      |
| `APP_TIMEZONE`                            | Clinic time zone, `Africa/Cairo` by default                  |
| `COOKIE_SAME_SITE`                        | Refresh cookie SameSite mode, `lax` by default               |
| `TRUST_PROXY`                             | Number of proxies in front of the API; set `1` behind Vercel |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`   | Mail server; leave `SMTP_HOST` empty to skip sending emails  |
| `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`     | Mail login and sender address                                |
| `SEED_PASSWORD`                           | Password for the demo accounts, needed by `npm run seed`     |

Frontend (`frontend/.env`):

| Name                   | Purpose                                                                      |
| ---------------------- | ---------------------------------------------------------------------------- |
| `VITE_API_URL`         | API base path, `/api/v1` by default                                          |
| `VITE_USE_MOCKS`       | `true` runs the in-browser mock API                                          |
| `VITE_CLINIC_TIMEZONE` | Clinic time zone, `Africa/Cairo` by default; keep it equal to `APP_TIMEZONE` |

## Emails

Any SMTP provider works. With Gmail, turn on 2-Step Verification, create an App Password at https://myaccount.google.com/apppasswords, then set:

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your.address@gmail.com
SMTP_PASS=your-app-password
MAIL_FROM="CareSlot <your.address@gmail.com>"
```

## Scripts

| Folder   | Command                | What it does                              |
| -------- | ---------------------- | ----------------------------------------- |
| backend  | `npm run dev`          | Start the API and restart it on changes   |
| backend  | `npm start`            | Start the API                             |
| backend  | `npm run seed`         | Load demo data into an empty database     |
| backend  | `npm run create-admin` | Add an admin without changing other data  |
| backend  | `npm test`             | Run the API tests on an in-memory MongoDB |
| both     | `npm run lint`         | Lint the code                             |
| both     | `npm run format:check` | Check formatting                          |
| frontend | `npm test`             | Run the unit tests                        |
| frontend | `npm run build`        | Build the production bundle               |

The backend tests start their own in-memory MongoDB, so they never touch your real database.

## API

All endpoints live under `/api/v1`. Responses look like `{ "success": true, "data": ... }`, and errors like `{ "success": false, "message": "...", "errors": { ... } }`.

| Area         | Endpoints                                                                                                                                                                                                 |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth         | `POST /auth/register`, `/auth/verify-email`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`; `GET /auth/me`; `PATCH /auth/password`                      |
| Doctors      | `GET /doctors?specialty&q&maxFee&minRating&freeWithin&sort&page&pageSize`, `/doctors/:id`, `/doctors/:id/slots`; `GET`/`PATCH /doctors/me`; `GET`/`PUT /doctors/me/availability`; `GET /doctors/me/stats` |
| Appointments | `GET`/`POST /appointments`; `PATCH /appointments/:id/cancel`, `/reschedule`, `/status`, `/note`                                                                                                           |
| Patients     | `GET`/`PATCH /patients/me`                                                                                                                                                                                |
| Specialties  | `GET /specialties`; `POST`, `PATCH /:id`, `DELETE /:id` for admins                                                                                                                                        |
| Settings     | `GET /settings`; `PUT /admin/settings` for admins                                                                                                                                                         |
| Admin        | `GET /admin/stats`, `/admin/users?role&status&q&page&pageSize`; `PATCH /admin/users/:id/status`; `DELETE /admin/users/:id`; `POST`, `GET`, `PATCH /admin/doctors`                                         |

## Security

- Access tokens last 15 minutes and are kept in memory only. A refresh token in an `httpOnly`, `SameSite` cookie renews them.
- Blocking a user or changing a password ends all of that user's sessions.
- Passwords are hashed with bcrypt; login takes the same time and gives the same answer for unknown emails and wrong passwords.
- Every route checks the user's role, and users can only reach their own appointments. Others get a 404.
- Login, sign-up and password routes are rate limited. Helmet and a strict Content Security Policy set the security headers.
- Request bodies are cleaned of MongoDB operators, and search text is escaped before it is used in a query.
- Confirmation and reset links are single-use random tokens, and only their hashes are stored.

## Deployment

The app runs on Vercel as one project. `vercel.json` sends `/api/*` to the Express backend and everything else to the React build, so the site and the API share one domain.

The API runs in Vercel's Cape Town region (`cpt1`), set by `regions` in `vercel.json`, because the Atlas cluster is in AWS Cape Town (`af-south-1`). Keep the two together: if the database moves, change `regions` to the closest Vercel region, otherwise every query crosses the distance between them.

Security headers for the pages are set on the frontend service in `vercel.json`. Built files under `/assets` have hashed names, so browsers keep them for a year. Signed-out requests to `/settings` and `/specialties` are cached on Vercel for one minute.

Set these environment variables in the Vercel project: `MONGODB_URI`, `MONGODB_DB`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL`, `TRUST_PROXY=1`, `APP_TIMEZONE`, and the `SMTP_*` values. In MongoDB Atlas, allow network access from `0.0.0.0/0`, because Vercel's servers have no fixed IP addresses.

GitHub Actions (`.github/workflows/ci.yml`) lints, format-checks, tests and builds both apps on every push and pull request.
