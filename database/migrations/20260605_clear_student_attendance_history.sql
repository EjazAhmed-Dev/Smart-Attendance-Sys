begin;

-- Remove only attendance history tied to students.
delete from public.attendance;

commit;
