import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chart,solarTerms} from '../packages/pillars-core/index.mjs';

const here=fileURLToPath(new URL('.',import.meta.url));
const proof=spawnSync('lean',['--run','CalendarCycle.lean'],{cwd:here,encoding:'utf8',timeout:60000});
if(proof.error)throw proof.error;
assert.equal(proof.status,0,proof.stderr||proof.stdout);
const ref=new Map();
for(const line of proof.stdout.trim().split(/\r?\n/)){
 const [type,...cells]=line.split(',');
 const [stem,branch]=cells.slice(-2).map(Number);
 const key=[type,...cells.slice(0,-2)].join(':');
 assert.ok(!ref.has(key),key);
 assert.ok(stem>=0&&stem<10&&branch>=0&&branch<12&&stem%2===branch%2,key);
 ref.set(key,[stem,branch]);
}
assert.equal(ref.size,300);

const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const pair=p=>[stems.indexOf(p.stem),branches.indexOf(p.branch)];
const isoDay=at=>new Date(at).toISOString().slice(0,10);
const DAY=86400000, anchor=Date.UTC(2000,0,7);

for(let i=0;i<60;i++){
 const birthDate=isoDay(anchor+i*DAY);
 const p=chart({birthDate,birthTime:'12:00',zone:'UTC'}).pillars;
 assert.deepEqual(pair(p.day),ref.get('cycle:'+i),'Day '+birthDate);
 const year=1984+i;
 const ipchun=solarTerms(year).find(t=>t.cycleYear===year&&t.index===0);
 const after=isoDay(ipchun.at+2*DAY);
 const y=chart({birthDate:after,birthTime:'12:00',zone:'UTC'}).pillars.year;
 assert.deepEqual(pair(y),ref.get('cycle:'+i),'Year '+year);
}

for(let stem=0;stem<10;stem++){
 const year=1984+stem;
 const starts=[...solarTerms(year),...solarTerms(year+1)].filter(t=>t.cycleYear===year);
 assert.equal(starts.length,12);
 for(const s of starts){
  const birthDate=isoDay(s.at+2*DAY);
  const p=chart({birthDate,birthTime:'12:00',zone:'UTC'}).pillars;
  assert.equal(stems.indexOf(p.year.stem),stem);
  assert.deepEqual(pair(p.month),ref.get('month:'+stem+':'+s.index),'Month '+birthDate);
 }
 const birthDate=isoDay(anchor+stem*DAY);
 for(let b=0;b<12;b++){
  const h= b===0 ? 0 : b*2-1;
  const p=chart({birthDate,birthTime:String(h).padStart(2,'0')+':30',zone:'UTC'}).pillars;
  assert.equal(stems.indexOf(p.day.stem),stem);
  assert.deepEqual(pair(p.hour),ref.get('hour:'+stem+':'+b),'Hour '+b+' on '+birthDate);
 }
}
console.log('Lean and Pillars Core agree on 60 year pairs, 60 day pairs, 120 solar-month mappings and 120 double-hour mappings.');
console.log('518,400 is the product of legal structural choices, not a tested count of civil birth instants.');
