create extension if not exists "pgcrypto";

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  student_id text not null unique,
  full_name text not null,
  department text not null,
  semester text not null,
  email text,
  phone text,
  image_url text,
  face_encoding jsonb,
  reference_image_paths jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.cameras (
  id uuid primary key default gen_random_uuid(),
  camera_name text not null,
  stream_url text not null,
  location text,
  is_active boolean not null default true,
  ai_enabled boolean not null default true,
  last_seen timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  recognition_confidence double precision not null,
  attendance_time timestamptz not null default now(),
  status text not null check (status in ('present', 'late', 'unknown', 'rejected')),
  snapshot_url text
);

create table if not exists public.ai_logs (
  id uuid primary key default gen_random_uuid(),
  detected_name text not null,
  confidence double precision not null,
  result text not null,
  image_url text,
  created_at timestamptz not null default now()
);

create index if not exists attendance_student_time_idx on public.attendance (student_id, attendance_time desc);
create index if not exists ai_logs_created_at_idx on public.ai_logs (created_at desc);
create index if not exists cameras_active_idx on public.cameras (is_active, ai_enabled);

alter table public.students enable row level security;
alter table public.attendance enable row level security;
alter table public.cameras enable row level security;
alter table public.ai_logs enable row level security;

drop policy if exists "admin read students" on public.students;
drop policy if exists "admin manage students" on public.students;
drop policy if exists "admin read attendance" on public.attendance;
drop policy if exists "admin manage attendance" on public.attendance;
drop policy if exists "admin read cameras" on public.cameras;
drop policy if exists "admin manage cameras" on public.cameras;
drop policy if exists "admin read logs" on public.ai_logs;
drop policy if exists "admin manage logs" on public.ai_logs;

create policy "admin read students" on public.students for select to authenticated using (true);
create policy "admin manage students" on public.students for all to authenticated using (true) with check (true);

create policy "admin read attendance" on public.attendance for select to authenticated using (true);
create policy "admin manage attendance" on public.attendance for all to authenticated using (true) with check (true);

create policy "admin read cameras" on public.cameras for select to authenticated using (true);
create policy "admin manage cameras" on public.cameras for all to authenticated using (true) with check (true);

create policy "admin read logs" on public.ai_logs for select to authenticated using (true);
create policy "admin manage logs" on public.ai_logs for all to authenticated using (true) with check (true);

alter table public.students replica identity full;
alter table public.attendance replica identity full;
alter table public.cameras replica identity full;
alter table public.ai_logs replica identity full;
