'use client'
import {useState,useEffect,useRef} from 'react'
import {INTERVAL,validUser} from '../lib/query.mjs'
import {parseImport} from '../lib/import.mjs'
import {useLang} from './lang'
const key='rico.nextQuery'
export function useGate(retry=0){
 const {t}=useLang(),[seconds,set]=useState(0),until=useRef(0)
 function tick(){
  try{until.current=Math.max(until.current,Number(localStorage.getItem(key))||0)}catch{}
  const left=Math.max(0,Math.ceil((until.current-Date.now())/1000))
  set(left)
  return left
 }
 function pause(n){
  until.current=Math.max(until.current,Date.now()+n*1000)
  tick()
  try{localStorage.setItem(key,String(until.current))}catch{}
 }
 useEffect(()=>{
  if(retry)pause(retry)
  tick()
  const timer=setInterval(tick,500)
  window.addEventListener('storage',tick)
  return ()=>{clearInterval(timer);window.removeEventListener('storage',tick)}
 },[])
 function start(){
  if(tick())return false
  pause(INTERVAL)
  return true
 }
 const wait=seconds?t('请稍候 ','あと ','Wait ')+seconds+t(' 秒',' 秒',' s'):''
 return {start,pause,wait}
}
export function Lookup({gate,busy,user='',onImport,home=false}){
 const {t}=useLang()
 const [pending,setPending]=useState(false)
 useEffect(()=>{
  const reset=()=>setPending(false)
  const timer=pending?setTimeout(reset,60000):null
  window.addEventListener('pageshow',reset)
  return ()=>{clearTimeout(timer);window.removeEventListener('pageshow',reset)}
 },[pending])
 return <form className="controls" action="/stats" onSubmit={e=>{
  const x=e.currentTarget.elements.namedItem('userId')
  x.value=parseImport(x.value).user||x.value.trim().replace(/^@/,'')
  if(!validUser(x.value)){e.preventDefault();x.setCustomValidity(t('请检查用户名','ユーザー名を確認してください','Check username'));x.reportValidity();return}
  if(e.nativeEvent.submitter?.value==='import'&&onImport){e.preventDefault();return onImport(x.value)}
  if(pending||busy||!gate.start())e.preventDefault()
  else setPending(true)
 }}><input name="userId" aria-label={t("Eventernote 用户名或链接","Eventernote ユーザー名・URL","Eventernote username or URL")} autoCapitalize="none" spellCheck={false} required defaultValue={user} onInput={e=>e.target.setCustomValidity('')} placeholder={t('Eventernote 用户名','Eventernote ユーザー名','Eventernote username')}/><button disabled={pending||busy||!!gate.wait}>{pending?t('排队查询中…','順番に取得中…','Looking up…'):gate.wait||(home?t('查看统计 →','統計を見る →','View stats →'):t('只读查询','閲覧のみ','View without saving'))}</button>
 {onImport&&<button value="import" disabled={pending||busy||!!gate.wait}>{busy?'…':t('导入我的记录','自分の記録に追加','Import to my shows')}</button>}</form>
}
