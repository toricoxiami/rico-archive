import Chart from '../app/chart'
import Editor from '../app/editor'
import Journal from '../app/journal'
import {Languages} from '../app/lang'
import {createRoot} from 'react-dom/client'
import {Home,Catalog,Detail,Header,Footer} from '../app/archive'
import {Sources} from '../app/sources-view'
import {Profile} from '../app/profile'
const {songs,events,highlights,artist}=ARCHIVE
const icon=document.querySelector('link[rel="icon"]').href
const root=createRoot(document.querySelector('#app'))
function render(){
 const url=new URL(location.hash.slice(1)||'/','https://offline.local')
 const [,page,key]=url.pathname.split('/')
 const live=page==='appearances',list=live?events:songs
 let view=<Home offline {...{songs,events,highlights}}/>
 if(page==='ranking')view=<Chart events={events} songs={songs}/>
 if(page==='maintenance')view=<Editor events={events} songs={songs}/>
 if(page==='stats')view=<Journal events={events} songs={songs} offline/>
 if(page==='sources')view=<Sources artist={artist}/>
 if(page==='wiki')view=<Profile artist={artist}/>
 if(live||page==='works'){
 const i=list.findIndex(x=>String(x.source_id??x.id)===(!live&&key==='110'?'116':key))
 view=i>=0?<Detail item={list[i]} prev={list[i-1]} next={list[i+1]}/>:<Catalog key={url.href} items={list} live={live}
  initialView={url.searchParams.get('view')||'list'} initialMonth={url.searchParams.get('month')||''}
  initialOrder={url.searchParams.get("order")} initialYear={url.searchParams.get('year')||''} initialVenue={url.searchParams.get('venue')||''}
  initial={url.searchParams.get('filter')||''} query={url.searchParams.get('q')||''}/>
 }
 root.render(<><Languages><Header offline icon={icon} active={'/'+page}/><main>{view}</main><Footer offline/></Languages></>)
 scrollTo(0,0)
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 const path=a?.getAttribute('href')
 if(path?.startsWith('/')){e.preventDefault();location.hash=path}
})
window.addEventListener('hashchange',render)
render()