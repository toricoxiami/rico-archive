export const origin='https://riconotorico.live'
export function publicBuild(){
 return process.env.VERCEL_ENV==='production' && process.env.RICO_PUBLIC_BETA==='1' && process.env.SITE_URL===origin
}
export function indexable(path){
 return /^\/(?:ranking|wiki|sources|api|(?:works|appearances)(?:\/(?:\d+|valencia-[12]|fc-20270214-[12]|paper-\d{8}))?)?$/.test(path)
}
export function publicApi(path){
 return /^\/api\/(?:openapi\.json|v1\/(?:artist|meta|setlists|works(?:\/\d+(?:\/performances)?)?|appearances(?:\/(?:\d+|valencia-[12]|fc-20270214-[12]|paper-\d{8}))?))$/.test(path)
}
