# Muhammad Umer Sulehri — Portfolio & Complete Admin CMS

A production-ready, editorial personal brand platform and database-driven Content Management System built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **PostgreSQL / Supabase** (with zero-config local **SQLite** support via Node's built-in `node:sqlite`).

Every public section, navigation link, project case study, timeline milestone, event, media gallery, theme token, and SEO page is controlled directly from `/admin` without modifying source code.

---

## Core Architecture

- **Presentation Layer**: Editorial dark-first (`#080808` / `#171717` / `#F5F5F0` / `#315EAA`) portfolio using Instrument Serif + Inter/Manrope + JetBrains Mono, dynamic theme tokens, and motion toggle (`prefers-reduced-motion` aware).
- **Control Center (`/admin`)**: Protected RBAC dashboard (`Super Admin`, `Editor`, `Media Manager`) with drag-and-drop section ordering, draft/publish workflow, live preview mode, bulk actions, centralized Media Library with magic-byte upload validation, Contact Inquiry inbox, Theme & Appearance editor, SEO manager, Audit Logs, and JSON Backup/Restore.
- **Database Layer (`src/lib/db/`)**:
  - **Production**: Supabase PostgreSQL (`supabase/migrations/001_initial_schema.sql`) + Row Level Security (RLS) + Supabase Storage.
  - **Local / Zero-Config**: Built-in `node:sqlite` (`./data/portfolio.db`) using the identical 30-table normalized schema, automatically seeded with verified profile data on first boot.

---

## Quick Start (Local Development)

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Environment configuration** (optional for local SQLite; required for Supabase):
   ```bash
   cp .env.example .env.local
   ```
3. **Seed database (optional — auto-seeds on first request)**:
   ```bash
   npm run db:seed
   ```
4. **Start development server**:
   ```bash
   npm run dev
   ```
5. **Provision your Super Admin account**:
   - Visit `http://localhost:3000/admin/setup` in your browser (only active when zero admins exist or when `ADMIN_SETUP_TOKEN` is supplied), **OR** run:
     ```bash
     npm run admin:setup
     ```
   - Never hardcode a default password in source code.

---

## Public Routes

- `/` — Dynamic homepage controlled by `section_settings` ordering & visibility
- `/work` & `/work/[slug]` — Selected work & detailed project case studies
- `/about` — Story, philosophy, mission, vision, experience, skills, education & certifications
- `/timeline` — Filterable Career & Personal Journey + verified achievements
- `/events` & `/events/[slug]` — Speaking, workshops, and community operations
- `/content` & `/content/albums/[slug]` — Photography & Video galleries with Lightbox & Video modal
- `/blog` & `/blog/[slug]` — Technical & leadership articles
- `/contact` — Validated, rate-limited & honeypot-protected contact form
- `/sitemap.xml` & `/robots.txt` — Dynamically generated from published CMS records

---

## Admin Security

- **Authentication**: Scrypt salted password hashing + HMAC-SHA256 signed `HttpOnly` session cookies backed by `admin_sessions` expiration checks.
- **Authorization**: Server-side RBAC checks (`requireAdminApi`) across every API route and server-side layout/page guard across `/admin/*`, plus Next.js middleware redirection.
- **CSRF & Validation**: Same-origin header verification, Zod input validation, URL scheme sanitization, and per-IP rate limiting on login & contact endpoints.
- **File Uploads**: MIME allow-list + binary magic-byte verification + configurable size limits.

---

## Database Backup & Restore

- **Export**: Sign in as Super Admin → `/admin/backup` → **Download JSON Backup** (`GET /api/admin/backup`).
- **Restore**: Upload a previously exported JSON snapshot in `/admin/backup` (`POST /api/admin/backup`).
- For Supabase PostgreSQL deployments, standard `pg_dump` / Supabase dashboard backups can also be used alongside JSON snapshots.

---

## Deployment (Vercel + Supabase)

1. Create a Supabase project and run `supabase/migrations/001_initial_schema.sql` in the SQL Editor.
2. Create a public storage bucket named `portfolio-media` (or match `SUPABASE_STORAGE_BUCKET`).
3. Set environment variables in Vercel from `.env.example`:
   - `DATABASE_PROVIDER=supabase`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only secret)
   - `SESSION_SECRET` (generate with `openssl rand -hex 32`)
   - `NEXT_PUBLIC_SITE_URL`
4. Run `npm run db:seed` against your Supabase environment and visit `/admin/setup` to create your Super Admin account.
