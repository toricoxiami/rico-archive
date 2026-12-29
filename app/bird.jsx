'use client'
import {useState} from 'react'
import {useLang} from './lang'

export default function Bird(){
 const {t}=useLang()
 const feet='M47 99Q46 106 47 110L41 113M47 110L50 114M73 99Q74 106 73 110L79 113M73 110L70 114'
 const [tap,setTap]=useState(0)
 const label=t('和鸟子玩一下','鳥さんと遊ぶ','Play with the little bird')
 const pose=tap?['hop','tilt','flap'][(tap-1)%3]:'rest'
 return <button className="ricoBird" type="button" aria-label={label} title={label} onClick={()=>setTap(n=>n+1)}>
  <svg key={tap} data-pose={pose} viewBox="0 0 120 126" aria-hidden="true">
   <ellipse cx="60" cy="115" rx="27" ry="3" fill="#171220" opacity=".36"/>
   <g className="birdBody" stroke="#27262b" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={feet} fill="none" stroke="#fffaf3" strokeWidth="5.2"/>
    <path d={feet} fill="none" stroke="#18181b" strokeWidth="3.6"/>
    <g fill="#121215" stroke="#fffaf3" strokeWidth="1.1">
     <path className="birdWing wingLeft" d="M27 44C19 41 12 57 15 66C17 72 24 67 28 57Z"/>
     <path className="birdWing wingRight" d="M93 44C101 41 108 57 105 66C103 72 96 67 92 57Z"/>
    </g>
    <path fill="white" strokeWidth="1.6" d="M60 16C39 16 22 40 22 69C22 92 37 104 60 104S98 92 98 69C98 40 81 16 60 16Z"/>
    <g className="birdFace" fill="#29282e" stroke="none">
     <g className="birdEyes"><circle cx="47" cy="44" r="4.3"/><circle cx="73" cy="44" r="4.3"/></g>
     <path d="M54 49Q60 40 66 49Q60 54 54 49"/>
    </g>
   </g>
   {tap>0&&<g className="birdReply" fill="#ffda89" stroke="#6a3a32" strokeWidth="1.2">
    {pose==='tilt'?<path d="M94 19C78 10 88 1 94 9C100 1 110 10 94 19Z" fill="#ff91a7"/>:<path d="M98 3Q99 14 108 15Q99 16 98 26Q96 16 87 15Q96 14 98 3Z"/>}
    {pose==='flap'&&<path d="M15 18L29 14V32C29 39 17 39 20 32Q22 29 26 30V20L18 22V36C18 43 6 43 9 36Q11 33 15 34Z"/>}
   </g>}
  </svg>
 </button>
}
