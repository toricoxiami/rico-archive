// Fan citations stay in the private input files. Only reviewed organization
// accounts can be linked from a public setlist.
function fanPost(value){
 if(!value)return false
 const url=new URL(value)
 return /(^|\.)(x|twitter)\.com$/i.test(url.hostname)&&
 !/^\/(sasakirico|sasakiricostaff|anisama|boatracetoda)\/status\/\d+\/?$/i.test(url.pathname)
}
const publishers=new Set(['bandori.live','bushiroad.co.jp','pylonport.bandainamcomusiclive.co.jp','prtimes.jp','www.animatetimes.com','www.lisani.jp','www.anisama.tv'])
function fanReport(value){
 const u=new URL(value)
 if(/(^|\.)(x|twitter)\.com$/i.test(u.hostname))return false
 return !publishers.has(u.hostname)
}
export function publicEntry(row){
 const hidden=fanPost(row.source)
 const info={...row.info}
 const more=info.more||[]
 if(hidden||more.some(([url])=>fanPost(url)))info.torico=true
 if(row.source&&fanReport(row.source))info.anonymousReport=true
 if(hidden||info.anonymousReport)delete info.author
 if(info.more)info.more=more.filter(([url])=>!fanPost(url)&&!fanReport(url))
 return {...row,source:hidden||info.anonymousReport||(info.sourceTrack&&info.sourceTrack!==row.work_id)?null:(row.source??null),info}
}
