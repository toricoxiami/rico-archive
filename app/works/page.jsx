import {Catalog} from '../archive'
import {songs} from '../../lib/archive.mjs'
export default async function Page({searchParams}){
 const {filter,q}=await searchParams
 return <Catalog live={false} items={songs} initial={String(filter||'')} query={String(q||'')}/>
}