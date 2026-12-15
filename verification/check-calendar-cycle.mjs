import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chart,dayPillarReferenceAt,dayPillarReferenceFor,solarTerms} from '../packages/pillars-core/index.mjs';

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
assert.equal(ref.size,1500);

const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const pair=p=>[stems.indexOf(p.stem),branches.indexOf(p.branch)];
// The formal cycle enumerates pairs only once; use its output as an independent inverse lookup.
const cycleByPair=new Map();
for(let i=0;i<60;i++){
 const expected=ref.get('cycle:'+i);
 const row=dayPillarReferenceAt(i+1);
 assert.deepEqual(pair(row),expected,'Directory position '+(i+1));
 assert.equal(row.id,'day-pair-'+String(i+1).padStart(2,'0'));
 assert.ok(!cycleByPair.has(expected.join(':')),'Nonunique Lean cycle pair');
 cycleByPair.set(expected.join(':'),i+1);
}
for(const [s,stem] of stems.entries())for(const [b,branch] of branches.entries()){
 const expected=cycleByPair.get([s,b].join(':'))??null;
 const result=dayPillarReferenceFor(stem,branch);
 assert.equal(result?.ordinal??null,expected,stem+' '+branch);
}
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

const daeunAnchors = new Set();
for(let stem=0;stem<10;stem++){
 const year=1984+stem;
 const starts=[...solarTerms(year),...solarTerms(year+1)].filter(t=>t.cycleYear===year);
 assert.equal(starts.length,12);
 for(const s of starts){
  const birthDate=isoDay(s.at+2*DAY);
  const p=chart({birthDate,birthTime:'12:00',zone:'UTC'}).pillars;
  assert.equal(stems.indexOf(p.year.stem),stem);
  assert.deepEqual(pair(p.month),ref.get('month:'+stem+':'+s.index),'Month '+birthDate);
  const [monthStem,monthBranch]=pair(p.month);
  const monthIndex=Array.from({length:60},(_,i)=>i).find(i=>i%10===monthStem&&i%12===monthBranch);
  assert.notEqual(monthIndex,undefined);
  if(!daeunAnchors.has(monthIndex)){
   daeunAnchors.add(monthIndex);
   for(const daeunDirection of ['forward','reverse']){
    const d=chart({birthDate,birthTime:'12:00',zone:'UTC',daeunDirection}).daeun;
    assert.equal(d.periods.length,10);
    for(const [i,period] of d.periods.entries()){
     const key=['daeun',monthIndex,String(daeunDirection==='forward'),i].join(':');
     assert.deepEqual(pair(period.pillar),ref.get(key),key+' at '+birthDate);
    }
   }
  }
 }
 const birthDate=isoDay(anchor+stem*DAY);
 for(let b=0;b<12;b++){
  const h= b===0 ? 0 : b*2-1;
  const p=chart({birthDate,birthTime:String(h).padStart(2,'0')+':30',zone:'UTC'}).pillars;
  assert.equal(stems.indexOf(p.day.stem),stem);
  assert.deepEqual(pair(p.hour),ref.get('hour:'+stem+':'+b),'Hour '+b+' on '+birthDate);
 }
}
assert.equal(daeunAnchors.size,60);
console.log('Daeun agrees on ten periods in each direction for all sixty month anchors (1,200 comparisons).');
console.log('Lean and Pillars Core agree on 60 year pairs, 60 day pairs, 120 solar-month mappings and 120 double-hour mappings.');
console.log('Day Pillar reference agrees on sixty cycle positions, sixty legal reverse lookups and sixty excluded pairs.');
console.log('518,400 is the product of legal structural choices, not a tested count of civil birth instants.');
