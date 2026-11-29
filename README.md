# Shears & Steel — Premium Barbershop Platform

A production-grade barbershop booking website and admin dashboard built with
**React + TypeScript + Vite + Tailwind + Supabase**.

## What's inside

- A polished public site (hero, services, about, multi-step booking flow,
  footer) with cinematic, niche-specific imagery.
- A real booking engine that respects business hours, blocked dates, slot
  intervals, booking notice, service durations, and busy times from
  `get_booked_slots` using a strict overlap rule (the database re-checks
  every request and refuses double bookings).
- A secure admin dashboard powered by Supabase Auth + an `admin_users` allow-
  list (no fake auth, no email-based admin checks).
- Full CRUD for services, appointments, business hours, blocked dates, and
  barbershop settings — all live and feeding the public site.

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Add your Supabase credentials to .env
#    VITE_SUPABASE_URL=https://<project>.supabase.co
#    VITE_SUPABASE_ANON_KEY=eyJhbGciOi...

# 3. Run the schema in your Supabase SQL editor
#    (see supabase/schema.sql — sets up tables, RLS, booking rules, and seeds defaults)

# 4. Create your first admin
#    a. Add a user in Supabase Auth → Users
#    b. In the SQL editor, run:
#       insert into admin_users (user_id) values ('<that-user-uuid>');

# 5. Start the dev server
npm run dev
```

Visit `http://localhost:5173` for the public site and
`http://localhost:5173/admin/login` to access the dashboard.

## Project layout

```
src/
  components/
    public/   # Navbar, Hero, Services, About, Booking, Footer
    admin/    # Layout, Sidebar, ProtectedRoute
    ui/       # Modal, StatusBadge, Brand, Loader, ConfigNotice
  context/    # AuthContext, ToastContext
  hooks/      # useSettings
  lib/        # supabase client, types, utils, availability, images
  pages/      # Home, Login + admin/*
  index.css   # Tailwind + design system
supabase/
  schema.sql  # Tables, RLS, seed data
```

## Notes

- Image URLs live in `src/lib/images.ts` — swap any of them to retheme.
- All times are stored as `HH:MM:SS` and dates as `YYYY-MM-DD`. Real `Date`
  objects are only constructed via `combineDateAndTime()` in `lib/utils.ts`.
- Slots are normalised as `{ start: Date, end: Date, label: string }` (see
  `lib/availability.ts`).

## Troubleshooting

### Database setup is out of date

"Online booking needs a database update." means this Supabase project was created with an earlier version of the setup SQL, before the booking rules (the busy times function and the business time zone).

- The Full Setup SQL is for a new, empty project; on an existing project it stops at the first table that already exists.
- A site that isn't live yet: create a new Supabase project, run the latest Full Setup SQL from the guide, and update the two environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
- A live site with real bookings: don't delete anything; contact Profit Studio support at https://profitstudio.app/support for help updating the existing database.
