import { NextResponse } from 'next/server';
import { artist } from '@/lib/data';
import { withETag } from '@/lib/http';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  if(process.env.VERCEL_ENV==='production')return new Response(null,{status:404})
  return withETag(request, artist);
}
