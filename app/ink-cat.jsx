import {useState,useEffect,useRef} from 'react'
import {useLang} from './lang'

export default function InkCat(){
 const {lang}=useLang()
 const [take,replay]=useState(0)
 const label={zh:'轻摸小猫，看墨色染上来',ja:'猫をなでて、墨色に染める',en:'Pet the cat to watch it turn ink black',ko:'고양이를 쓰다듬어 먹빛으로 물들이기'}
 const [home,setHome]=useState(false)
 const [pet,setPet]=useState(false)
 useEffect(()=>{
  if(!pet)return
  const timer=setTimeout(()=>setPet(false),1900)
  return ()=>clearTimeout(timer)
 },[pet,take])
 const call={zh:'叫小猫回纸箱',ja:'猫を段ボール箱に呼ぶ',en:'Call the cat to the box',ko:'고양이를 상자로 부르기'}
 const release={zh:'让小猫出去散步',ja:'猫を散歩に送り出す',en:'Let the cat explore',ko:'고양이를 산책 보내기'}
 return <div className="kittenYard" data-home={home} data-pet={pet}>
  <div className="kittenPath"><div className="kittenStep">
  <button className="inkCat" type="button" aria-label={label[lang]} onClick={()=>{replay(n=>n+1);setPet(true)}}>
  <SittingCat take={take}/>
  <svg className="walkingCat" viewBox="0 0 104 94" aria-hidden="true">
   <g fill="none" stroke="#211f29" strokeWidth="8" strokeLinecap="round">
    <path d="M74 58Q94 55 95 33T87 15"/>
    <path stroke="#ddd9d5" d="M90 14L86 16"/>
    {[31,39,67,75].map((x,i)=><path key={x} className={i===0||i===3?'pawA':'pawB'} d={'M'+x+' 62l-2 19h-3'}/>)}
   </g>
   <ellipse cx="53" cy="55" rx="32" ry="16" fill="#211f29"/>
   <g transform="translate(-4 14) scale(.72)">
    <path fill="#211f29" d="M10 29L9 3L30 16Q43 12 52 16L72 4L70 30C80 66 1 66 10 29"/>
    <path fill="#ae7b82" d="M14 12L24 19L15 23ZM67 13L58 20L66 23Z"/>
    {[21,45].map(x=><g key={x}><circle cx={x} cy="34" r="6" fill="#f6d78c"/><ellipse cx={x-2} cy="34" rx="2.6" ry="5"/><circle cx={x-3} cy="31" r="1.3" fill="white"/></g>)}
    <path fill="#e3aaa2" d="M29 39h6l-3 3Z"/>
   </g>
  </svg>
  </button></div></div>
  <button className="kittenBox" type="button" aria-label={(home?release:call)[lang]} onClick={()=>{setHome(!home);setPet(false)}}>
   <svg viewBox="0 0 120 78" aria-hidden="true">
    <g stroke="#835636" strokeLinejoin="round">
     <path fill="#ba8758" d="M13 22L27 4L97 10L106 26L94 72L24 68Z"/>
     <path fill="#865638" d="M13 22L50 15L106 26L79 37Z"/>
     <path fill="#dfac71" d="M13 22L79 30V76L15 67Z"/>
     <path fill="#b47b47" d="M79 30L106 26L104 68L79 76Z"/>
     <path fill="#f1ca92" d="M13 22L79 30L69 44L2 35ZM79 30L106 26L118 37L91 43Z"/>
    </g>
    <path fill="#f8dca6" d="M40 39L52 41V72L40 70Z" opacity=".7"/>
    <g fill="#845638" transform="translate(62 56) rotate(12)">
     <path d="M-6 4Q0 -8 6 4Q7 8 0 6Q-7 8 -6 4"/>
     {[-6,-2,2,6].map(x=><ellipse key={x} cx={x} cy={Math.abs(x)===6?-2:-5} rx="1.6" ry="2.2"/>)}
    </g>
   </svg>
  </button>
  <style>{`
   .kittenYard{--cat:clamp(58px,9vw,86px);position:relative;height:calc(var(--cat) * 1.28);border-bottom:1px solid var(--line);margin-bottom:16px}
   .kittenPath{position:absolute;inset:0 calc(var(--cat) * 1.12) 0 0;pointer-events:none}
   .kittenStep{position:absolute;bottom:-5%;left:22%;width:var(--cat);pointer-events:auto}
   .kittenYard button{display:block;min-width:0;min-height:0;padding:0;margin:0;background:transparent;border:none;cursor:pointer;color:var(--wine)}
   .kittenYard .inkCat{width:100%}
   .kittenYard svg{display:block;width:100%;filter:drop-shadow(0 0 1px #fff9)}
   .kittenYard .walkingCat{display:none;position:absolute;inset:0}
   .kittenYard .kittenBox{position:absolute;bottom:0;right:0;width:calc(var(--cat) * 1.14)}
   .kittenYard button:focus-visible{outline:2px dashed currentColor;outline-offset:2px}
   .kittenYard[data-home=true] .kittenStep{left:100%;bottom:26%}
   @media(prefers-reduced-motion:no-preference){
    .kittenYard[data-home=false] .kittenStep{animation:roam 24s linear infinite}
    .kittenYard[data-home=false] .inkCat svg:first-child{animation:sitting 24s linear infinite}
    .kittenYard[data-home=false] .walkingCat{display:block;animation:walking 24s linear infinite}
    .kittenYard[data-pet=true] .kittenStep,.kittenYard[data-pet=true] .inkCat svg:first-child,.kittenYard[data-pet=true] .walkingCat{animation-play-state:paused}
    .kittenYard[data-pet=true] .walkingCat{opacity:0}
    .kittenYard[data-pet=true] .inkCat svg:first-child{visibility:visible!important}
    .pawA,.pawB{transform-box:fill-box;transform-origin:top;animation:stride .32s ease-in-out infinite alternate}
    .pawB{animation-direction:alternate-reverse}
    @keyframes stride{from{transform:rotate(-27deg)}to{transform:rotate(27deg)}}
    @keyframes roam{0%,10%,90%,100%{left:22%}20%,30%{left:0}60%,70%{left:76%}}
    @keyframes sitting{0%,10%,20%,30%,60%,70%,90%,100%{visibility:visible}10.01%,19.99%,30.01%,59.99%,70.01%,89.99%{visibility:hidden}}
    @keyframes walking{0%,10%,20%,30%,60%,70%,90%,100%{visibility:hidden}10.01%,19.99%,70.01%,89.99%{visibility:visible;transform:scaleX(1)}30.01%,59.99%{visibility:visible;transform:scaleX(-1)}}
    .inkFlow{animation:inkRise 1.85s ease-in-out}
    .inkEyes{transform-origin:44px 32px;animation:inkBlink 1.85s}
    @keyframes inkRise{0%,100%{transform:translateY(0)}25%,39%{transform:translateY(104px)}}
    @keyframes inkBlink{0%,14%,86%,100%{transform:scaleY(1)}7%,93%{transform:scaleY(.08)}}
   }
   @media(prefers-reduced-motion:reduce){.inkCat:active svg{opacity:.65}}
   @media print{.kittenYard{display:none}}
  `}</style>
 </div>
}

function SittingCat({take=0}){
 return (
  <svg viewBox="0 0 104 94" aria-hidden="true">
   <defs>
    <g id="inkKitten">
     <path d="M51 79 Q91 91 94 63 Q96 50 86 53" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round"/>
     <path fill="currentColor" d="M29 39Q34 54 23 65Q16 78 28 84L62 84Q78 84 69 66Q58 52 62 39Z"/>
     <path fill="currentColor" d="M18 27Q15 3 19 5L34 16Q45 13 55 16L70 5Q74 3 71 27C83 59 7 59 18 27Z"/>
    </g>
    <clipPath id="inkWash"><path key={take} className={take?'inkFlow':''} d="M0 -14Q22 -7 37 -14T68 -14T105 -14V96H0Z"/></clipPath>
   </defs>
   <ellipse cx="51" cy="84" rx="44" ry="3" fill="currentColor" opacity=".16"/>
   <use href="#inkKitten" color="#bbb8b5"/>
   <use href="#inkKitten" color="#211f29" clipPath="url(#inkWash)"/>
   <path fill="#ddd9d5" d="M90 47Q86 46 83 49Q78 55 86 58L90 57L88 54L91 53Z"/>
   <path fill="#ac797b" d="M21 12L29 18L22 22ZM68 12L60 18L67 22Z"/>
   <g key={'eyes'+take} className={take?'inkEyes':''}>
    {[32,57].map(x=><g key={x}><ellipse cx={x} cy="32" rx="6" ry="6.5" fill="#f6d78c"/><ellipse cx={x-1} cy="32" rx="2.6" ry="5"/><circle cx={x-2} cy="29" r="1.3" fill="white"/></g>)}
   </g>
   <path fill="#e3aaa2" d="M42 36Q44 34 47 36L44.5 39Z"/>
   <path stroke="#93888a" fill="none" strokeLinecap="round" d="M23 36L6 33M23 39L7 41M66 36L83 33M66 39L82 41M36 67L34 79Q33 84 44 83V76V83Q56 84 55 79L53 67"/>
   <path fill="#fff" opacity=".48" d="M44 53L45.6 57L49 58L45.6 59L44 63L42.4 59L39 58L42.4 57Z"/>
  </svg>
 )
}

export function HomeCat(){
 const drawn=useRef(false)
 const [show,setShow]=useState(false)
 useEffect(()=>{
  if(drawn.current)return
  drawn.current=true
  // 11/10: ten quiet slots, one visit. Draw only after hydration.
  setShow(Math.floor(Math.random()*11)===10)
 },[])
 if(!show)return null
 return <a className="homeCat" href="/works/85" aria-label="My name is…">
  <SittingCat/>
  <style>{`
   .hero .homeCat{position:absolute;right:7%;top:10%;width:clamp(64px,8vw,96px);line-height:0;z-index:1;border:0}
   .homeCat svg{width:100%;filter:drop-shadow(0 0 1px #fff) drop-shadow(0 2px 5px #ffe3b577)}
   .homeCat:focus-visible{outline:2px dashed #ffda89;outline-offset:3px}
   @media(max-width:760px){.hero .homeCat{width:56px;top:78px;right:12px}}
   @media(prefers-reduced-motion:no-preference){.homeCat:is(:hover,:focus-visible) svg{transform:rotate(-7deg)}}
  `}</style>
 </a>
}
