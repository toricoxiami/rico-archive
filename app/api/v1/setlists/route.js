import {json,setlists} from '@/lib/open-api.mjs'
export const dynamic='force-static'
export function GET(){return json(setlists)}
