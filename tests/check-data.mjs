// Standalone data integrity check. No dependencies, no Next.js runtime.
// Run: node tests/check-data.mjs
import fs from 'node:fs';
import path from 'node:path';

const RAW = path.join(process.cwd(), 'data');
let pass = 0;
let fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS', name, extra); }
  else { fail++; console.log('FAIL', name, extra); }
};

const need = [
  'artist.json',
  'recordings.json',
  'songs.json',
];
for (const f of need) {
  ok(`file ${f}`, fs.existsSync(path.join(RAW, f)));
}

ok('events file',fs.existsSync(path.join(RAW,'events.json')));
{
  const idx=JSON.parse(fs.readFileSync(path.join(RAW,'events.json')));
  const events = idx.events || [];
  ok('appearances >= 500', events.length >= 500, `count=${events.length}`);
  const dated = events.filter((e) => e.event_date).map((e) => e.event_date).sort();
  ok('earliest <= 2017', (dated[0] || '9999') <= '2017-01-01', `earliest=${dated[0]}`);
  const sample = events[Math.floor(events.length / 2)]?.title || '';
  // Mojibake guard: Shift_JIS-as-UTF8 artifacts look like '繝' / '縺'
  ok('titles not mojibake', !/[\u7E1D\u7E3A]/.test(sample), sample.slice(0, 18));
}

const cls = JSON.parse(fs.readFileSync(path.join(RAW, 'songs.json'), 'utf8'));
const items = (cls.items || []).filter((i) => i.category !== 'duplicate');
ok('works == 200', items.length === 200, `count=${items.length}`);
const by = (c) => items.filter((i) => i.category === c).length;
ok('ave-mujica == 33', by('ave-mujica') === 33, `count=${by('ave-mujica')}`);
ok('solo == 86', by('solo') === 86, `count=${by('solo')}`);
ok('character == 33', by('character') === 33, `count=${by('character')}`);
ok('unknown == 48', by('unknown') === 48, `count=${by('unknown')}`);

console.log(`\nRESULT ${pass} passed, ${fail} failed`);
process.exitCode = fail ? 1 : 0;
