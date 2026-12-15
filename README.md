# NANDANA VANAM — Gruhapravesham invitation

A responsive React + TypeScript invitation site with an animated wooden entrance, countdown, event schedule, venue links, Google Calendar link and Supabase RSVP storage.

## Run locally
1. Install Node.js 20 or later.
2. In this folder run `npm install`.
3. Copy `.env.example` to `.env` and fill in your Supabase project URL and anon key.
4. Run `npm run dev`, then open the local URL shown by Vite.

## Enable RSVP storage
1. Create a free project at https://supabase.com/.
2. Open **SQL Editor**, paste `supabase-schema.sql`, and run it.
3. Copy the Project URL and anon/public key from **Project Settings → API** into `.env`.
4. Restart `npm run dev`. Do not put a service-role key in a browser app.

Without Supabase credentials the invitation still works, but RSVP submission will show a setup message and will not pretend the response was saved.

## Free hosting
- Push this folder to a GitHub repository.
- Import the repository into https://vercel.com/ or https://www.netlify.com/.
- Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as build environment variables.
- Deploy. Vite build command: `npm run build`; output folder: `dist`.

## Invitation details
All names, date, times, venue and map URL are maintained in `src/App.tsx`.
Countdown uses Asia/Kolkata (IST). The date is 25 December 2026.
