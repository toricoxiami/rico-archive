let names={12:"臼澤みさき feat. Rico（佐々木李子）",26:"Re-connect · 佐々木李子",27:"Re-connect · 佐々木李子",68:"佐々木李子 × 木暮晃石",181:"佐々木李子 · Liino EP",200:"月音こな × 佐々木李子"};
for(let [name,ids] of Object.entries({"アニー":[1,2],"響子":[15,17],"ぽぽろん":[28,29,55,56,57,70],"だいあ":[58,59,60,64,71,77,113,194,202],"和泉式部":[66],"山田彩子":[73,74,75,76],"白波瀬みらん":[78],"流石知冴":[95,96,117,121,122,123,126,132,147,148,149,157,163,164,166,172],"三角初華":[97,153,162],"ルクシア":[106,107,108,109,115],"アリナ・ライスト":[114,125,130],"刃シキ":[124],"荊姫":[191]}))for(let id of ids)names[id]=name+"（佐々木李子）";
for(let i of [79,84,104,105,201])names[i]="佐々木李子 · プリキュア";

export const albums = [
 ['デリシャスパーティ♡プリキュア ボーカルアルバム ～Welcome to Delicious Party～',2022,[79,203],'プリキュア',[2,13]],
 ['RI PATHOS',2026,[173,168,174,165,169,167,171,175,176,177,178]],
 ['宵',2023,[87,88,80,89,90,91,92,93]],
 ['暁',2023,[81,82,83,84,85,86,67,68]],
 ['カーテンコールを揺らして',2019,[44,45,46,42,47,48,49,50,51,39]],
 ['瞼の裏に映るもの',2018,[30,25,19,31,24,32,33,13,34,35,36,21,37,38]],
 ['スタート！【アーティスト盤】',2020,[61,62,63,64,52,54,65]],
 ['Alea jacta est',2023,[98,99,100,101,102,103],'Ave Mujica'],
 ['ELEMENTS',2024,[135,136,137,138,131],'Ave Mujica'],
 ['Completeness',2025,[140,141,145,146,150,152,151],'Ave Mujica'],
 ['Ave Música',2026,[140,135,180,152,141,136,158,159,98,150,116,100,151,145,131],'Ave Mujica'],
 ['神の名を',2026,[184,185,186,182],'Ave Mujica']
]
export function enrich(song){
 const {id,category:c}=song
 if([3,193,196].includes(id)) Object.assign(song,{category:'special',categoryLabel:'特殊'})
 const byline=c==='solo'?(id>=4&&id<=11?'Rico（佐々木李子）':'佐々木李子'):(c==='ave-mujica'||[905,906].includes(id))?'三角初華 / ドロリス（佐々木李子）':c==='character'?names[id]:null
 if(byline) song.byline=byline
 song.releases=[]
 for(const {ids,trackNumbers,...disc} of discography){
  const track=ids.indexOf(id)+1
  if(!track)continue
  const entry={...disc,track:trackNumbers?.[track-1]??track,bonus:id===178&&disc.kind==='album'}
  song.releases.push(entry)
  song[disc.kind]??=entry
 }
}
export const singles=[
 ['Still Water',2026,[183,188,187]],
 ['Majestic Catastrophe',2025,[154,155,156]],
 ['Palette Days',2025,[142,143,144]],
 ['Windshifter',2024,[118,120,119]],
 ['明日への風',2018,[21,22,23]],
 ['Recollections',2017,[19,20,18]],
 ['カサブタ/想いのかけら/ドリームクライマー',2016,[13,14,16]],
 ['Come & Get It !!',2014,[4,5,6,7],'Rico'],
 ['Quick City',2015,[9,10,11],'Rico'],
 ['恋花恋慕',2018,[26,27],'Re-connect'],
 ['紡ロジック Music Selection',2019,[40,41,42,43]],
 ['カーテンコールを揺らして【アニメ盤】',2019,[45,48,47]],
 ['Play the world',2020,[52,53,54]],
 ['スタート！【アニメ盤】',2020,[61,62,63]],
 ['素晴らしき世界 でも どこにもない場所',2024,[116,111],'Ave Mujica'],
 ['KiLLKiSS',2025,[140,141],'Ave Mujica'],
 ['‘S/’ The Way / Sophie',2025,[160,161],'Ave Mujica']
]

export const discography=Object.entries({album:albums,single:singles}).flatMap(([kind,list])=>
 list.map(([title,year,ids,artist='佐々木李子',trackNumbers])=>({key:kind+':'+title,kind,title,year,ids,artist,...(trackNumbers?{trackNumbers}:{})})))
