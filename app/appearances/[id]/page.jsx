import {Detail} from '../../archive'
import {events as list,findRecord} from '../../../lib/archive.mjs'
import {notFound} from 'next/navigation'
export default async function Page({params}){
 const x=findRecord(list,(await params).id)
 if(!x)notFound()
 const i=list.indexOf(x)
 return <Detail item={x} prev={list[i-1]} next={list[i+1]}/>
}