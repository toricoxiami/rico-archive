export function parseImport(text){
 const s=text.trim()
 const user=s.match(/^https?:\/\/(?:www\.)?eventernote\.com\/users\/([\w-]+)(?:\/events)?\/?(?:[?#]\S*)?$/i)
 if(user)return {user:user[1]}
 const urls=[...s.matchAll(/(?:^|[\s"'(,])(?:https?:\/\/(?:www\.)?eventernote\.com)?\/events\/(\d+)(?=[?#/"'\s),]|$)/gi)].map(x=>x[1])
 if(urls.length)return {ids:[...new Set(urls)]}
 let parts
 try{parts=s.startsWith('[')?JSON.parse(s):s.split(/[\s,，;；]+/)}catch{return {}}
 if(!Array.isArray(parts)||!parts.length||!parts.every(x=>['number','string'].includes(typeof x)&&/^(?:\d+|valencia-[12]|fc-20270214-[12]|paper-\d{8})$/.test(x)))return {}
 return {ids:[...new Set(parts.map(String))]}
}
