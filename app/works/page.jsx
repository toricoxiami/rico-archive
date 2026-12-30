import {Catalog} from '../archive'
import {songs} from '../../lib/archive.mjs'
export default async function Page({searchParams}){
 const {filter,q,order}=await searchParams
 return <Catalog live={false} initialOrder={order} items={songs} initial={String(filter||'')} query={String(q||'')}/>
}