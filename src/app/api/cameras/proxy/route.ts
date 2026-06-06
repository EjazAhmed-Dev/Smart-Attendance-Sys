export async function GET(request: Request) {
  try {
    const url = request.nextUrl.searchParams.get('url');
    if (!url) return Response.json({ error: 'url required' }, { status: 400 });

    // Basic validation
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch (e) {
      return Response.json({ error: 'invalid url' }, { status: 400 });
    }

    const res = await fetch(parsed.toString(), {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store'
    });
    if (!res.ok) {
      const details = await res.text().catch(() => '');
      return Response.json(
        { error: 'failed to fetch camera', details: details || res.statusText || `upstream status ${res.status}` },
        { status: 502 }
      );
    }

    const headers = new Headers();
    const ct = res.headers.get('content-type');
    if (ct) headers.set('content-type', ct);
    headers.set('cache-control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    headers.set('pragma', 'no-cache');
    headers.set('expires', '0');
    headers.set('access-control-allow-origin', '*');

    if (!res.body) {
      return Response.json({ error: 'empty camera response' }, { status: 502 });
    }

    return new Response(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers
    });
  } catch (error) {
    console.error('camera proxy failed', error);
    return Response.json(
      { error: error instanceof Error ? error.message : 'proxy failed' },
      { status: 500 }
    );
  }
}
