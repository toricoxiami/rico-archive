import Chart from '../chart'
import {events,songs} from '../../lib/archive.mjs'
export const dynamic='force-dynamic'
export default function Page(){return <Chart events={events} songs={songs}/>}
