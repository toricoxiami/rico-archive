// Browse memberships are independent of the original API and diary categories.
export const sections=[
 ['solo','个人名义',[
  ['sasaki','佐々木李子',s=>(s.category==='solo'&&!s.byline?.startsWith('Rico（'))||[68,84,201].includes(s.id)],
  ['rico-era','Rico',s=>s.category==='solo'&&s.byline?.startsWith('Rico（')]
 ]],
 ['bandori','BanG Dream!',[
  ['ave','Ave Mujica',s=>s.category==='ave-mujica'||[905,906].includes(s.id)],
  ['sumimi','sumimi',[97,153]],
  ['bandori-other','其他参与作品',[162]]
 ]],
 ['characters','角色歌曲',[
  ['world-dai-star','ワールドダイスター',[95,96,117,121,122,123,126,132,147,148,149,157,163,164,166,172]],
  ['prichan','キラッとプリ☆チャン',[58,59,60,64,71,77,113,194,202]],
  ['jashin','邪神ちゃんドロップキック',[28,29,55,56,57,70]],
  ['gunvolt','蒼き雷霆 ガンヴォルト 鎖環',[106,107,108,109,115]],
  ['kageki','かげきしょうじょ!!',[73,74,75,76]],
  ['t7s','Tokyo 7th シスターズ',[114,125,130]],
  ['crane','クレーンゲール',[15,17]],
  ['annie','Annie',[1,2]],
  ['rock','幕末Rock 虚魂',[66]],
  ['cheer','Cheer球部！',[78]],
  ['last-memories','De:Lithe Last Memories',[124]],
  ['endfield','アークナイツ：エンドフィールド',[181]],
  ['synapstory','SynapstoRy',[191]]
 ]],
 ['projects','组合与企划',[
  ['precure','プリキュア',[79,104,105,203]],
  ['re-connect','Re-connect',[26,27]],
  ['collab','合作演唱',[12,68]],
  ['nekotan','ネコたん！',[200]]
 ]],
 ['covers','翻唱',[
  ['other-covers','个人及其他翻唱',s=>s.category==='cover'&&![905,906].includes(s.id)],
  ['ave-covers','Ave Mujica',[905,906]]
 ]],
 ['special','特殊',[]],
 ['unknown','待确认',[]]
]
export function memberships(song){
 const result=[]
 for(const [key,name,children] of sections){
  if(!children.length&&song.category===key)result.push({key,name})
  for(const [sub,title,rule] of children){
   if(Array.isArray(rule)?rule.includes(song.id):rule(song))result.push({key,name,sub,title})
  }
 }
 return result
}
export const sectionFor=filter=>sections.find(([key,,children])=>key===filter||children.some(([sub])=>sub===filter))
export const oldFilters={'个人名义':'solo','Ave Mujica':'ave','角色 / 企划':'characters','特殊':'special','翻唱':'covers','待确认':'unknown'}
