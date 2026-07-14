# HealthNavo

A full **frontend + backend** for HealthNavo — a doctor consultation / medicine / lab test
platform — built with **Next.js (Pages Router + API Routes)**, **React**, **Tailwind CSS**, and a
lightweight JSON-file database.

## Backend features

- **Database** — `lib/db.js` reads/writes a JSON file at `data-store/db.json`. It's created and
  auto-seeded the first time the app runs (doctors, blogs, one admin account), using the data in
  `/data` as seed content. No separate database server to install.
- **Authentication**
  - Patient login: phone number + OTP (demo mode — any 4-digit code works, no real SMS is sent).
    Issues an httpOnly JWT cookie (`lib/auth.js`).
  - Admin login: email + password (bcrypt-hashed), separate JWT cookie, at `/admin/login`.
- **API routes** (`pages/api/`)
  - `auth/send-otp`, `auth/verify-otp`, `auth/me`, `auth/logout`
  - `auth/admin-login`, `auth/admin-me`, `auth/admin-logout`
  - `doctors` (GET with specialty/city/sort/pagination filters, POST admin-only) and `doctors/[id]`
    (GET/PUT/DELETE, mutations admin-only)
  - `blogs` (GET, POST admin-only) and `blogs/[slug]` (GET/PUT/DELETE, mutations admin-only)
  - `appointments` (GET — your own bookings, or all bookings if admin; POST to create a booking)
  - `payments/create-order`, `payments/verify` — **mock payment gateway**, clearly marked in code
    for where to plug in Razorpay/Stripe
  - `contact` (POST to submit, GET admin-only to view all messages)
- **Admin dashboard** at `/admin/dashboard` (login at `/admin/login`) — add/remove doctors,
  publish/delete blog articles, view all appointments and contact form messages.
  - Default demo login: `admin@healthnavo.com` / `Admin@123` — **change this before deploying**
    (edit the seed in `lib/db.js`, or add an API route to update it).
- **My Health** page at `/my-health` — logged-in patients see their real booked appointments.

## What's still mock / needs a real integration before going live

- **Payments** — `pages/api/payments/*` always succeeds. Replace with real Razorpay/Stripe calls
  and verify the gateway's signature/webhook before marking a booking paid.
- **OTP/SMS** — `pages/api/auth/send-otp.js` doesn't send a real SMS. Wire up a provider like
  Twilio or MSG91, and store a real time-limited, hashed OTP instead of accepting any 4 digits.
- **Database** — the JSON file works well for a prototype/demo but isn't meant for concurrent
  production traffic. For production, swap `lib/db.js` for a real database (Postgres, MongoDB,
  etc.) behind the same function signatures (`readDB`/`writeDB`) or rewrite the API routes against
  an ORM (e.g. Prisma).

## Frontend features

- Sticky header with mega-menu dropdowns, global search, and a secondary sticky nav
- Home page: hero + specialty tiles, "Ask HealthNavo" AI banner, health articles, "Find Doctors by
  City" grid, SEO specialities block with FAQ accordion
- `/specialties` and `/specialties/[slug]` — specialities directory + detail pages with live
  doctor filters (now backed by the API)
- `/doctors/[slug]` — city-based doctor listing with filter + pagination (backed by the API)
- `/book/[slug]` — real booking flow: login gate → choose slot → mock payment → appointment saved
  to the database
- `/blogs`, `/blogs/[slug]`, `/lab-tests`, `/insurance`, `/contact`, `/symptom-checker`,
  `/circle-membership`, `/hospitals-clinics`, `/my-health`
- A signature "folder-tab" card design — a colour-coded tab on every card, echoing the
  colour-coded patient files used in real clinics

## Getting started

This project needs to run on a machine with internet access (for `npm install`).

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The database file is created automatically on first run at
`data-store/db.json` — delete it any time to reset all data back to the seed state.

Admin dashboard: http://localhost:3000/admin/login (`admin@healthnavo.com` / `Admin@123`)

## Project structure

```
healthnavo/
├─ pages/
│  ├─ api/               # backend API routes (auth, doctors, blogs, appointments, payments, contact)
│  ├─ admin/             # admin login + dashboard (protected)
│  ├─ index.js            # home page
│  ├─ specialties/, doctors/, blogs/, book/
│  ├─ my-health.js, lab-tests.js, insurance.js, contact.js, symptom-checker.js, ...
├─ lib/
│  ├─ db.js              # JSON-file database (read/write/seed)
│  └─ auth.js            # JWT + cookie helpers
├─ components/           # Header, Footer, Hero, DoctorCard, SearchBar, LoginModal, ...
├─ data/                 # seed/reference data: specialties, cities, doctors generator, blogs
├─ data-store/           # auto-generated db.json (gitignored)
├─ contexts/             # AppContext (real user session state)
├─ styles/globals.css    # Tailwind + the folder-tab signature style
└─ tailwind.config.js    # brand palette & fonts
```
