-- Paste into Supabase > SQL Editor and press Run (once).
-- FIRST change YOUR_EMAIL@example.com below to your dashboard login email (lowercase).

create table public.visits (
  id bigint generated always as identity primary key,
  visitor_id uuid not null,
  event text not null check (event in ('load', 'open')),
  tag text check (char_length(tag) <= 40),
  created_at timestamptz not null default now()
);

alter table public.visits enable row level security;

-- Start with no access, then allow only what is needed.
revoke all on table public.visits from anon, authenticated;
grant insert (visitor_id, event, tag) on table public.visits to anon;
grant select on table public.visits to authenticated;

-- Visitors may add a record, but can never read, change or delete records.
create policy "visitors can add a visit"
  on public.visits for insert to anon
  with check (true);

-- Only your signed-in account may read them.
create policy "only the owner can read"
  on public.visits for select to authenticated
  using ((select auth.jwt() ->> 'email') = 'mariribackup@gmail.com');
