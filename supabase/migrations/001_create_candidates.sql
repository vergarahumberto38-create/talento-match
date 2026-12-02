create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  title text not null,
  area text not null,
  city text not null default '',
  experience_years integer not null default 0 check (experience_years between 0 and 60),
  education text not null,
  modality text not null,
  salary integer not null default 0 check (salary between 0 and 100000),
  bio text not null default '',
  skills text[] not null default '{}',
  videos jsonb not null default '[]',
  created_at timestamptz not null default now()
);

alter table public.candidates enable row level security;

create policy "Profiles are publicly readable"
on public.candidates for select
to anon, authenticated
using (true);

create policy "Authenticated users can create their profile"
on public.candidates for insert
to authenticated
with check (auth.uid() = owner_id);

create policy "Users can update their own profile"
on public.candidates for update
to authenticated
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

create policy "Users can delete their own profile"
on public.candidates for delete
to authenticated
using (auth.uid() = owner_id);
