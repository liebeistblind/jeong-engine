import test from 'node:test';import assert from 'node:assert/strict';
import {prepareDateSampledVoidContacts as fixed} from './date-sampled-haegong.mjs';
import {reviewCandidateDates} from './date-review.mjs';
import {natalClockCoverageFor,daeunSampledOccupiedPaths} from './index.mjs';
const natal=['year','month','day','hour'],levels=['daeun','seun','wolun','ilun'],pos=[...natal,...levels];
const signs='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '),stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),signature=c=>natal.map(p=>c[p].pillar).join('|');
const sorted=a=>[...a].sort().join(' '),harmony=new Set('Ja Chuk|In Hae|Myo Sul|Jin Yu|Sa Sin|O Mi|Sin Ja Jin|Hae Myo Mi|In O Sul|Sa Yu Chuk|In Myo Jin|Sa O Mi|Sin Yu Sul|Hae Ja Chuk'.split('|').map(s=>sorted(s.split(' '))));
const birth={birthDate:'1905-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'};
const opts={start:'2025-07-06',end:'2025-07-06',time:'12:00',windowEnd:'13:00',zone:'Asia/Seoul'};
const q={anchor:'day',target:'daeun',scope:'timing',family:'harmony'};
test('a real booking beyond modeled Daeun coverage retains possible branch contacts instead of falsely excluding them',()=>{
 const view=reviewCandidateDates(birth,opts),w=view.rows[0].rootExposureWindow,paths=daeunSampledOccupiedPaths(birth,w.startUtc,w.endExclusiveUtc,birth.daeunDirection),charts=new Map(natalClockCoverageFor(birth).charts.map(c=>[signature(c),c]));
 assert.ok(paths.rows.every(r=>r.spans.every(s=>s.status==='after-coverage')));const b=fixed(birth,opts).query(0,[q]);assert.equal(b.status,'compared');
 let checked=0,withheld=0,excluded=0;
 for(const [i,r] of b.rows.entries()){
  const chart=charts.get(r.signature),day=chart.day,shift=(signs.indexOf(day.branch)+12-stems.indexOf(day.stem))%12,voids=[signs[(shift+10)%12],signs[(shift+11)%12]];
  assert.equal(r.signature,paths.rows[i].signature);assert.equal(r.occurrences,paths.rows[i].occurrences);
  for(const s of r.slices){const original=w.slices.find(x=>Date.parse(x.startUtc)<=Date.parse(s.startUtc)&&Date.parse(x.endExclusiveUtc)>=Date.parse(s.endExclusiveUtc)),values=Object.fromEntries(natal.map(p=>[p,chart[p].branch]));
   for(const [j,k] of levels.entries())if(k!=='daeun'){const period=view.balanceEvidence.periods[original.originalPeriodRefs[j]];values[k]=period.pillar?.split(' ')[1];}
   assert.ok(pos.filter(p=>p!=='daeun').every(k=>signs.includes(values[k])));
   let possible=false;for(const br of voids){values.daeun=br;const others=pos.filter(k=>k!=='daeun');for(const [a,p] of others.entries()){if(harmony.has(sorted([br,values[p]])))possible=true;for(let j=a+1;j<others.length;j++)if(harmony.has(sorted([br,values[p],values[others[j]]])))possible=true;}}
   const expected=possible?'withheld':'excluded';assert.equal(s.sampledDaeun.status,'after-coverage');assert.equal(s.individual[0],expected);assert.equal(s.joint,expected);assert.equal(s.evidence[0].witnesses.length,0);checked++;if(expected==='withheld')withheld++;else excluded++;
  }
 }
 assert.ok(withheld>0);assert.equal(b.joint.observedLowerMs.max,0);assert.equal(b.joint.possibleUpperMs.max,3600000);assert.equal(b.countsAreProbabilities,false);console.log(JSON.stringify({checked,withheld,excluded,samples:b.sampledOccurrences}));
});
test('actual inactive first Daeun is distinct from an unresolved later period',()=>{
 const before={...birth,birthDate:'2024-07-05'},o={...opts,start:'2024-07-06',end:'2024-07-06'},result=fixed(before,o).query(0,[q]);assert.equal(result.status,'compared');assert.deepEqual(result.joint.possibleUpperMs,{min:0,max:0});assert.ok(result.rows.every(r=>r.slices.every(s=>s.sampledDaeun.status==='before-first'&&s.joint==='excluded')));
 const natalQ={anchor:'day',target:'hour',scope:'natal',family:'harmony'},natal=fixed(birth,opts).query(0,[natalQ]);assert.equal(natal.status,'compared');assert.ok(natal.rows.every(r=>r.slices.every(s=>s.joint!=='withheld')));
});
