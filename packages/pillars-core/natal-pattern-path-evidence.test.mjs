import test from 'node:test';import assert from 'node:assert/strict';
import {patternPathsFromPillars as raw,preparePatternPaths as prepare} from './natal-pattern-path-evidence.mjs';
import {dayPillarReferenceFor,natalRecordedMinuteDomainFor,natalClockCoverageFor} from './index.mjs';
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '),slots=['carryover','intermediate','principal'],pos=['year','month','day','hour'];
const hidden=[[8,null,9],[9,7,5],[4,2,0],[0,null,1],[1,9,4],[4,6,2],[2,5,3],[3,1,5],[4,8,6],[6,null,7],[7,3,4],[4,0,8]];
const p=(s,b)=>dayPillarReferenceFor(stems[s],branches[b]),elem=s=>Math.floor(s/2);
const sig=c=>pos.map(k=>c[k].pillar).join('|');
const kinds=['same-phase','incoming-generation','incoming-control','control-of-controller','generation-bridge'];
function oracle(chart){
 const pieces=[];for(const posn of pos){
  const c=chart[posn],s=stems.indexOf(c.stem),b=branches.indexOf(c.branch);
  if(posn!=='day')pieces.push([posn+'/stem/visible',s,true]);
  hidden[b].forEach((t,i)=>{if(t!==null)pieces.push([posn+'/branch/'+slots[i],t,false]);});
 }
 const month=branches.indexOf(chart.month.branch),d=stems.indexOf(chart.day.stem),outs=[];
 hidden[month].forEach((s,slot)=>{
  if(s===null||elem(s)===elem(d)||slot===0&&s===4&&(month===2||month===8)||!pieces.some(x=>x[2]&&x[1]===s))return;
  const id='month/branch/'+slots[slot],m=elem(s),all={};
  for(const k of kinds)all[k]=new Set();
  const add=(k,arr)=>all[k].add(arr.map(x=>x[0]).concat(id).join('|'));
  const others=pieces.filter(x=>x[0]!==id);
  for(const a of others){
   const phase=elem(a[1]);
   if(phase===m)add('same-phase',[a]);
   if(phase===(m+4)%5)add('incoming-generation',[a]);
   if(phase!==(m+3)%5)continue;
   add('incoming-control',[a]);
   for(const b of others)if(a[0]!==b[0]){
    if(elem(b[1])===(phase+3)%5)add('control-of-controller',[b,a]);
    if(elem(b[1])===(m+4)%5)add('generation-bridge',[a,b]);
   }
  }
  outs.push({id,all,outer:new Set(pieces.filter(x=>x[2]).map(x=>x[0]))});
 });
 return outs;
}
function compare(c){
 const r=raw(c),o=oracle(c);assert.equal(r.status,'checked-pattern-structural-paths');assert.equal(r.signature,sig(c));assert.equal(r.candidates.length,o.length);assert.equal(r.patternOutcome,'not-established');
 assert.equal(new Set(r.witnesses.map(w=>w.id)).size,r.witnesses.length);assert.ok(!r.witnesses.some(w=>w.id==='day/stem/visible'));
 let pathCount=0,outerCount=0;
 for(const row of o){
  const a=r.candidates.find(x=>x.targetId===row.id);assert.ok(a);
  for(const k of kinds){
   const actual=a.paths.filter(x=>x.kind===k),expected=row.all[k];
   assert.equal(actual.length,expected.size);assert.deepEqual(new Set(actual.map(x=>x.witnessIds.join('|'))),expected);
   for(const x of actual){assert.equal(new Set(x.witnessIds).size,x.witnessIds.length);assert.equal(x.allOuter,x.witnessIds.slice(0,-1).every(id=>row.outer.has(id)));outerCount+=x.allOuter;}
   assert.equal(a.coverage[k].all,expected.size);
   assert.equal(a.coverage[k].outer,actual.filter(p=>p.allOuter).length);
   pathCount+=expected.size;
  }
 }
 return {r,pathCount,outerCount};
}
test('finite independent physical graph oracle with exact occurrence paths and visible/hidden separation',()=>{
 let charts=0,paths=0,outer=0,candidates=0,both=0;
 for(let d=0;d<10;d++)for(let m=0;m<12;m++)for(let y=0;y<10;y++)for(let h=0;h<10;h++){
  const c={day:p(d,d%2),month:p((m+y*2)%10,m),year:p(y,(m*2+y%2)%12),hour:p(h,(m*4+h%2)%12)},v=compare(c);
  charts++;paths+=v.pathCount;outer+=v.outerCount;candidates+=v.r.candidates.length;
  both+=v.r.candidates.filter(x=>x.coverage['control-of-controller'].all&&x.coverage['generation-bridge'].all).length;
 }
 assert.equal(charts,12000);assert.ok(paths>10000&&outer>0&&outer<paths&&both>0);
 console.log({charts,paths,outer,candidates,bothReliefStructures:both});
});
test('physical birth candidates, individual vs common path support and fixed model axes',()=>{
 let charts=0,queries=0,excluded=0,supported=0,split=0;
 const base={zone:'Asia/Seoul',dayRule:'midnight'},births=[];
 for(let m=1;m<=12;m++)for(const h of ['','00:10','12:10'])births.push({...base,birthDate:'1994-'+String(m).padStart(2,'0')+'-18',birthTime:h});
 births.push({...base,birthDate:'1994-04-05',birthTime:'09:31'});
 for(const b of births){
  const model=prepare(b);assert.equal(model.status,'prepared-pattern-structural-paths',model.reason);
  const v=model.overview(),cs=b.birthTime?natalRecordedMinuteDomainFor(b).rows.map(x=>x.pillars):natalClockCoverageFor(b).charts,unique=new Map(cs.map(c=>[sig(c),c]));
  assert.equal(unique.size,v.rows.length);charts+=unique.size;if(b.birthTime&&unique.size>1)split++;
  for(const c of unique.values())compare(c);
  for(const category of ['direct-wealth','eating-god','direct-resource','seven-killings'])for(const profile of v.profiles)for(const visibility of ['all','outer']){
   const pathRequirements=[{kind:'incoming-control',visibility},{kind:'generation-bridge',visibility}],q=model.query({category,profile,pathRequirements});
   assert.equal(q.rows.length,unique.size);assert.equal(q.selectedBirthSecond,null);
   for(const r of q.rows){
    const vrow=v.rows.find(x=>x.signature===r.signature),c=vrow.candidates.find(x=>x.category===category),o=oracle(unique.get(r.signature)).find(x=>x.id===c?.targetId);
    const expected=pathRequirements.map(x=>o&&[...o.all[x.kind]].some(path=>visibility==='all'||path.split('|').slice(0,-1).every(id=>o.outer.has(id)))?'confirmed':'checked-absent');
    assert.deepEqual(r.paths.map(x=>x.state),expected);assert.equal(r.status,expected.every(x=>x==='confirmed')?'supported':'excluded');supported+=r.status==='supported';excluded+=r.status==='excluded';
   }
   const a=model.query({category,profile,pathRequirements,axisRequirements:['thermal','structure']});
   for(const r of a.rows){const cell=v.rows.find(x=>x.signature===r.signature).cells.find(c=>c.profile===profile).candidates.find(c=>c.category===category);assert.deepEqual(r.axisStates,['thermal','structure'].map(k=>cell?.axisStates[k]??'checked-absent'));assert.equal(r.status,r.paths.some(p=>p.state==='checked-absent')||r.axisStates.some(s=>['opposes','neutral','checked-absent'].includes(s))?'excluded':r.axisStates.every(s=>s==='supports')?'supported':'unresolved');}
   queries+=2;
  }
 }
 assert.ok(split&&supported&&excluded);console.log({birthInputs:births.length,charts,queries,supported,excluded,split});
});
test('recorded-minute split proves individually possible categories cannot be combined on an impossible chart',()=>{
 const m=prepare({zone:'Asia/Seoul',dayRule:'midnight',birthDate:'1994-04-05',birthTime:'09:31'});
 const a={category:'direct-wealth',pathRequirements:[{kind:'same-phase',visibility:'outer'}]},b={category:'eating-god',pathRequirements:[{kind:'same-phase',visibility:'outer'}]},c={...b,category:'direct-resource'};
 for(const profile of m.overview().profiles){
  const q=m.queryJoint({profile,requirements:[a,b]});assert.equal(q.status,'checked-joint-same-chart-pattern-path-query');
  assert.deepEqual(q.individual.map(x=>x.counts),[{supported:1,excluded:1,unresolved:0},{supported:1,excluded:1,unresolved:0}]);
  assert.deepEqual(q.counts,{supported:0,excluded:2,unresolved:0});assert.equal(q.selectedBirthSecond,null);
  assert.deepEqual(q.rows.map(r=>[r.intervals[0].elapsedMs,r.parts.map(p=>p.status)]),[[51806,['supported','excluded']],[8194,['excluded','supported']]]);
  const positive=m.queryJoint({profile,requirements:[b,c]});assert.equal(positive.counts.supported,1);assert.equal(positive.rows.find(r=>r.status==='supported').intervals[0].elapsedMs,8194);
  assert.equal(m.queryJoint({profile,requirements:[b,b]}).status,'withheld');
 }
 console.log({splitRecordedMinute:[51806,8194],individualBothPossible:true,jointImpossible:true,positiveShared8194:true});
});
