# PROJECT ARCHITECTURE — Muhammad Umer Sulehri Portfolio & CMS

## 1. System Overview

This repository implements a full-stack personal brand and CMS platform structured cleanly into:

- **Database & Repository Layer (`src/lib/db/`)**
  - `sqlite-schema.ts` & `supabase/migrations/001_initial_schema.sql`: 30 normalized tables covering identity, theme tokens, dynamic sections, navigation, projects, experience, timeline, achievements, skills, education, certifications, events, speaking, media library, albums, blog posts, testimonials, resumes, contact inquiries, SEO, RBAC, sessions, rate limits, and audit logs.
  - `repository.ts`: Unified typed CRUD, bulk status transitions, drag-and-drop reordering, relational lookups, global search, dashboard metrics, rate limiting, and JSON backup/restore across both Supabase and SQLite.
  - `seed-data.ts` & `seed-runner.ts`: Verified initial dataset for Muhammad Umer Sulehri (never fabricating metrics, revenue, awards, or unverified claims; incomplete items seeded as unpublished drafts).

- **Security & Storage (`src/lib/auth/`, `src/lib/validation/`, `src/lib/storage/`)**
  - `crypto.ts`: `scrypt` password hashing with random 16-byte salts, `sha256` token/IP hashing, and HMAC-SHA256 signed cookies.
  - `session.ts`: Server-side session lifecycle, RBAC permission resolution (`hasPermission`, `requireAdminApi`), CSRF origin checks, and admin-only Draft Preview cookie validation.
  - `schemas.ts`: Zod validation & URL/text sanitization.
  - `media-storage.ts`: MIME + magic-byte signature validation + disk/Supabase Storage upload and cleanup.

- **API Layer (`src/app/api/`)**
  - `/api/auth/*`: `setup`, `login`, `logout`, `session`
  - `/api/admin/crud/[entity]`: Unified permission-guarded CRUD + batch + reorder endpoint
  - `/api/admin/media/upload`: Multi-file upload, asset usage scan, deletion
  - `/api/admin/preview`: Admin-only preview toggle
  - `/api/admin/dashboard` & `/api/admin/backup`: Analytics & JSON snapshot portability
  - `/api/public/*`: Contact inquiry submission, site search, resume download counter

- **Public Portfolio (`src/app/` & `src/components/public/`)**
  - Dynamic section renderer (`PortfolioHomeRenderer.tsx`) driven by `section_settings`
  - Dedicated pages for `/work`, `/work/[slug]`, `/about`, `/timeline`, `/events`, `/events/[slug]`, `/content`, `/content/albums/[slug]`, `/blog`, `/blog/[slug]`, `/contact`, `/sitemap.xml`, `/robots.txt`

- **Admin CMS (`src/app/admin/` & `src/components/admin/`)**
  - Protected route group `src/app/admin/(protected)/`
  - Reusable schema-driven `EntityCrudManager.tsx` + specialized editors for Homepage Sections, Hero & Profile, Theme & Appearance, Media Library, Skills, Inquiries, Settings, Users & Roles, Logs, and Backup/Restore.
