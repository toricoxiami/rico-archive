import assert from 'node:assert/strict'
import fs from 'node:fs'
import {events,songs} from '../lib/archive.mjs'
import {reviewBatch,planMerge} from '../lib/maintenance.mjs'
const old=JSON.parse(fs.readFileSync('data/sets.json','utf8'))
const run=text=>reviewBatch(text,events,songs)
const url='https://example.org/set'
const sample='2025/2/27 | '+url+' | full\nM1 MJC\n2. 豪华绚烂祭（短版）\nENCORE\n詩をまくもの\n想いのかけら（清唱）'
const append='429406 | '+url+' | partial\nWindshifter\nPalette Days\nMJC\n#143'
const [a,b]=run(sample+'\n\n'+append)
assert.deepEqual(a.issues,[])
assert.deepEqual(b.issues,[])
assert.deepEqual(a.row.tracks,[[1,154],[2,155],[3,156],[4,14]])
assert.deepEqual(a.row.short,[2]);assert.equal(a.row.encore,3)
assert.equal(a.row.versions[4],'A cappella')
assert.deepEqual(run('2024-07-27 | '+url+'\nMJC')[0].issues,['ambiguous'])
assert(run(sample+'\n\n'+sample).every(r=>r.issues.includes('batch')))
assert(run(sample.replace('MJC','??'))[0].issues.includes('track'))
assert(run(sample.replace('2.','M1 '))[0].issues.includes('order'))
assert(run(sample.replace(url,'javascript:foo'))[0].issues.includes('source'))
assert(run(sample.replace('2025/2/27','405473'))[0].issues.includes('silent'))
assert(run(append.replace('Palette Days','MJC'))[0].issues.includes('conflict'))
assert(run(append.split('\n#')[0])[0].issues.includes('duplicate'))
const merged=planMerge(old,[a.row,b.row],events,songs)
assert.equal(merged.out.length,old.length+1)
assert.equal(merged.changes[1].after.source,merged.changes[1].before.source)
assert.equal(merged.changes[1].after.more.at(-1)[0],url)
assert.throws(()=>planMerge(old,[{...b.row,tracks:[[1,154]]}],events,songs))
assert.throws(()=>planMerge(old,[{...a.row,event:'434751'}],events,songs))
assert.throws(()=>planMerge(old,[{...a.row,author:'private'}],events,songs))
console.log('Batch, aliases, partial updates, duplicates and protected sources OK')
