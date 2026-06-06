import { NextResponse } from 'next/server';

type ProbeRequest = { base_url: string };

const COMMON_PATHS = [
  '',
  'capture',
  'jpg',
  'picture',
  '?action=snapshot',
  '?action=stream',
  'stream',
  '?action=stream&dummy=1'
];

async function tryFetch(url: string) {
  try {
    const res = await fetch(url, { method: 'GET', redirect: 'follow' });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') ?? '';
    if (ct.startsWith('image/')) {
      return { url, kind: 'snapshot' as const };
    }
    if (ct.includes('multipart')) {
      return { url, kind: 'preview' as const };
    }
    // Sometimes admin page returns HTML containing an <img src=>; treat as non-match
    return null;
  } catch (e) {
    return null;
  }
}

function buildStreamUrl(base: URL) {
  const streamBase = new URL(base.toString());
  streamBase.port = '81';
  streamBase.pathname = '/stream';
  streamBase.search = '';
  streamBase.hash = '';
  return streamBase.toString();
}

function buildSnapshotUrl(base: URL) {
  const snapshotBase = new URL(base.toString());
  snapshotBase.pathname = '/capture';
  snapshotBase.search = '';
  snapshotBase.hash = '';
  return snapshotBase.toString();
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ProbeRequest;
    if (!body?.base_url) return NextResponse.json({ error: 'base_url required' }, { status: 400 });

    let base: URL;
    try {
      base = new URL(body.base_url);
    } catch (e) {
      return NextResponse.json({ error: 'invalid base_url' }, { status: 400 });
    }

    let previewUrl: string | null = null;
    let snapshotUrl: string | null = null;
    let streamUrl: string | null = null;

    streamUrl = buildStreamUrl(base);

    // Try candidate paths on same origin
    for (const path of COMMON_PATHS) {
      const candidate = new URL(base.toString());
      // append path appropriately
      if (path.startsWith('?')) {
        candidate.search = path.substring(1);
      } else if (path !== '') {
        // ensure single slash
        candidate.pathname = candidate.pathname.replace(/\/$/, '') + '/' + path.replace(/^\//, '');
      }
      const match = await tryFetch(candidate.toString());
      if (!match) continue;

      if (match.kind === 'snapshot' && !snapshotUrl) {
        snapshotUrl = match.url;
        previewUrl = previewUrl ?? match.url;
      }

      if (match.kind === 'preview' && !previewUrl) {
        previewUrl = match.url;
      }

      if (previewUrl && snapshotUrl) {
        return NextResponse.json({ previewUrl: previewUrl ?? streamUrl, snapshotUrl, streamUrl });
      }
    }

    // try port 81 if no port present
    if (!base.port) {
      try {
        const withPort = new URL(base.toString());
        withPort.port = '81';
        for (const path of COMMON_PATHS) {
          const candidate = new URL(withPort.toString());
          if (path.startsWith('?')) candidate.search = path.substring(1);
          else if (path !== '') candidate.pathname = candidate.pathname.replace(/\/$/, '') + '/' + path.replace(/^\//, '');
          const match = await tryFetch(candidate.toString());
          if (!match) continue;

          if (match.kind === 'snapshot' && !snapshotUrl) {
            snapshotUrl = match.url;
            previewUrl = previewUrl ?? match.url;
          }

          if (match.kind === 'preview' && !previewUrl) {
            previewUrl = match.url;
          }

          if (previewUrl && snapshotUrl) {
            return NextResponse.json({ previewUrl: previewUrl ?? streamUrl, snapshotUrl, streamUrl });
          }
        }
      } catch (e) {
        // ignore
      }
    }

    if (previewUrl || snapshotUrl) {
      return NextResponse.json({ previewUrl: previewUrl ?? streamUrl, snapshotUrl, streamUrl, message: 'partial camera endpoint detection' });
    }

    return NextResponse.json({ previewUrl: streamUrl, snapshotUrl: buildSnapshotUrl(base), streamUrl, message: 'using standard ESP32 stream and capture endpoints' });
  } catch (error) {
    return NextResponse.json({ error: 'probe failed' }, { status: 500 });
  }
}
