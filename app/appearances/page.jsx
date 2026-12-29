import {Catalog} from '../archive'
import {events} from '../../lib/archive.mjs'
export default async function Page({searchParams}){
 const {filter,q,view,month,year,venue}=await searchParams
 return <Catalog initialVenue={venue} initialYear={year} initialView={view} initialMonth={month} live={true} items={events} initial={String(filter||'')} query={String(q||'')}/>
}