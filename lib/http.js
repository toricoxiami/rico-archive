import { NextResponse } from 'next/server';
import crypto from 'node:crypto';

// Shared ETag/304 handling so the public API matches the reference site's contract.
export function withETag(request, payload) {
  const body = JSON.stringify(payload);
  const etag = `W/"${crypto.createHash('sha256').update(body).digest('hex').slice(0, 16)}"`;
  const inm = request.headers.get('if-none-match');
  if (inm && inm === etag) {
    return new NextResponse(null, { status: 304, headers: { ETag: etag } });
  }
  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
      Link: '</sources>; rel="describedby"',
      ETag: etag,
    },
  });
}

export function problem(status, title, detail = '') {
  return new NextResponse(
    JSON.stringify({ type: 'about:blank', title, status, detail }),
    { status, headers: { 'Content-Type': 'application/problem+json; charset=utf-8' } }
  );
}
