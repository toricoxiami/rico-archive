import assert from 'node:assert/strict'
import {events} from '../lib/archive.mjs'
import {calendarIndex,monthDays,shiftMonth,validMonth} from '../lib/calendar.mjs'
const {days,years,months}=calendarIndex(events,'2026-12-30')
assert.equal(days.size,446)
assert.equal([...days.values()].filter(a=>a.length>1).length,137)
const fc=days.get('2027-02-14').map(row=>row.event)
assert.deepEqual(fc.map(e=>e.source_id),['fc-20270214-1','fc-20270214-2'])
assert.deepEqual(fc.map(e=>e.title.slice(-4)),['午前の部','午後の部'])
assert.ok(fc.every(e=>!e.venue&&!e.tracks?.length&&e.source_url.endsWith('/2136401568983318584')))
assert.equal(Math.max(...[...days.values()].map(a=>a.length)),3)
assert.equal([...months.values()].reduce((a,m)=>a+m.shows,0),events.length)
assert.equal([...months.values()].reduce((a,m)=>a+m.covered,0),164)
const y=years.get('2026')
assert.deepEqual([y.shows,y.days,y.covered,y.partial],[80,70,61,17])
assert.equal(monthDays('2024-02').dates.length,29)
assert.equal(monthDays('2023-02').dates.length,28)
assert.equal(monthDays('2026-12').offset,2)
assert.equal(shiftMonth('2026-12',1),'2027-01')
assert.equal(shiftMonth('2026-01',-1),'2025-12')
assert.equal(validMonth('2025-13'),'')
const sample=calendarIndex([{event_date:'2025-03-01',source_id:'1'},{event_date:'2025-03-02',source_id:'2'}],'2025-03-01',new Set(['1','2']))
assert.equal(sample.years.get('2025').visits,1)
assert.equal(sample.years.get('2025').future,1)
console.log('Calendar dates, coverage, sessions and attendance OK')

// Recover only explicit venue names; leave ambiguous street performances untouched.
assert.equal(events.filter(e=>!e.venue).length,12)
assert.ok(events.filter(e=>e.title.includes('AKIHABARAゲーマーズ本店')).every(e=>e.venue))
assert.ok(!events.find(e=>e.source_id==='250735').venue)
assert.equal(new Set(events.map(e=>e.source_id)).size,events.length)

import {venueOptions,venueName,displayText} from '../lib/venues.mjs'
const places=new Map(venueOptions([...events,...events]))
assert.equal(places.get('三越劇場'),8)
assert.equal(displayText('A&amp;B &quot;C&quot;'),'A&B "C"')
for(const venue of [null,'!_東京都内某所','Valencia','池袋駅西口周辺','YouTube LIVE'])assert.equal(venueName({venue}),'')
assert.equal([...places.values()].reduce((a,b)=>a+b,0),events.filter(venueName).length)

import {validDate} from '../lib/calendar.mjs'
assert.ok(events.every(e=>validDate(e.event_date)))
const bad=[null,undefined,'2026-04-31','2026-02-29','2024-13-01','0000-00-00','2026-1-2']
const leap={event_date:'2024-02-29',source_id:'9'}
const indexed=calendarIndex([...bad.map(event_date=>({event_date})),leap,leap,{...leap,source_id:'10'}],'2024-02-28')
assert.equal(indexed.undated.length,bad.length)
assert.equal(indexed.days.size,1)
assert.equal(indexed.months.get('2024-02').future,2)
assert.equal(indexed.years.get('2024').shows,2)
