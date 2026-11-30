-- SkillTrack schema, RLS policies, and seed data.
-- Run this migration in the Supabase SQL Editor after enabling email authentication.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  school_name text,
  class_name text,
  role text not null default 'student' check (role in ('student', 'admin')),
  bio text,
  avatar_url text,
  portfolio_slug text unique,
  headline text,
  location text,
  phone text,
  email text,
  website text,
  github_url text,
  linkedin_url text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skill_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  icon text not null default 'Layers',
  color text not null default '#7c3aed',
  created_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid references public.skill_categories(id) on delete set null,
  name text not null,
  level text not null check (level in ('beginner', 'intermediate', 'advanced')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skill_assessments (
  id uuid primary key default gen_random_uuid(),
  skill_id uuid not null references public.skills(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  level text not null check (level in ('beginner', 'intermediate', 'advanced')),
  assessment_date date not null default current_date,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.learning_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  skill_id uuid references public.skills(id) on delete set null,
  title text not null,
  description text,
  target_level text not null check (target_level in ('beginner', 'intermediate', 'advanced')),
  target_date date,
  progress integer not null default 0 check (progress between 0 and 100),
  status text not null default 'in_progress' check (status in ('not_started', 'in_progress', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  tech_stack text[] not null default '{}',
  image_url text,
  project_url text,
  github_url text,
  start_date date,
  end_date date,
  status text not null default 'completed' check (status in ('planned', 'in_progress', 'completed')),
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  issuer text,
  credential_url text,
  file_path text,
  issued_at date,
  created_at timestamptz not null default now()
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  organization text not null,
  role text not null,
  experience_type text not null default 'organization' check (experience_type in ('organization', 'pkl', 'internship', 'volunteer')),
  description text,
  start_date date,
  end_date date,
  is_current boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  theme text not null default 'navy',
  show_projects boolean not null default true,
  show_certificates boolean not null default true,
  show_experiences boolean not null default true,
  show_skills boolean not null default true,
  show_goals boolean not null default false,
  updated_at timestamptz not null default now()
);

create or replace view public.skill_progress
with (security_invoker = true)
as
select distinct on (a.skill_id)
  a.skill_id,
  a.user_id,
  a.level,
  a.assessment_date,
  s.name as skill_name,
  s.category_id
from public.skill_assessments a
join public.skills s on s.id = a.skill_id
order by a.skill_id, a.assessment_date desc, a.created_at desc;

create or replace view public.published_portfolios
with (security_invoker = true)
as
select
  p.*,
  (select count(*)::int from public.projects pr where pr.user_id = p.id and pr.status = 'completed') as project_count,
  (select count(*)::int from public.certificates c where c.user_id = p.id) as certificate_count,
  (select round(avg(case when sp.level = 'beginner' then 1 when sp.level = 'intermediate' then 2 else 3 end), 1)
   from public.skills s left join public.skill_progress sp on sp.skill_id = s.id where s.user_id = p.id) as average_skill_level
from public.profiles p
where p.is_published = true and p.role = 'student';

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, portfolio_slug)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    lower(regexp_replace(coalesce(new.raw_user_meta_data->>'portfolio_slug', split_part(new.email, '@', 1)), '[^a-zA-Z0-9_-]', '-', 'g'))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

alter table public.profiles enable row level security;
alter table public.skill_categories enable row level security;
alter table public.skills enable row level security;
alter table public.skill_assessments enable row level security;
alter table public.learning_goals enable row level security;
alter table public.projects enable row level security;
alter table public.certificates enable row level security;
alter table public.experiences enable row level security;
alter table public.portfolio_settings enable row level security;

create policy "categories are readable" on public.skill_categories for select using (true);
create policy "admins manage categories" on public.skill_categories for all using (public.is_admin()) with check (public.is_admin());

create policy "own profile read" on public.profiles for select using (auth.uid() = id or public.is_admin() or is_published);
create policy "users create own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "admins delete profiles" on public.profiles for delete using (public.is_admin());

create policy "own skills" on public.skills for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "published skills read" on public.skills for select using (exists (select 1 from public.profiles p where p.id = user_id and p.is_published));
create policy "own assessments" on public.skill_assessments for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "published assessments read" on public.skill_assessments for select using (exists (select 1 from public.profiles p where p.id = user_id and p.is_published));
create policy "own goals" on public.learning_goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "published goals read" on public.learning_goals for select using (exists (select 1 from public.profiles p where p.id = user_id and p.is_published));
create policy "own projects" on public.projects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "published projects read" on public.projects for select using (exists (select 1 from public.profiles p where p.id = user_id and p.is_published));
create policy "own certificates" on public.certificates for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "published certificates read" on public.certificates for select using (exists (select 1 from public.profiles p where p.id = user_id and p.is_published));
create policy "own experiences" on public.experiences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "published experiences read" on public.experiences for select using (exists (select 1 from public.profiles p where p.id = user_id and p.is_published));
create policy "own settings" on public.portfolio_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "published settings read" on public.portfolio_settings for select using (exists (select 1 from public.profiles p where p.id = user_id and p.is_published));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 2097152, array['image/png', 'image/jpeg', 'image/webp']),
  ('certificates', 'certificates', false, 5242880, array['application/pdf', 'image/png', 'image/jpeg'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "users read own avatar" on storage.objects for select using (bucket_id = 'avatars' and (auth.uid()::text = (storage.foldername(name))[1] or public.is_admin()));
create policy "users upload own avatar" on storage.objects for insert with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "users update own avatar" on storage.objects for update using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "users delete own avatar" on storage.objects for delete using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "users read own certificate" on storage.objects for select using (bucket_id = 'certificates' and (auth.uid()::text = (storage.foldername(name))[1] or public.is_admin()));
create policy "users upload own certificate" on storage.objects for insert with check (bucket_id = 'certificates' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "users update own certificate" on storage.objects for update using (bucket_id = 'certificates' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "users delete own certificate" on storage.objects for delete using (bucket_id = 'certificates' and auth.uid()::text = (storage.foldername(name))[1]);

grant usage on schema public to anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant select on public.skill_categories to anon, authenticated;
grant select, insert, update, delete on public.skills to authenticated;
grant select, insert, update, delete on public.skill_assessments to authenticated;
grant select, insert, update, delete on public.learning_goals to authenticated;
grant select, insert, update, delete on public.projects to authenticated;
grant select, insert, update, delete on public.certificates to authenticated;
grant select, insert, update, delete on public.experiences to authenticated;
grant select, insert, update, delete on public.portfolio_settings to authenticated;
grant select on public.skill_progress to anon, authenticated;
grant select on public.published_portfolios to anon, authenticated;

insert into public.skill_categories (name, description, icon, color) values
  ('Pemrograman', 'Pengembangan aplikasi dan logika perangkat lunak', 'Code2', '#7c3aed'),
  ('Desain', 'UI/UX, grafis, dan pengalaman visual', 'Palette', '#db2777'),
  ('Data & AI', 'Analisis, basis data, dan kecerdasan buatan', 'Database', '#2563eb'),
  ('Bisnis & Organisasi', 'Proyek, kepemimpinan, dan komunikasi', 'Briefcase', '#059669'),
  ('Bahasa & Komunikasi', 'Bahasa asing dan kemampuan presentasi', 'Languages', '#d97706')
on conflict (name) do nothing;

insert into public.profiles (id, full_name, school_name, class_name, role, bio, headline, location, email, portfolio_slug, is_published)
select
  '00000000-0000-0000-0000-000000000001'::uuid,
  'Administrator SkillTrack', 'SkillTrack Academy', 'Administration', 'admin',
  'Pengelola platform SkillTrack.', 'Platform Administrator', 'Indonesia',
  'admin@skilltrack.local', 'administrator', false
where exists (select 1 from auth.users where id = '00000000-0000-0000-0000-000000000001'::uuid)
on conflict (id) do nothing;
