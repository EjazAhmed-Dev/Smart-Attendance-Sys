import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { fetchAiService } from '@/lib/ai/service';
import { z } from 'zod';

function normalizeUrlInput(value: unknown) {
  if (typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return undefined;
  }

  try {
    const parsed = new URL(trimmed, 'http://localhost');

    if (parsed.pathname === '/api/cameras/proxy') {
      const proxiedUrl = parsed.searchParams.get('url');
      if (proxiedUrl) {
        return proxiedUrl;
      }
    }
  } catch {
    // Keep the original string and let schema validation decide.
  }

  return trimmed;
}

const UrlSchema = z.preprocess(normalizeUrlInput, z.string().url().optional());

const RecognizeSchema = z.object({
  camera_id: z.preprocess(
    (value) => (typeof value === 'string' ? value.trim() : value),
    z.string().min(1).optional()
  ),
  frame_url: UrlSchema,
  base_url: UrlSchema,
  timestamp: z.string().datetime().optional(),
  student_id: z.preprocess(
    (value) => (typeof value === 'string' ? value.trim() : value),
    z.string().min(1).optional()
  ),
  recognition_confidence: z.number().min(0).max(1).optional(),
  status: z.enum(['present', 'late', 'unknown', 'rejected']).optional(),
  snapshot_url: z.preprocess((value) => normalizeUrlInput(value), z.string().url().optional().nullable()),
  detected_name: z.preprocess((value) => (typeof value === 'string' ? value.trim() : value), z.string().optional().nullable())
});

const FRAME_CANDIDATES = ['', 'capture', 'jpg', 'picture', '?action=snapshot', 'stream', '?action=stream'];

function buildCandidateUrls(baseUrl: string) {
  const base = new URL(baseUrl);
  return FRAME_CANDIDATES.map((path) => {
    const candidate = new URL(base.toString());

    if (path.startsWith('?')) {
      candidate.search = path.slice(1);
    } else if (path) {
      candidate.pathname = candidate.pathname.replace(/\/$/, '') + '/' + path.replace(/^\//, '');
    }

    return candidate.toString();
  });
}

async function resolveSnapshotUrl(baseUrl?: string, frameUrl?: string) {
  const sources = [frameUrl, baseUrl].filter((value): value is string => Boolean(value));

  for (const source of sources) {
    try {
      const response = await fetch(source, { method: 'GET', redirect: 'follow' });
      if (!response.ok) {
        throw new Error('not a direct frame response');
      }

      const contentType = response.headers.get('content-type') ?? '';
      if (contentType.startsWith('image/') || contentType.includes('multipart') || contentType.includes('stream')) {
        return source;
      }
    } catch {
      // Fall through to endpoint probing below.
    }

    const candidates = buildCandidateUrls(source);

    for (const candidate of candidates) {
      try {
        const response = await fetch(candidate, { method: 'GET', redirect: 'follow' });
        if (!response.ok) {
          continue;
        }

        const contentType = response.headers.get('content-type') ?? '';
        if (contentType.startsWith('image/') || contentType.includes('multipart') || contentType.includes('stream')) {
          return candidate;
        }
      } catch {
        continue;
      }
    }
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = RecognizeSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    if (parsed.data.student_id && parsed.data.recognition_confidence != null) {
      const attendanceResponse = await fetch(new URL('/api/attendance/mark', request.url), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: parsed.data.student_id,
          recognition_confidence: parsed.data.recognition_confidence,
          status: parsed.data.status ?? 'present',
          snapshot_url: parsed.data.snapshot_url ?? parsed.data.frame_url ?? null,
          detected_name: parsed.data.detected_name
        })
      });

      const attendanceJson = await attendanceResponse.json().catch(async () => ({ error: await attendanceResponse.text() }));
      return NextResponse.json({ data: attendanceJson.data ?? parsed.data, attendance: attendanceJson }, { status: attendanceResponse.status });
    }

    const resolvedFrameUrl = await resolveSnapshotUrl(parsed.data.base_url, parsed.data.frame_url);

    if (!resolvedFrameUrl) {
      return NextResponse.json({ error: 'frame_url or base_url must resolve to an image endpoint' }, { status: 400 });
    }

    const supabase = createSupabaseAdminClient();
    const { data: students, error: studentsError } = await supabase
      .from('students')
      .select('student_id, full_name, face_encoding')
      .not('face_encoding', 'is', null);

    if (studentsError) {
      return NextResponse.json({ error: studentsError.message }, { status: 500 });
    }

    const knownStudents = (students ?? [])
      .filter((student) => Array.isArray(student.face_encoding))
      .map((student) => ({
        student_id: student.student_id,
        full_name: student.full_name,
        encoding: student.face_encoding as number[]
      }));

    try {
      const aiResponse = await fetchAiService('/recognize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          frame_url: resolvedFrameUrl,
          camera_id: parsed.data.camera_id,
          known_students: knownStudents
        })
      });

      const aiText = await aiResponse.text();
      let aiJson: Record<string, unknown> | null = null;

      try {
        aiJson = aiText ? (JSON.parse(aiText) as Record<string, unknown>) : null;
      } catch {
        return NextResponse.json(
          { error: 'ai service returned invalid JSON', details: aiText || 'empty response' },
          { status: 502 }
        );
      }

      if (!aiResponse.ok) {
        const details = aiJson?.detail ?? aiJson ?? aiText;
        return NextResponse.json(
          {
            error: 'ai service request failed',
            details: details ?? 'unknown error'
          },
          { status: 502 }
        );
      }

      const recognizedStudentId = typeof aiJson?.student_id === 'string' ? aiJson.student_id : null;
      const confidence = typeof aiJson?.confidence === 'number' ? aiJson.confidence : 0;
      const isMatched = aiJson?.result === 'matched' && recognizedStudentId;

      if (isMatched) {
        const attendanceResponse = await fetch(new URL('/api/attendance/mark', request.url), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            student_id: recognizedStudentId,
            recognition_confidence: confidence,
            status: 'present',
            snapshot_url: resolvedFrameUrl,
            detected_name: aiJson?.detected_name ?? recognizedStudentId
          })
        });

        const attendanceJson = await attendanceResponse.json().catch(async () => ({ error: await attendanceResponse.text() }));
        return NextResponse.json({ data: aiJson, attendance: attendanceJson }, { status: attendanceResponse.status });
      }

      return NextResponse.json({
        data: {
          result: aiJson?.result ?? 'scaffolded',
          confidence,
          detected_name: aiJson?.detected_name ?? null,
          frame_url: resolvedFrameUrl,
          attendance_marked: Boolean(isMatched)
        }
      });
    } catch (serviceError) {
      const message = serviceError instanceof Error ? serviceError.message : 'ai service unavailable';
      return NextResponse.json(
        {
          message: `AI service unavailable: ${message}`,
          data: {
            result: 'unknown',
            confidence: 0,
            detected_name: null,
            student_id: null,
            faces_detected: 0,
            frame_url: resolvedFrameUrl,
            attendance_marked: false
          }
        },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error('recognize route failed', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'recognition failed' },
      { status: 500 }
    );
  }
}
