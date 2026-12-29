import {publicBuild,origin} from '../lib/visibility.mjs'
export default function robots(){
 return {
  rules:[publicBuild()?{userAgent:'*',allow:'/',disallow:['/stats','/maintenance','/api/','/api-doc']}:{userAgent:'*',disallow:'/'}],
  sitemap:origin+'/sitemap.xml'
 }
}
