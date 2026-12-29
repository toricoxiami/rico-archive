import {status} from './coverage.mjs'

// Work with date strings from the archive. Never convert a venue date to browser time.
export function calendarIndex(events,cut,visits=new Set()){
 const days=new Map(),months=new Map(),years=new Map()
 for(const event of events){
  const date=event.event_date
  if(!days.has(date))days.set(date,[])
  const attended=date<=cut&&visits.has(String(event.source_id))
  days.get(date).push({event,attended})
  for(const [index,key] of [[months,date.slice(0,7)],[years,date.slice(0,4)]]){
   if(!index.has(key))index.set(key,{key,shows:0,days:0,covered:0,partial:0,future:0,visits:0})
   const row=index.get(key)
   row.shows++
   if(days.get(date).length===1)row.days++
   if(date>cut)row.future++
   if(attended)row.visits++
   if(event.tracks?.length)row.covered++
   if(status(event)==='partial')row.partial++
  }
 }
 return {days,months,years}
}
export function monthDays(month){
 const [y,m]=month.split('-').map(Number)
 return {
  offset:new Date(Date.UTC(y,m-1,1)).getUTCDay(),
  dates:Array.from({length:new Date(Date.UTC(y,m,0)).getUTCDate()},(_,i)=>month+'-'+String(i+1).padStart(2,'0'))
 }
}
export function shiftMonth(month,delta){
 const [y,m]=month.split('-').map(Number)
 return new Date(Date.UTC(y,m-1+delta,1)).toISOString().slice(0,7)
}
export function validMonth(value){
 return typeof value==='string'&&/^20\d\d-(0[1-9]|1[012])$/.test(value)?value:''
}
