import {json,works} from '@/lib/open-api.mjs'
export const dynamic='force-static'
export function GET(){return json(works)}
