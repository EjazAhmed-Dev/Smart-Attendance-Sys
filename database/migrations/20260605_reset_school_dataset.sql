begin;

-- Full reset of the core school dataset.
truncate table public.attendance restart identity cascade;
truncate table public.ai_logs restart identity cascade;
truncate table public.cameras restart identity cascade;
truncate table public.students restart identity cascade;

commit;
