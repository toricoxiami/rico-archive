import { getAppearances } from '@/lib/data';
import { withETag } from '@/lib/http';

// Dynamic so If-None-Match is visible at request time; responses are still cheap
// (in-memory JSON) and carry a 5-minute public cache header.
export const dynamic = 'force-dynamic';

export async function GET(request) {
  if(process.env.VERCEL_ENV==='production')return new Response(null,{status:404})
  const limitParam = Number(new URL(request.url).searchParams.get('limit') || 1000);
  const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 1000) : 1000;
  return withETag(request, getAppearances(limit));
}
