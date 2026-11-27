-- Mini Student Organization Manager (OrgManager)
-- Run this script in your Supabase project's SQL Editor.

-- 1. Members table
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  division text not null check (char_length(trim(division)) > 0),
  created_at timestamptz not null default now()
);

-- 2. Tasks table
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) > 0),
  member_id uuid not null references public.members(id) on delete cascade,
  deadline date not null,
  status text not null default 'To Do' check (status in ('To Do', 'In Progress', 'Completed')),
  created_at timestamptz not null default now()
);

-- 3. Indexes for fast lookups and ordering
create index if not exists idx_members_created_at on public.members (created_at desc);
create index if not exists idx_tasks_member_id on public.tasks (member_id);
create index if not exists idx_tasks_deadline on public.tasks (deadline asc);
create index if not exists idx_tasks_status on public.tasks (status);

-- 4. Grant table & schema privileges to authenticated users (required before RLS)
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.members to authenticated;
grant select, insert, update, delete on table public.tasks to authenticated;

-- 5. Enable Row Level Security (RLS)
alter table public.members enable row level security;
alter table public.tasks enable row level security;

-- 6. RLS Policies for authenticated organization admins/leaders
drop policy if exists "Authenticated users can read members" on public.members;
create policy "Authenticated users can read members"
  on public.members for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can insert members" on public.members;
create policy "Authenticated users can insert members"
  on public.members for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated users can update members" on public.members;
create policy "Authenticated users can update members"
  on public.members for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated users can delete members" on public.members;
create policy "Authenticated users can delete members"
  on public.members for delete
  to authenticated
  using (true);

drop policy if exists "Authenticated users can read tasks" on public.tasks;
create policy "Authenticated users can read tasks"
  on public.tasks for select
  to authenticated
  using (true);

drop policy if exists "Authenticated users can insert tasks" on public.tasks;
create policy "Authenticated users can insert tasks"
  on public.tasks for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated users can update tasks" on public.tasks;
create policy "Authenticated users can update tasks"
  on public.tasks for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated users can delete tasks" on public.tasks;
create policy "Authenticated users can delete tasks"
  on public.tasks for delete
  to authenticated
  using (true);
