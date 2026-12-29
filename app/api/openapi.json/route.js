import {json,meta} from '@/lib/open-api.mjs'
export const dynamic='force-static'
const str={type:'string'},int={type:'integer'},url={type:'string',format:'uri'}
const array=items=>({type:'array',items})
const object=properties=>({type:'object',properties,required:Object.keys(properties),additionalProperties:false})
const work=object({id:int,title:str,category:str,release_date:{type:['string','null']},url})
const event=object({source_id:str,event_date:str,url})
const routes={
 meta:object({version:str,snapshot:str,build:str,works:int,appearances:int,setlists:int,scope:str,sources:url}),
 artist:object({name_ja:str,name_zh:str,name_en:str,url}),
 works:array(work),'works/{id}':work,'works/{id}/performances':array(str),
 appearances:array(event),'appearances/{id}':event,
 setlists:array(object({source_id:str,tracks:array(object({order:int,work_id:int}))}))
}
export function GET(){
 const paths={}
 for(const [name,schema] of Object.entries(routes)){
  const parameters=name.includes('{id}')?[{name:'id',in:'path',required:true,schema:name.startsWith('works')?int:str}]:[]
  paths['/api/v1/'+name]={get:{summary:name,parameters,responses:{
   200:{description:'Public index data',content:{'application/json':{schema}}},
   304:{description:'Not modified'},404:{description:'Unknown record'},429:{description:'Retry later'}
  }}}
 }
 return json({openapi:'3.1.0',info:{title:'RICO ARCHIVE',version:meta.version,description:meta.scope+' See /sources for terms.'},paths})
}
