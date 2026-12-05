import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

async function proxy(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const rawUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL;
  if (!rawUrl) {
    return NextResponse.json(
      { error: 'API_URL is not configured' },
      { status: 500 }
    );
  }

  const { path } = await context.params;
  const baseUrl = rawUrl.replace(/\/+$/, '');
  const search = req.nextUrl.search || '';
  const targetUrl = `${baseUrl}/${path.join('/')}${search}`;

  const headers = new Headers(req.headers);
  headers.delete('host');

  const init: RequestInit = {
    method: req.method,
    headers,
  };

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    init.body = await req.arrayBuffer();
  }

  const upstreamRes = await fetch(targetUrl, init);
  const resHeaders = new Headers(upstreamRes.headers);
  resHeaders.delete('content-encoding');

  return new NextResponse(upstreamRes.body, {
    status: upstreamRes.status,
    headers: resHeaders,
  });
}

export {
  proxy as GET,
  proxy as POST,
  proxy as PUT,
  proxy as PATCH,
  proxy as DELETE,
  proxy as OPTIONS,
};
