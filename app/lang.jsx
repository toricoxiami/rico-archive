'use client'
import {useState,useContext,useEffect,createContext} from 'react'
import ko from '../lib/ko.mjs'
const Language=createContext(null)
export function Languages({children}){
 const [lang,set]=useState('zh'),[theme,paint]=useState('wine')
 useEffect(()=>{
 const valid=x=>['zh','ja','en','ko'].includes(x)
 const url=new URL(location.href)
 const requested=url.searchParams.get('lang')
 const detected=(navigator.languages?.length?navigator.languages:[navigator.language]).map(x=>x?.split('-')[0].toLowerCase()).find(valid)
 let preferred
 try{
 const l=localStorage.getItem('rico.lang')
 if(valid(l))preferred=l
 const theme=localStorage.getItem('rico.theme')
 if(['wine','blue','gold','reversi'].includes(theme))paint(theme)
 }catch{}
 if(valid(requested))try{sessionStorage.setItem('rico.entry',requested)}catch{}
 let entry
 try{entry=sessionStorage.getItem('rico.entry')}catch{}
 set(valid(requested)?requested:valid(entry)?entry:preferred||detected||'zh')
 },[])
 useEffect(()=>{document.documentElement.lang=lang==='zh'?'zh-CN':lang;document.documentElement.dataset.theme=theme},[lang,theme])
 function change(key,value){
 if(key==='lang'){
 const url=new URL(location.href)
 if(url.searchParams.has('lang')){
 url.searchParams.delete('lang')
 try{history.replaceState(history.state,'',url.href)}catch{}
 }
 try{sessionStorage.removeItem('rico.entry')}catch{}
 }
 (key==='lang'?set:paint)(value);try{localStorage.setItem('rico.'+key,value)}catch{}}
 return <Language.Provider value={{lang,theme,change,t:(zh,ja,en)=>lang==='ko'?(ko[zh]??en):({zh,ja,en})[lang]}}>{children}</Language.Provider>
}
export const useLang=()=>useContext(Language)
export function Switch(){
 const {lang,theme,change,t}=useLang()
 return <div className="settings"><label>{t('语言/Language：','言語/Language：','Language: ')}<select className="lang" value={lang} onChange={e=>change('lang',e.target.value)}><option value="zh">中文</option><option value="ja">日本語</option><option value="en">English</option><option value="ko">한국어</option></select></label>
 <label>{t('主题','テーマ','Theme')} <select className="lang" value={theme} onChange={e=>change('theme',e.target.value)}><option value="wine">{t('酒红','ワイン','Wine')}</option><option value="blue">{t('蓝玫瑰','青い薔薇','Blue Rose')}</option><option value="gold">{t('黑金','黒金','Black Gold')}</option><option value="reversi">RE;VERSI</option></select></label></div>
}