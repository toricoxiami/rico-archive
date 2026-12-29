import {songs,events} from '../lib/archive.mjs'
export default function sitemap(){
 const base=(process.env.SITE_URL||'http://localhost:3000').replace(/\/$/,'')
 return ['','/api','/ranking','/wiki','/sources','/works','/appearances',...songs.map(x=>'/works/'+x.id),...events.map(x=>'/appearances/'+x.source_id)].map(path=>({url:base+path}))
}
