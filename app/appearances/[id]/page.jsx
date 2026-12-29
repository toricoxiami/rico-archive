import {Detail} from '../../archive'
import {events as list,findRecord} from '../../../lib/archive.mjs'
import {notFound} from 'next/navigation'
export default async function Page({params}){
 const x=findRecord(list,(await params).id)
 if(!x)notFound()
 const i=list.indexOf(x)
 return <Detail item={x} prev={list[i-1]} next={list[i+1]}/>
}
export const dynamicParams=false
export function generateStaticParams(){
 return list.map(x=>({id:String(x.source_id)}))
}
export async function generateMetadata({params}){
 const x=findRecord(list,(await params).id)
 if(!x)return {}
 const title=x.event_date+' · '+x.title+' ｜ 佐々木李子 ｜ RICO ARCHIVE'
 return {title,alternates:{canonical:'https://riconotorico.live/appearances/'+x.source_id}}
}
