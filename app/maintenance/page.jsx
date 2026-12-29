import {notFound} from 'next/navigation'
import Editor from '../editor'
import {events,songs} from '../../lib/archive.mjs'
export const metadata={robots:{index:false,follow:false}}
export default function Maintenance(){
 if(process.env.VERCEL_ENV==='production')notFound()
 return <Editor events={events} songs={songs}/>
}
