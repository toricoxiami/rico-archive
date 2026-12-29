export const INTERVAL=10
export function validUser(id){
 return typeof id==='string' && /^[A-Za-z0-9-]{1}[A-Za-z0-9_-]{0,39}$/.test(id) && !/^(notice|timeline)$/i.test(id)
}
