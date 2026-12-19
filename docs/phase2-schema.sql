-- Cutlab Studio, phase 2: multi-writer database for Supabase (Postgres).
-- Paste into the Supabase SQL editor when you are ready to open to writers.

create type user_role as enum ('reader', 'author', 'moderator', 'admin');
create type chapter_status as enum ('draft', 'pending', 'published', 'rejected');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  pen_name text unique not null check (char_length(pen_name) between 2 and 40),
  bio text default '',
  role user_role not null default 'reader',
  created_at timestamptz not null default now()
);

create table stories (
  id bigint generated always as identity primary key,
  author_id uuid not null references profiles on delete cascade,
  slug text unique not null check (slug ~ '^[a-z0-9-]{3,80}$'),
  title text not null,
  blurb text not null default '',
  genres text[] not null default '{}',
  status text not null default 'Ongoing',
  cover_path text,
  is_listed boolean not null default false,
  created_at timestamptz not null default now()
);

create table chapters (
  id bigint generated always as identity primary key,
  story_id bigint not null references stories on delete cascade,
  number int not null,
  title text not null,
  body_md text not null,
  status chapter_status not null default 'draft',
  review_note text,
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (story_id, number)
);

create table reports (
  id bigint generated always as identity primary key,
  chapter_id bigint not null references chapters on delete cascade,
  reporter_id uuid references profiles on delete set null,
  reason text not null,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

create table moderation_log (
  id bigint generated always as identity primary key,
  chapter_id bigint references chapters on delete set null,
  moderator_id uuid references profiles on delete set null,
  action text not null,
  note text,
  created_at timestamptz not null default now()
);

-- Helper: is the signed-in user a moderator or admin?
create function is_mod() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role in ('moderator', 'admin'));
$$;

alter table profiles enable row level security;
alter table stories enable row level security;
alter table chapters enable row level security;
alter table reports enable row level security;
alter table moderation_log enable row level security;

-- Profiles: anyone can read; you can edit your own, but not your role.
create policy "profiles readable" on profiles for select using (true);
create policy "own profile insert" on profiles for insert with check (id = auth.uid() and role = 'reader');
create policy "own profile update" on profiles for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from profiles where id = auth.uid()));
create policy "mods change roles" on profiles for update using (is_mod());

-- Stories: public sees listed ones; authors manage their own; mods see all.
create policy "listed stories" on stories for select using (is_listed or author_id = auth.uid() or is_mod());
create policy "authors create" on stories for insert with check (author_id = auth.uid()
  and exists (select 1 from profiles where id = auth.uid() and role in ('author', 'moderator', 'admin')));
create policy "authors edit own" on stories for update using (author_id = auth.uid() or is_mod());
create policy "authors delete own" on stories for delete using (author_id = auth.uid() or is_mod());

-- Chapters: public sees published; authors see and edit their own drafts;
-- authors can move a chapter only to draft or pending; only mods publish or reject.
create policy "published chapters" on chapters for select using (
  status = 'published'
  or exists (select 1 from stories s where s.id = story_id and s.author_id = auth.uid())
  or is_mod());
create policy "authors add chapters" on chapters for insert with check (
  status in ('draft', 'pending')
  and exists (select 1 from stories s where s.id = story_id and s.author_id = auth.uid()));
create policy "authors edit chapters" on chapters for update using (
  exists (select 1 from stories s where s.id = story_id and s.author_id = auth.uid()))
  with check (status in ('draft', 'pending'));
create policy "mods review chapters" on chapters for update using (is_mod());
create policy "authors delete chapters" on chapters for delete using (
  exists (select 1 from stories s where s.id = story_id and s.author_id = auth.uid()) or is_mod());

-- Reports: any signed-in user can file one; only mods read them.
create policy "file report" on reports for insert with check (auth.uid() is not null and reporter_id = auth.uid());
create policy "mods read reports" on reports for select using (is_mod());
create policy "mods resolve reports" on reports for update using (is_mod());

create policy "mods log" on moderation_log for all using (is_mod()) with check (is_mod());

create index on chapters (story_id, status, number);
create index on stories (author_id);
