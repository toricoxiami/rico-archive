import { getWorks, CATEGORY_LABELS } from '@/lib/data';
import { withETag, problem } from '@/lib/http';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  if(process.env.VERCEL_ENV==='production')return new Response(null,{status:404})
  const category = new URL(request.url).searchParams.get('category');
  if (category && !CATEGORY_LABELS[category]) {
    return problem(400, 'Invalid category', `Allowed: ${Object.keys(CATEGORY_LABELS).join(', ')}`);
  }
  return withETag(request, getWorks(category || undefined));
}
