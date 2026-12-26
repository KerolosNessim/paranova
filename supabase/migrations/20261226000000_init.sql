-- Tables, indexes and RLS (docs/04-plan.md section 2). Search and view counting come with M5.

create function public.is_admin() returns boolean
language sql stable set search_path = ''
as $$ select coalesce(auth.jwt() -> 'app_metadata' ->> 'role' = 'admin', false) $$;

create table public.shows (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('podcast', 'sketch_series')),
  name_ar text not null,
  name_en text not null,
  description_ar text,
  description_en text
);

create table public.contents (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  type text not null check (type in ('documentary', 'podcast', 'sketch')),
  title text not null check (length(trim(title)) > 0),
  description text not null default '',
  language text not null check (language in ('ar', 'en')),
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  cover_url text,
  media_source text check (media_source in ('cloudinary', 'mux')),
  media_kind text not null default 'video' check (media_kind in ('video', 'audio')),
  media_asset_id text,
  media_url text,
  duration_seconds integer check (duration_seconds >= 0),
  production_year integer check (production_year between 1900 and 2100),
  orientation text not null default 'landscape' check (orientation in ('landscape', 'portrait')),
  show_id uuid references public.shows (id) on delete set null,
  season_number integer check (season_number > 0),
  episode_number integer check (episode_number > 0),
  is_featured boolean not null default false,
  view_count bigint not null default 0
);

create table public.credits (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  content_id uuid not null references public.contents (id) on delete cascade,
  person_name text not null,
  role text not null
);

create table public.timestamps (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  content_id uuid not null references public.contents (id) on delete cascade,
  time_seconds integer not null check (time_seconds >= 0),
  label text not null
);

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name_ar text not null,
  name_en text not null,
  role_ar text,
  role_en text,
  bio_ar text,
  bio_en text,
  photo_url text,
  sort_order integer not null default 0
);

create table public.site_settings (
  key text primary key,
  created_at timestamptz not null default now(),
  value jsonb not null
);

create index on public.contents (type, status, published_at);
create index on public.contents (show_id, season_number, episode_number);
create index on public.contents (is_featured);
create index on public.credits (content_id);
create index on public.timestamps (content_id);

-- RLS: everyone reads public data, only the admin writes.
alter table public.shows enable row level security;
alter table public.contents enable row level security;
alter table public.credits enable row level security;
alter table public.timestamps enable row level security;
alter table public.team_members enable row level security;
alter table public.site_settings enable row level security;

create policy read on public.contents for select using (status = 'published' or public.is_admin());
create policy read on public.shows for select using (true);
create policy read on public.team_members for select using (true);
create policy read on public.site_settings for select using (true);
create policy read on public.credits for select
  using (exists (select 1 from public.contents c where c.id = content_id and (c.status = 'published' or public.is_admin())));
create policy read on public.timestamps for select
  using (exists (select 1 from public.contents c where c.id = content_id and (c.status = 'published' or public.is_admin())));

create policy admin_write on public.shows for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_write on public.contents for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_write on public.credits for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_write on public.timestamps for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_write on public.team_members for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_write on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Explicit grants: do not rely on the project's default privileges.
grant select on public.shows, public.contents, public.credits, public.timestamps, public.team_members, public.site_settings to anon, authenticated;
grant insert, update, delete on public.shows, public.contents, public.credits, public.timestamps, public.team_members, public.site_settings to authenticated;
grant all on public.shows, public.contents, public.credits, public.timestamps, public.team_members, public.site_settings to service_role;

-- After creating the admin user in Authentication > Users, run once with their email:
-- update auth.users set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}' where email = 'ADMIN_EMAIL';
