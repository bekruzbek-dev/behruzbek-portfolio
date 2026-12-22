# BEHRUZBEK® — Portfolio

Modern, responsive Full-stack Developer portfolio built with React, TypeScript, Tailwind CSS, Framer Motion and Supabase.

## Local setup
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in your Supabase project URL and publishable/anon key.
4. Run `npm run dev`.

## Supabase setup
1. Open your Supabase project → SQL Editor.
2. Run the complete `supabase/schema.sql` script.
3. In Authentication, create your administrator user.
4. Run the admin-role SQL statement at the bottom of `supabase/schema.sql`, replacing the email with your own.
5. Add the two Vite environment variables to your hosting provider.

The public site reads published projects from `projects`. If Supabase is not configured yet, it displays built-in sample project cards. Contact form submissions are inserted into `messages`. The private admin panel uses Supabase email/password authentication and database role checks protected by Row Level Security.

## Deploy
Build command: `npm run build`
Output directory: `dist`

Set these environment variables in Cloudflare Pages/Workers build settings:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Only use the public publishable/anon key in the browser. Never put the Supabase service role key in frontend environment variables.
