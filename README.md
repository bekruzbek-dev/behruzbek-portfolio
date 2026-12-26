# Behruzbek — Full-Stack Developer Portfolio

A modern, responsive portfolio built to present selected projects, technical interests, and ways to get in touch.

**Stack:** React · TypeScript · Tailwind CSS · Framer Motion · Supabase · Vite

## Overview

This repository contains the source code for my developer portfolio. The interface is designed to be responsive, clear, and focused on real projects rather than decorative metrics.

### Core capabilities

- Responsive React interface for desktop, tablet, and mobile
- Motion and interaction effects powered by Framer Motion
- Project content loaded from Supabase, with sample project cards available when Supabase is not configured
- Contact form submissions stored in Supabase
- Private admin area using Supabase authentication and database role checks
- Row Level Security (RLS) for database access control

## Selected projects

| Project | Description | Repository |
| --- | --- | --- |
| 7-MAKTAB | School website with news, gallery, administration, and school information | [maktab-tizim](https://github.com/bekruzbek-dev/maktab-tizim) |
| ITEX School | Educational website project | [ITEX-school](https://github.com/bekruzbek-dev/ITEX-school) |
| Chevrolet 3D Showroom | Interactive 3D showroom concept | [chevrolet-3d-showroom](https://github.com/bekruzbek-dev/chevrolet-3d-showroom) |
| BREND ROWS | Android shopping application project | [brend-rows-app](https://github.com/bekruzbek-dev/brend-rows-app) |
| OVOZ | Browser-based voice assistant prototype | [OVOZ](https://github.com/bekruzbek-dev/OVOZ) |

## Tech stack

- **Frontend:** React 19, TypeScript, Tailwind CSS 4, Vite
- **Animation:** Framer Motion
- **Backend services:** Supabase
- **Icons:** Lucide React

## Run locally

### Requirements

- Node.js 20 or newer
- npm

### Installation

```bash
git clone https://github.com/bekruzbek-dev/behruzbek-portfolio.git
cd behruzbek-portfolio
npm install
```

Create a `.env` file in the project root and configure:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

The production output is generated in `dist/`.

## Supabase configuration

1. Open the Supabase project connected to this portfolio.
2. Run the SQL in `supabase/schema.sql` using the Supabase SQL Editor.
3. Create the administrator account in Supabase Authentication.
4. Configure the administrator role using the SQL instructions included in the schema.
5. Add the environment variables to your deployment environment.

The project uses the public Supabase publishable/anon key in the browser. **Never expose a Supabase service-role key in frontend code or public environment variables.**

## Deployment

- Build command: `npm run build`
- Output directory: `dist`
- Required environment variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`

Configure these values in your hosting provider before deploying.

## Project status

This repository is actively being developed. Features and documentation may evolve as the portfolio improves.

## Contact

- GitHub: [@bekruzbek-dev](https://github.com/bekruzbek-dev)

---

*Built with React, TypeScript, and a focus on practical web development.*
