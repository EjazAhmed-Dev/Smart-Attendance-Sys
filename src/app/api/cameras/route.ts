import { NextResponse } from 'next/server';
import { z } from 'zod';

const CameraSchema = z.object({
  camera_name: z.string().min(1),
  stream_url: z.string().url(),
  location: z.string().optional().nullable(),
  ai_enabled: z.boolean().default(true)
});

export async function GET() {
  return NextResponse.json({ data: [], message: 'Cameras endpoint scaffolded.' });
}

export async function POST(request: Request) {
  const payload = await request.json();
  const parsed = CameraSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  return NextResponse.json({ data: parsed.data }, { status: 201 });
}
