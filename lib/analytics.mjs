import {indexable,origin} from './visibility.mjs'

// Route names must never be derived from search parameters.
export function analyticsRoute(path){
 if(!path || !indexable(path))return null
 return path.replace(/^\/(works|appearances)\/[^/]+$/,'/$1/[id]')
}

export function publicPageview(event){
 if(event.type!=='pageview')return null
 try{
  const url=new URL(event.url,origin)
  if(url.origin!==origin||!analyticsRoute(url.pathname))return null
  return {...event,url:origin+url.pathname}
 }catch{return null}
}
