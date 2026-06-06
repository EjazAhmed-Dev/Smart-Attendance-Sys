import { NextResponse } from 'next/server';
import { z } from 'zod';

const RegisterFaceSchema = z.object({
  student_id: z.string().uuid(),
  image_url: z.string().url(),
  capture_type: z.string().optional()
});

export async function POST(request: Request) {
  const payload = await request.json();
  const parsed = RegisterFaceSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  return NextResponse.json({ data: parsed.data, message: 'Face registration workflow scaffolded.' }, { status: 201 });
}
