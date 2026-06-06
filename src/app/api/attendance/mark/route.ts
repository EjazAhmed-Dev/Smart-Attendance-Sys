import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { z } from 'zod';

const MarkAttendanceSchema = z.object({
  student_id: z.string().min(1).optional(),
  recognition_confidence: z.number().min(0).max(1),
  status: z.enum(['present', 'late', 'unknown', 'rejected']),
  snapshot_url: z.string().url().optional().nullable(),
  detected_name: z.string().optional().nullable()
});

export async function POST(request: Request) {
  const payload = await request.json();
  const parsed = MarkAttendanceSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();

  if (parsed.data.status === 'unknown' || parsed.data.status === 'rejected' || !parsed.data.student_id) {
    const { error } = await supabase.from('ai_logs').insert({
      detected_name: parsed.data.detected_name ?? 'Unknown Face',
      confidence: parsed.data.recognition_confidence,
      result: parsed.data.status,
      image_url: parsed.data.snapshot_url ?? null
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data: parsed.data, message: 'Unknown face logged.' }, { status: 201 });
  }

  const { data: studentByPublicId, error: publicIdError } = await supabase
    .from('students')
    .select('id, student_id, full_name')
    .eq('student_id', parsed.data.student_id)
    .maybeSingle();

  const { data: studentById, error: idError } = await supabase
    .from('students')
    .select('id, student_id, full_name')
    .eq('id', parsed.data.student_id)
    .maybeSingle();

  const student = studentByPublicId ?? studentById;

  if (publicIdError && idError && !student) {
    return NextResponse.json({ error: 'student not found' }, { status: 404 });
  }

  if (!student) {
    return NextResponse.json({ error: 'student not found' }, { status: 404 });
  }

  const { data, error } = await supabase
    .from('attendance')
    .insert({
      student_id: student.id,
      recognition_confidence: parsed.data.recognition_confidence,
      status: parsed.data.status === 'late' ? 'late' : 'present',
      snapshot_url: parsed.data.snapshot_url ?? null
    })
    .select('id, student_id, recognition_confidence, attendance_time, status, snapshot_url')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: { ...data, student }, message: 'Attendance marked.' }, { status: 201 });
}
