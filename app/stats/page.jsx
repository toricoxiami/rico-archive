export const metadata={robots:{index:false,follow:false}}
import {today} from '../../lib/sets.mjs'
import {queryUser} from '@/lib/eventernote'
import {validUser} from '../../lib/query.mjs'
import {assembleStats} from '@/lib/data'
import Journal from '../journal'
import {songs,events as archive} from '../../lib/archive.mjs'
import Results from './results'
export const dynamic='force-dynamic'
export const maxDuration=60
export default async function Page({searchParams}){
 const {userId}=await searchParams
 if(!userId)return <Journal events={archive} songs={songs}/>
 if(!validUser(userId))return <Results invalid/>
 try{
 const {activities:events,nickname,remoteEventCount,partial,rowsRead}=await queryUser(userId)
 return <Journal key={userId} events={archive} songs={songs} profile={{userId,nickname,uniqueCount:events.length,ids:assembleStats(events).matchedEvents.map(e=>String(e.source_id)),total:remoteEventCount,partial,rowsRead,cut:today()}}/>
 }catch(e){return <Results retry={e.retry} user={userId} failed/>}
}
