-- Demo student. Create the matching auth user first in Supabase Authentication.
-- Password reset after creation is strongly recommended.

insert into auth.users (
  id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
  confirmation_token, confirmation_sent_at, recovery_token, recovery_sent_at,
  email_change_token_new, email_change, email_change_sent_at,
  last_sign_in_at, raw_app_meta_data, raw_user_meta_data,
  is_super_admin, phone, phone_confirmed_at, phone_change, phone_change_token,
  phone_change_sent_at, email_change_token_current, email_change_confirm_status,
  banned_until, reauthentication_token, reauthentication_sent_at, is_sso_user,
  deleted_at, created_at, updated_at
) values (
  '00000000-0000-0000-0000-000000000002'::uuid,
  '00000000-0000-0000-0000-000000000000'::uuid,
  'authenticated', 'authenticated', 'student.demo@skilltrack.local',
  crypt('ChangeMe123!', gen_salt('bf')), now(),
  '', now(), '', null, '', '', null,
  now(), '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"Muhammad Iqbal Tawakal","portfolio_slug":"muhammad-iqbal-tawakal"}'::jsonb,
  false, null, null, '', '', null, '', 0,
  null, '', null, false, null, now(), now()
) on conflict (id) do nothing;

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at, email)
values (
  '00000000-0000-0000-0000-000000000003'::uuid,
  '00000000-0000-0000-0000-000000000002'::uuid,
  '00000000-0000-0000-0000-000000000002'::uuid,
  '{"sub":"00000000-0000-0000-0000-000000000002","email":"student.demo@skilltrack.local"}'::jsonb,
  'email', now(), now(), now(), 'student.demo@skilltrack.local'
) on conflict do nothing;

insert into public.profiles (
  id, full_name, school_name, class_name, role, bio, headline, location,
  email, portfolio_slug, github_url, linkedin_url, website, is_published
) values (
  '00000000-0000-0000-0000-000000000002'::uuid,
  'Muhammad Iqbal Tawakal', 'SMK Negeri 8 Jakarta', 'Kelas XII RPL 2', 'student',
  'Siswa Rekayasa Perangkat Lunak yang antusias membangun produk digital, data, dan pengalaman belajar terstruktur.',
  'Full-Stack Web Developer', 'Jakarta, Indonesia', 'student.demo@skilltrack.local',
  'muhammad-iqbal-tawakal', 'https://github.com/example-iqbal', 'https://linkedin.com/in/example-iqbal',
  null, true
) on conflict (id) do update set is_published = excluded.is_published;

insert into public.skills (user_id, category_id, name, level, notes) values
  ('00000000-0000-0000-0000-000000000002', (select id from public.skill_categories where name='Pemrograman'), 'JavaScript', 'intermediate', 'Async, DOM, dan proyek React'),
  ('00000000-0000-0000-0000-000000000002', (select id from public.skill_categories where name='Pemrograman'), 'React', 'intermediate', 'Hooks, routing, dan reusable components'),
  ('00000000-0000-0000-0000-000000000002', (select id from public.skill_categories where name='Data & AI'), 'SQL & PostgreSQL', 'intermediate', 'Relational modeling dan query'),
  ('00000000-0000-0000-0000-000000000002', (select id from public.skill_categories where name='Desain'), 'UI Design', 'beginner', 'Wireframe dan design system')
on conflict do nothing;

insert into public.learning_goals (user_id, title, description, target_level, target_date, progress, status)
select
  '00000000-0000-0000-0000-000000000002',
  'Menguasai deployment production',
  'Menerapkan CI/CD, environment variable, dan monitoring dasar.',
  'advanced', current_date + interval '90 days', 55, 'in_progress'
where not exists (select 1 from public.learning_goals where user_id = '00000000-0000-0000-0000-000000000002');

insert into public.projects (user_id, title, description, tech_stack, project_url, github_url, start_date, end_date, status, is_featured)
select
  '00000000-0000-0000-0000-000000000002',
  'Sistem Manajemen Tugas Sekolah',
  'Aplikasi kolaborasi tugas untuk siswa dan guru dengan role-based dashboard.',
  array['React','Vite','Supabase PostgreSQL','Tailwind CSS'],
  'https://example.com/taskflow', 'https://github.com/example/taskflow',
  current_date - interval '90 days', current_date - interval '10 days', 'completed', true
where not exists (select 1 from public.projects where user_id = '00000000-0000-0000-0000-000000000002');

insert into public.certificates (user_id, title, issuer, credential_url, issued_at)
select '00000000-0000-0000-0000-000000000002', 'Responsive Web Design', 'freeCodeCamp', 'https://freecodecamp.org/certification/example', current_date - interval '120 days'
where not exists (select 1 from public.certificates where user_id = '00000000-0000-0000-0000-000000000002');

insert into public.experiences (user_id, organization, role, experience_type, description, start_date, end_date, is_current)
select '00000000-0000-0000-0000-000000000002', 'OSIS SMK Negeri 8 Jakarta', 'Ketua Divisi Teknologi', 'organization',
       'Memimpin tim digital untuk website organisasi dan otomasi administrasi internal.',
       current_date - interval '180 days', null, true
where not exists (select 1 from public.experiences where user_id = '00000000-0000-0000-0000-000000000002');

insert into public.portfolio_settings (user_id, theme, show_projects, show_certificates, show_experiences, show_skills)
values ('00000000-0000-0000-0000-000000000002', 'navy', true, true, true, true)
on conflict (user_id) do nothing;
