import {Home} from './archive'
import {songs,events,highlights} from '../lib/archive.mjs'
export default function Page(){return <Home songs={songs} events={events} highlights={highlights}/>}