import {publicBuild} from '../lib/visibility.mjs'
import PublicAnalytics from './analytics'
import {Languages} from './lang'
import './globals.css'
import {Header,Footer} from './archive'
const title='RICO ARCHIVE · 佐々木李子'
const description='佐々木李子さんの楽曲や出演情報、セットリストをまとめた非公式ファンサイトです。参加した公演を記録して、聴いた曲を年ごとに振り返れます。'
const cover='https://riconotorico.live/rico-share.png'
export const metadata={
 openGraph:{title,description,images:[{url:cover,width:1200,height:630,alt:title}]},
 twitter:{card:'summary_large_image',title,description,images:[{url:cover,alt:title}]},
 robots:{index:publicBuild(),follow:publicBuild()},title:'RICO ARCHIVE · 佐々木李子',description:'佐佐木李子歌曲与出演档案'}
function BackgroundBird(){
 // Lift by 1.5 eye diameters before rotating so the offset points up-right.
 return <svg aria-hidden="true" focusable="false" className="backgroundBird" viewBox="-20 -36 160 160">
  <g transform="rotate(45 60 44) translate(0 -12.9)" fill="currentColor">
   <path d="M47 99v11l-6 3m6-3 3 4m23-15v11l6 3m-6-3-3 4" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round"/>
   <g fill="currentColor" stroke="white" strokeWidth="1.4">
    <ellipse cx="21" cy="56" rx="7" ry="14" transform="rotate(18 21 56)"/>
    <ellipse cx="99" cy="56" rx="7" ry="14" transform="rotate(-18 99 56)"/>
   </g>
   <path fill="white" stroke="currentColor" strokeWidth="0.85" d="M60 16C39 16 22 40 22 69C22 92 37 104 60 104C83 104 98 92 98 69C98 40 81 16 60 16Z"/>
   <g fill="currentColor">
    <circle cx="47" cy="44" r="4.3"/><circle cx="73" cy="44" r="4.3"/>
    <path d="M54 49Q60 40 66 49Q60 54 54 49"/>
   </g>
  </g>
 </svg>
}
export default function Layout({children}){return <html lang="zh-CN"><body><BackgroundBird/><Languages><Header/><main>{children}</main><Footer/></Languages>{publicBuild()&&<PublicAnalytics/>}</body></html>}
