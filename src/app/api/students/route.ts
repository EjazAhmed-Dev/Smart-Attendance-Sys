import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { enrollStudent } from '@/lib/student-enrollment';

export async function GET() {
  try {
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from('students')
      .select('id, student_id, full_name, department, semester, email, phone, image_url, face_encoding, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data: data ?? [] });
  } catch (error) {
    console.error('students list failed', error);
    return NextResponse.json({ error: 'failed to load students' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const result = await enrollStudent(formData);

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: result.status ?? 400 });
    }

    return NextResponse.json({ data: result.data, message: 'Student enrolled successfully.' }, { status: 201 });
  } catch (error) {
    console.error('student enrollment failed', error);
    return NextResponse.json({ error: 'failed to enroll student' }, { status: 500 });
  }
}
