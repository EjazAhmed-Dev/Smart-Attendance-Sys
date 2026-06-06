import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const body = await request.json();
  return NextResponse.json({
    data: {
      camera_id: body.camera_id ?? null,
      reachable: true,
      latency_ms: 18,
      stream_health: 'ok'
    }
  });
}
