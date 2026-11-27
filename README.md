# OrgManager — Mini Student Organization Manager

A clean, fast, and responsive web application for student organization leaders and admins to manage members, assign tasks, and track progress in one centralized workspace.

## Tech Stack

- **Frontend:** Svelte 5 + SvelteKit + Vite
- **Runtime / Package Manager:** Deno
- **Backend & Database:** Supabase (Supabase Auth + PostgreSQL + Row Level Security)

## Project Structure

- `supabase/schema.sql` — PostgreSQL schema (`members`, `tasks`), indexes, and RLS policies
- `src/lib/supabase.js` — Supabase browser client configuration
- `src/lib/taskStatus.js` — Overdue (`Terlambat`) calculation, status badges, and dashboard metric helpers
- `src/lib/taskStatus.test.js` — Unit tests for status and overdue helpers
- `src/lib/stores/orgStore.svelte.js` — Reactive Svelte 5 runes store for auth, members, and tasks
- `src/lib/components/` — Reusable UI components (`Sidebar`, `LoginView`, `MetricCard`, `StatusBadge`)
- `src/routes/` — Main pages (`/` Dashboard, `/members` Members, `/tasks` Tasks)

## 1. Supabase Setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and run the contents of `supabase/schema.sql`.
3. In **Authentication → Users**, create an admin user (email + password) so leaders can sign in.
4. Copy your **Project URL** and **Anon / Publishable Key** from **Project Settings → API**.

## 2. Local Development (Deno)

1. Copy `.env.example` to `.env` and fill in your Supabase credentials:

   ```sh
   cp .env.example .env
   ```

   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

2. Install dependencies with Deno:

   ```sh
   deno install
   ```

3. Start the development server:

   ```sh
   deno task dev
   ```

4. Run unit tests and production build:

   ```sh
   deno test
   deno task build
   ```
