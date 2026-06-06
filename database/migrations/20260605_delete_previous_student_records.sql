begin;

-- Remove all student records. Attendance rows are deleted automatically
-- because public.attendance.student_id uses ON DELETE CASCADE.
delete from public.students;

commit;
