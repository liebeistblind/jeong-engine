import test from 'node:test';import assert from 'node:assert/strict';
import {monthPatternEvidenceFromPillars as raw,prepareNatalPatternEvidence as prepare,REGULAR_PATTERN_CATEGORIES} from './natal-pattern-evidence.mjs';
import {dayPillarReferenceFor,natalRecordedMinuteDomainFor,natalClockCoverageFor} from './index.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '),slots=['carryover','intermediate','principal'],positions=['year','month','day','hour'],sides=['year','month','hour'];
const hidden=[[8,null,9],[9,7,5],[4,2,0],[0,null,1],[1,9,4],[4,6,2],[2,5,3],[3,1,5],[4,8,6],[6,null,7],[7,3,4],[4,0,8]];
const roles=[['peer','rival'],['eating-god','hurting-officer'],['indirect-wealth','direct-wealth'],['seven-killings','direct-officer'],['indirect-resource','direct-resource']];
const mod=(a,n)=>((a%n)+n)%n,cat=(d,s)=>roles[mod(Math.floor(s/2)-Math.floor(d/2),5)][d%2===s%2?0:1];
const p=(s,b)=>dayPillarReferenceFor(stems[s],branches[b]);
const all=REGULAR_PATTERN_CATEGORIES,base={zone:'Asia/Seoul',dayRule:'midnight'},sig=c=>positions.map(k=>c[k].pillar).join('|');
function independent(C){
 const d=stems.indexOf(C.day.stem),b=branches.indexOf(C.month.branch);
 return hidden[b].flatMap((s,i)=>{
  if(s===null)return [];
  const exact=sides.filter(k=>C[k].stem===stems[s]),opposite=sides.filter(k=>C[k].stem===stems[s^1]),role=cat(d,s);
  const roots={exact:[],oppositePolarity:[]};
  for(const pos of positions){const bi=branches.indexOf(C[pos].branch);hidden[bi].forEach((t,j)=>{if(t===null)return;const entry={position:pos,branch:C[pos].branch,slot:slots[j],stem:stems[t]};if(t===s)roots.exact.push(entry);else if(t===(s^1))roots.oppositePolarity.push(entry);});}
  const category=all.includes(role)?role:null,policy=!category?'outside-regular-eight':(b===2||b===8)&&i===0&&s===4?'carryover-excluded-by-proposal':exact.length?'exact-exposure-candidate':'no-exact-exposure';
  return [{stem:stems[s],slot:slots[i],tenGod:role,exactVisible:exact,oppositeVisible:opposite,daySelfMatch:d===s,roots,category,policy}];
 });
}
test('independent finite raw monthly exposure and roots cover all ten day stems, twelve branches and visible combinations',()=>{
 let charts=0,checks=0,excluded=0,multi=0,none=0,self=0,oppositeOnly=0;const categories=new Set();
 for(let d=0;d<10;d++)for(let b=0;b<12;b++)for(let y=0;y<10;y++)for(let h=0;h<10;h++){
  const C={day:p(d,d%2),month:p((b+y*2)%10,b),year:p(y,(b*2+y%2)%12),hour:p(h,(b*4+h%2)%12)};
  const r=raw(C),expected=independent(C);assert.equal(r.status,'checked-month-pattern-evidence');assert.equal(r.signature,sig(C));assert.equal(r.actualPattern,'not-established');assert.equal(r.traditionalSelectionVerified,false);assert.equal(r.calculated.evidenceTier,'calculated');assert.equal(r.proposal.evidenceTier,'proposed');
  assert.deepEqual(r.calculated.roster.map(x=>{const {element,polarity,...a}=x;return a;}),expected.map(({category,policy,...a})=>a));
  assert.deepEqual(r.proposal.policies,expected.map(x=>({stem:x.stem,slot:x.slot,category:x.category,state:x.policy})));
  const eligible=expected.filter(x=>x.policy==='exact-exposure-candidate');assert.deepEqual(r.proposal.eligible,eligible.map(x=>({category:x.category,stem:x.stem,slot:x.slot,exactVisible:x.exactVisible})));assert.equal(r.proposal.soleCandidate,eligible.length===1?eligible[0].category:null);
  for(const x of eligible)categories.add(x.category);excluded+=expected.filter(x=>x.policy==='carryover-excluded-by-proposal'&&x.exactVisible.length).length;self+=expected.filter(x=>x.daySelfMatch&&!x.exactVisible.length).length;oppositeOnly+=expected.filter(x=>!x.exactVisible.length&&x.oppositeVisible.length).length;multi+=eligible.length>1;none+=eligible.length===0;checks+=expected.length;charts++;
 }
 assert.equal(charts,12000);assert.equal(checks,33000);assert.equal(categories.size,8);assert.ok(excluded&&self&&oppositeOnly&&multi&&none);
 console.log({syntheticCharts:charts,rawRosterChecks:checks,policyExcludedVisibleCarryover:excluded,daySelfNotCounted:self,oppositeOnly,multi,none,categories:categories.size});
 const invalid={day:{stem:'Gap',branch:'Chuk'},month:p(0,0),year:p(0,0),hour:p(0,0)};assert.equal(raw(invalid).status,'withheld');
});
test('real known/unknown birth candidates never borrow monthly pattern exposure or direction across charts or profiles',()=>{
 let charts=0,queryCells=0,profileChanges=0,split=0;
 const births=[];for(let m=1;m<=12;m++)for(const h of ['00:10','08:10','16:10','23:10'])births.push({...base,birthDate:'1994-'+String(m).padStart(2,'0')+'-18',birthTime:h});
 for(const birthDate of ['1994-03-18','1994-04-05','1994-08-08','1988-07-01'])births.push({...base,birthDate,birthTime:''});
 births.push({...base,birthDate:'1994-04-05',birthTime:'09:31'});
 for(const b of births){
  const p=prepare(b);assert.equal(p.status,'prepared-natal-pattern-evidence',p.reason);const v=p.overview(),known=Boolean(b.birthTime),domain=known?natalRecordedMinuteDomainFor(b).rows.map(x=>x.pillars):natalClockCoverageFor(b).charts;
  const unique=new Map(domain.map(c=>[sig(c),c]));assert.deepEqual(new Set(v.rows.map(r=>r.signature)),new Set(unique.keys()));
  const m=prepareMultiAxisProfileSensitivity(b,{basis:known?'recorded-minute':'standard'}).overview();
  if(known){let ms=0;for(const r of v.rows)for(const i of r.intervals)ms+=i.elapsedMs;assert.equal(ms,60000);}else assert.ok(v.rows.every(r=>r.intervals===null));
  if(v.rows.length>1&&known)split++;
  for(const r of v.rows){const c=unique.get(r.signature),expected=independent(c),eligible=expected.filter(x=>x.policy==='exact-exposure-candidate');assert.deepEqual(r.proposal.eligible.map(x=>x.category),eligible.map(x=>x.category));
   for(const e of eligible){const states=r.cells.map(x=>x.candidates.find(a=>a.category===e.category).axisStates.structure);profileChanges+=new Set(states).size>1;}
  }
  for(const category of all)for(const profile of v.profiles){const req=['thermal','moisture','structure'],result=p.query({category,profile,requirements:req});assert.equal(result.rows.length,v.rows.length);
   for(const r of result.rows){const c=unique.get(r.signature),candidate=independent(c).find(x=>x.policy==='exact-exposure-candidate'&&x.category===category),cell=m.rows.find(x=>x.signature===r.signature).cells.find(x=>x.profile===profile);
   const expected=candidate?req.map(a=>cell.stems.find(x=>x.stem===candidate.stem).axes[a].state):req.map(()=> 'checked-absent');
   assert.deepEqual(r.states,expected);assert.equal(r.status,expected.some(s=>['checked-absent','opposes','neutral'].includes(s))?'excluded':expected.every(x=>x==='supports')?'supported':'unresolved');queryCells++;
   }assert.equal(Object.values(result.summary).reduce((n,x)=>n+x,0),v.rows.length);assert.equal(result.selectedBirthSecond,null);assert.equal(result.actualPattern,'not-established');
  }
  charts+=unique.size;
 }
 assert.ok(split&&profileChanges);console.log({realBirthInputs:births.length,distinctChartsAcrossInputs:charts,sameChartProfileQueryCells:queryCells,profileChanges,split});
 const b={...base,birthDate:'1994-04-05',birthTime:'09:31'},r=prepare(b).overview();assert.deepEqual(r.rows.map(x=>[x.intervals[0].elapsedMs,x.proposal.eligible.map(y=>y.category)]),[[51806,['direct-wealth']],[8194,['eating-god','direct-resource']]]);assert.equal(prepare(b).query({category:'peer',profile:'ordered-roots-base',requirements:['thermal']}).status,'withheld');
});
