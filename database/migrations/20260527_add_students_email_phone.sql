alter table public.students
  add column if not exists email text,
  add column if not exists phone text;
