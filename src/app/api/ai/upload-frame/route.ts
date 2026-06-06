import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get('image') as File | null;
    const camera_id = form.get('camera_id')?.toString();

    if (!file) {
      return NextResponse.json({ error: 'image file is required' }, { status: 400 });
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const filePath = `temp-frames/${Date.now()}.jpg`;

    const supabase = createSupabaseAdminClient();
    const { error: uploadError } = await supabase.storage.from('student-images').upload(filePath, bytes, {
      contentType: file.type || 'image/jpeg',
      upsert: true
    });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    const { data: signedData, error: signedError } = await supabase.storage.from('student-images').createSignedUrl(filePath, 60);
    if (signedError || !signedData?.signedUrl) {
      return NextResponse.json({ error: signedError?.message ?? 'failed to create signed url' }, { status: 500 });
    }

    const signedUrl = signedData.signedUrl;

    const recognizeResponse = await fetch(new URL('/api/ai/recognize', request.url), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ frame_url: signedUrl, camera_id })
    });

    const json = await recognizeResponse.json().catch(() => null);
    return NextResponse.json(json ?? { error: 'recognize call failed' }, { status: recognizeResponse.status });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'upload failed' }, { status: 500 });
  }
}
