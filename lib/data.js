import {publicEntry} from './public-source.mjs'
import {enrich} from './releases.mjs'
// Data layer for the Next.js build. Reads the same JSON snapshots as the Node version,
// but at build/request time on the server — no database, no file locks.
import fs from 'node:fs';
import path from 'node:path';

const RAW = path.join(process.cwd(), 'data');
const read = (f) => JSON.parse(fs.readFileSync(path.join(RAW, f), 'utf8'));

const ids = JSON.parse(fs.readFileSync(path.join(process.cwd(),'data/ids.json'),'utf8'));
const review=JSON.parse(fs.readFileSync(path.join(process.cwd(),'data/review.json'),'utf8'));
const mb = read('artist.json');

export const artist = {
  slug: 'rico-sasaki',
  name_ja: '佐々木李子',
  name_zh: '佐佐木李子',
  name_en: 'Rico Sasaki',
  birth_date: '1997-11-10',
  birthplace: '秋田县秋田市',
  wikidata_qid: 'Q11382280',
  musicbrainz_mbid: mb.id || 'dcbe8eb6-8ceb-4215-a844-f16c39dd78f2',
  summary: '日本歌手、声优，出演三角初華、虹ノ咲だいあ、ぽぽろん、山田彩子、流石知冴等角色。',
  verified_at: '2026-12-01',
  aliases: (mb.aliases || []).map(a=>a.name).filter((n,i,a)=>!['佐々木李子','Rico Sasaki','佐佐木李子'].includes(n)&&a.indexOf(n)===i),
};

export const CATEGORY_LABELS = {
  'ave-mujica': 'Ave Mujica',
  solo: '个人名义',
  special: '特殊',
  character: '角色 / 企划',
  unknown: '待确认',
};

const CATEGORY_ORDER = ['ave-mujica', 'solo', 'special', 'character', 'unknown'];

function normTitle(s) {
  return String(s).normalize("NFC")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u301C\uFF5E]/g, '〜')
    .replace(/\s+/g, '')
    .toLowerCase();
}

export const works = (() => {
  const meta = new Map();
  for (const r of read('recordings.json').recordings || []) {
    const k = normTitle(r.title || '');
    if (k && !meta.has(k)) {
      meta.set(k, {
        release_date: /^\d{4}/.test(r['first-release-date'] || '') ? r['first-release-date'].slice(0, 10) : null,
        mbid: r.id,
      });
    }
  }
  const curated = read('songs.json');
  
  return curated.items
    .filter((it) => it.category !== 'duplicate')
    .map((it) => {
      const r=review[ids.songs[it.title.trim()]]||{};
      const id=ids.songs[it.title.trim()]
      const m = id===202 ? {} : meta.get(normTitle(it.title)) || {};
      return {
        id, ...(id===151?{alias:'天球のMusica',reference:'https://bang-dream.com/discographies/4080/'}:{}),
        ...(id===202?{reference:'https://avex.jp/prichan/discography/detail.php?id=1017052'}:{}),
        title: it.title.trim(),
        category: it.category, ...r,
        categoryLabel: CATEGORY_LABELS[r.category||it.category] || it.category,
        release_date: m.release_date || null,
        mbid: m.mbid || null,
      };
    });
})();

if(!works.some(w=>w.id===201))works.push({id:201,title:'ココロデリシャス',category:'character',categoryLabel:CATEGORY_LABELS.character,release_date:'2022-08-24',mbid:null})
works.push({id:924,title:'いま、伝えたいよ',category:'special',categoryLabel:'特殊',byline:'青山なぎさ × 佐々木李子',release_date:null,mbid:null})
CATEGORY_LABELS.cover='翻唱'
CATEGORY_ORDER.push('cover')
for(const [i,title] of ['七百年后','下一個天亮','only my railgun','残響散歌','Determination Symphony','PASSIONATE ANTHEM','Have Yourself a Merry Little Christmas',"God knows...","愛♡スクリ～ム！","創聖のアクエリオン","空想メソロギヰ","バリバリ最強No.1","No buts!","Crow Song","LOVE SURVIVE","Meteor -ミーティア-","Don't say \"lazy\"","ONENESS","JINGO JUNGLE","蜗牛","月牙湾","メリクリ","あなたを忘れない"].entries())works.push({id:901+i,title,category:'cover',categoryLabel:'翻唱',release_date:null,mbid:null})
// Covers documented in the submitted live reports. Not release credits.
for(const [id,title] of [[925,'恋愛サーキュレーション'],[926,'ギラギラ'],[927,'One more time, One more chance'],[928,'ライオン'],[929,'Here'],[930,'春の歌'],[931,'あなたに'],[933,'コネクト']])
 works.push({id,title,category:'cover',categoryLabel:'翻唱',release_date:null,mbid:null})
// Only the reviewed titles that explicitly name the store. No room/floor inferred.
const akibaTitles=new Set('405469 381994 378634 373892 226337 170499 169733 145822 145818 120684 111141'.split(' '))
export const appearances = (() => {
  const idx = read('events.json');
  return (idx.events || []).map((e, i) => ({
    id: ids.events[e.source_id],
    source_id: e.source_id,
    // Display titles only. Preserve the imported event names in the snapshot.
    title: e.source_id==='333643'?'Ave Mujica 0th LIVE「Primo die in scaena」':e.source_id==='429493'?'找不到次元演唱会':e.title,
    event_date: e.event_date,
    venue: e.venue||(akibaTitles.has(e.source_id)&&e.title.includes('AKIHABARAゲーマーズ本店')?'AKIHABARAゲーマーズ本店':e.venue),
    kind: /LIVE|ライブ/i.test(e.title) ? 'live' : 'other',
    source_url: 'https://www.eventernote.com/events/'+e.source_id,
  }));
})();

export function getWorks(category) {
  const list = category ? works.filter((w) => w.category === category) : works;
  return list.slice().sort((a, b) => {
    if (!a.release_date && !b.release_date) return a.title.localeCompare(b.title);
    if (!a.release_date) return 1;
    if (!b.release_date) return -1;
    return b.release_date.localeCompare(a.release_date);
  });
}

export function getWorksByCategory() {
  return CATEGORY_ORDER
    .filter((k) => works.some((w) => w.category === k))
    .map((k) => ({
      key: k,
      label: CATEGORY_LABELS[k],
      items: works.filter((w) => w.category === k),
    }));
}

export function getAppearances(limit = 1000) {
  return appearances
    .slice()
    .sort((a, b) => (b.event_date || '').localeCompare(a.event_date || ''))
    .slice(0, limit);
}

export function getAppearancesByYear() {
  const byYear = new Map();
  for (const a of getAppearances(5000)) {
    const y = (a.event_date || '').slice(0, 4) || '未知';
    if (!byYear.has(y)) byYear.set(y, []);
    byYear.get(y).push(a);
  }
  return [...byYear.keys()].sort().reverse().map((y) => ({ year: y, items: byYear.get(y) }));
}

for(const day of [1,2])appearances.push({id:9000+day,source_id:'valencia-'+day,title:'Japan Weekend Valencia · Day '+day,event_date:'2025-11-'+(21+day),venue:'Valencia',kind:'live',source_url:'https://sasakirico.lantis.jp/news/news-event/604/',manual:true})
// --- setlist / stats support -------------------------------------------------
// Setlist data is optional: until it is curated, stats still report attendance
// but never invent "heard" songs.
import {compile} from './sets.mjs'
// Official FC announcement. Venue and start times are pending.
for(const [part,label] of [[1,'午前の部'],[2,'午後の部']]){
 appearances.push({
  id:9002+part,source_id:'fc-20270214-'+part,event_date:'2027-02-14',
  title:'佐々木李子 公式FC「MottoRico!」バレンタインイベント · '+label,
  venue:null,kind:'live',manual:true,source_url:'https://x.com/sasakiricoSTAFF/status/2136401568983318584'
 })
}
const paper=JSON.parse(fs.readFileSync(path.join(process.cwd(),'data/paper.json'),'utf8'))
for(const {event,listing} of paper)if(listing){
 if(event!=='paper-'+listing.event_date.replaceAll('-','')||appearances.some(e=>e.id===listing.id||e.source_id===event))throw Error('Invalid paper listing')
 appearances.push({...listing,source_id:event,kind:'live',manual:true,source_url:null})
}
const memoSource='https://www.uta-net.com/movie/358348/'
works.push({id:932,title:'未来（メモステ ver.）',category:'cover',categoryLabel:'翻唱',byline:'香川フウカ · Cover: 佐々木李子',credit:'CV: 竹内ゆうか / Song: 礼衣 / Cover: 佐々木李子',reference:"https://www.youtube.com/live/eFrZSkd7xRU",release_date:null,mbid:null})
const precureSource='https://www.marv.jp/titles/av/10329/'
works.push({id:203,title:'Welcome to Delicious Party ～Remix for Rico Sasaki～',category:'character',categoryLabel:CATEGORY_LABELS.character,byline:'佐々木李子',credit:'プリキュア',reference:precureSource,release_date:'2022-07-20',mbid:null})
works.forEach(enrich)
Object.assign(works.find(w=>w.id===124),{
 byline:'刃シキ（CV: 春川友紀 / Song: 佐々木李子）',
 versionTitle:'Invisible Shine（Piano ver.）',versionSource:memoSource
})
export const setlistEntries=compile(['sets','bandori'].flatMap(name=>JSON.parse(fs.readFileSync(path.join(process.cwd(),'data',name+'.json'),'utf8'))).concat(paper.map(({listing,...row})=>row)),appearances,works).map(publicEntry)
for(const e of setlistEntries){
 const event=appearances.find(x=>x.id===e.appearance_id)
 const song=works.find(x=>x.id===e.work_id)
 event.setInfo={...e.info,playlist:e.playlist,solo:e.solo,encore:e.encore}
 ;(event.tracks??=[]).push({excluded:e.excluded,cover:song?.category==="cover",order:e.order,id:e.work_id,title:song?.title??e.work_id,source:e.source})
 if(!song||e.excluded)continue; (song.shows??=[]).push({id:event.source_id,date:event.event_date,title:event.title,order:e.order,version:e.info.versions?.[e.order],short:e.info.short?.includes(e.order)})
}

const appearancesBySource = new Map(appearances.map((a) => [a.source_id, a]));
const worksById = new Map(works.map((w) => [w.id, w]));
const setlistByAppearance = new Map();
for (const e of setlistEntries) {
  if (!setlistByAppearance.has(e.appearance_id)) setlistByAppearance.set(e.appearance_id, []);
  setlistByAppearance.get(e.appearance_id).push(e);
}

// Match a visitor's Eventernote activities against the authoritative appearance index.
export function assembleStats(activities) {
  const matchedEvents = [];
  const heard = new Set();
  const seen = new Set();

  for (const raw of activities || []) {
    const id = raw.source_id || raw.eventId;
    if (!id || seen.has(id)) continue; // dedup, same as the reference architecture
    seen.add(id);

    const app = appearancesBySource.get(String(id));
    if (!app) continue; // not her appearance — dropped, never guessed

    const entries = setlistByAppearance.get(app.id) || [];
    matchedEvents.push({
      source_id: app.source_id,
      title: app.title,
      event_date: app.event_date,
      venue: app.venue,
      setlist_count: entries.length,
    });
    for (const e of entries) {
      if (!e.excluded && e.work_id && worksById.has(e.work_id)) heard.add(e.work_id);
    }
  }

  matchedEvents.sort((a, b) => (b.event_date || '').localeCompare(a.event_date || ''));

  return {
    totalUserEvents: (activities || []).length,
    matchedAppearanceCount: matchedEvents.length,
    withSetlistCount: matchedEvents.filter((e) => e.setlist_count > 0).length,
    totalWorks: works.length-1,
    heardWorks: heard.size,
    coverage: matchedEvents.some(x=>x.setlist_count) ? Math.round(heard.size/(works.length-1)*1000)/10 : null,
    matchedEvents,
    setlistAvailable: setlistEntries.length > 0,
  };
}