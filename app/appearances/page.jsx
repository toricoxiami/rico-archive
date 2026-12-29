import {Catalog} from '../archive'
import {events} from '../../lib/archive.mjs'
export default async function Page({searchParams}){
 const {filter,q}=await searchParams
 return <Catalog live={true} items={events} initial={String(filter||'')} query={String(q||'')}/>
}