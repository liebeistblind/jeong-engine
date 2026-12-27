import test from 'node:test';import assert from 'node:assert/strict';
import {timingHaegongFor,queryTimingHaegong} from './timing-haegong.mjs';
import {timingStemAllocationFor} from './timing-stem-calendar-adapter.mjs';
import {resolveTimingPhysicalDomain} from './timing-physical-domain.mjs';
import {chart,timingAt} from './index.mjs';import {currentDaeun} from './current-calendar-periods.mjs';
const natal=['year','month','day','hour'],periods=['daeun','seun','wolun','ilun'],positions=[...natal,...periods],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const sets={
 harmony:[['Ja','Chuk'],['In','Hae'],['Myo','Sul'],['Jin','Yu'],['Sa','Sin'],['O','Mi'],['Sin','Ja','Jin'],['Hae','Myo','Mi'],['In','O','Sul'],['Sa','Yu','Chuk'],['In','Myo','Jin'],['Sa','O','Mi'],['Sin','Yu','Sul'],['Hae','Ja','Chuk']],
 clash:[['Ja','O'],['Chuk','Mi'],['In','Sin'],['Myo','Yu'],['Jin','Sul'],['Sa','Hae']],
 punishment:[['Ja','Myo'],['Jin','Jin'],['O','O'],['Yu','Yu'],['Hae','Hae'],['In','Sa','Sin'],['Chuk','Sul','Mi']]};
const nobles={Gap:['Chuk','Mi'],Eul:['Ja','Sin'],Byeong:['Hae','Yu'],Jeong:['Hae','Yu'],Mu:['Chuk','Mi'],Gi:['Ja','Sin'],Gyeong:['Chuk','Mi'],Sin:['In','O'],Im:['Myo','Sa'],Gye:['Myo','Sa']};
const sorted=x=>x.slice().sort().join('/'),voidPair=p=>{const [s,b]=p.split(' '),start=(branches.indexOf(b)-stems.indexOf(s)+12)%12;return [branches[(start+10)%12],branches[(start+11)%12]];};
const match=(known,target,rules,scope)=>{const keys=positions.filter(k=>k in known),out=[];for(let m=1;m<2**keys.length;m++){const ks=keys.filter((_,i)=>m&(1<<i));if(!ks.includes(target)||ks.length<2||ks.length>3)continue;const timed=ks.some(k=>periods.includes(k));if(scope==='natal'&&timed||scope==='timing'&&!timed)continue;for(const set of rules)if(sorted(set)===sorted(ks.map(k=>known[k].split(' ')[1])))out.push(ks.join('/'));}return out.sort();};
const b={birthDate:'1994-03-02',birthTime:'10:10',zone:'Asia/Seoul'},observation={date:'2026-12-27',time:'10:00',zone:'Asia/Seoul'};
const fixtures=[
 b,{...b,birthDate:'1994-04-05',birthTime:'09:31'},{...b,birthDate:'1994-04-05',birthTime:''},{...b,birthDate:'1994-01-04',birthTime:''},{...b,birthDate:'1988-02-18',birthTime:'02:10'},
 {...b,birthDate:'1988-07-01',birthTime:''},{...b,birthDate:'2000-01-01',birthTime:'',dayRule:'late-rat'},{...b,birthDate:'1988-10-30',birthTime:'',zone:'America/St_Johns'},
 {...b,birthDate:'2018-11-04',birthTime:'',zone:'America/Sao_Paulo'},{...b,birthDate:'1994-03-18',birthTime:'',birthLongitude:127.5},{...b,birthDate:'2000-01-01',birthTime:'09:10',zone:'Asia/Tokyo'}
];
test('physical shared calendar basis exactly preserves existing stem adapter and actual annual/monthly/daily branches',()=>{
 let checked=0,withheld=0,known=0;
 for(const birth of fixtures)for(const obs of [observation,{...observation,date:'2024-02-04'}, {...observation,date:'1970-01-01'}]){
  const opt={direction:'forward'},newBasis=resolveTimingPhysicalDomain(birth,obs,opt),old=timingStemAllocationFor(birth,obs,opt);
  if(old.status==='withheld'){assert.equal(newBasis.status,'withheld');assert.equal(newBasis.reason,old.reason);withheld++;continue;}
  assert.equal(newBasis.status,'checked');assert.deepEqual(newBasis.charts.map(p=>natal.map(k=>p[k].pillar).join('|')),old.candidates.map(c=>c.signature));
  assert.deepEqual(Object.fromEntries(Object.entries(newBasis.observed).map(([k,p])=>[k,p.stem])),old.observed);assert.deepEqual(newBasis.unavailable,old.unavailable);assert.deepEqual(newBasis.inactive,old.inactive);
  const r=chart({...birth,daeunDirection:'forward'}),direct=timingAt({date:obs.date,time:obs.time,zone:obs.zone,dayRule:r.dayRule,allowPartialSolarRange:true});
  for(const k of ['seun','wolun','ilun'])assert.equal(newBasis.observed[k]?.pillar,direct[k]?.pillar?.pillar);
  if(birth.birthTime&&newBasis.observed.daeun){assert.equal(newBasis.observed.daeun.pillar,currentDaeun(r.daeun,r.birthClock,Date.parse(direct.observationUtc)).pillar.pillar);known++;}
  checked++;
 }
 assert.ok(withheld&&known);console.log({checked,withheld,actualDecadeBranchChecks:known});
});
test('actual whole-chart timing evidence retains exact pair/trio slots, independent anchor and missing period semantics',()=>{
 let charts=0,targets=0,witnesses=0,unavailableTargets=0,partial=0,anchorDisagreement=0,scopeChecks=0;
 for(const birth of fixtures)for(const date of ['2026-12-27','2024-02-04']){
  const v=timingHaegongFor(birth,{...observation,date},{direction:'forward'});if(v.status==='withheld')continue;
  for(const c of v.candidates){
   charts++;const known={...Object.fromEntries(c.signature.split('|').map((s,i)=>[natal[i],s])),...v.observed};
   if(c.views[0].rows.some((r,i)=>r.state!==c.views[1].rows[i].state))anchorDisagreement++;
   for(const view of c.views){assert.deepEqual(view.voidPair,voidPair(known[view.anchor]));for(const row of view.rows){
    targets++;if(v.inactive.includes(row.target)){assert.equal(row.state,'inactive');continue;}
    if(!known[row.target]){assert.equal(row.state,'withheld');unavailableTargets++;continue;}
    if(!view.voidPair.includes(known[row.target].split(' ')[1])){assert.equal(row.state,'checked-non-match');continue;}
    assert.equal(row.state,'matched');assert.equal(row.actualVoidRemoval,'unresolved');partial+=row.partial.length;
    for(const scope of ['natal','timing','combined'])for(const [family,rules] of Object.entries(sets)){
     const exp=match(known,row.target,rules,scope),actual=row.evidence[family][scope];
     assert.deepEqual(actual.witnesses.map(x=>x.positions.join('/')).sort(),exp);
     assert.equal(actual.state,exp.length?'observed':scope!=='natal'&&v.unavailable.length?'withheld':'checked-absent');witnesses+=exp.length;scopeChecks++;
    }
    const hit=nobles[known.day.split(' ')[0]].includes(row.branch);assert.equal(row.evidence.noble.combined.state,hit?'observed':'checked-absent');
   }}
  }
 }
 assert.ok(charts>100&&targets>1500&&unavailableTargets>0&&scopeChecks>1000&&partial>0&&anchorDisagreement>0);
 console.log({charts,targets,witnesses,unavailableTargets,partial,anchorDisagreement,scopeChecks});
});
test('selected decade cannot change actual evidence; separate natal versus unresolved incoming and same-candidate conjunction',()=>{
 const v=timingHaegongFor(b,observation,{direction:'forward',order:1}),w=timingHaegongFor(b,observation,{direction:'forward',order:9});assert.deepEqual(v,w);
 const x=timingHaegongFor({...b,birthDate:'1994-01-04',birthTime:''},observation,{direction:'forward'});
 const natalOnly=queryTimingHaegong(x,{anchor:'day',target:'hour',scope:'natal',required:['clash','noble']});
 assert.deepEqual(natalOnly.individual.map(i=>i.observed),[1,1]);assert.equal(natalOnly.joint.observed,0);
 const unknown=queryTimingHaegong(x,{anchor:'day',target:'daeun',scope:'combined',required:['clash']});assert.equal(unknown.joint.withheld,x.candidates.length);
 const impossible=queryTimingHaegong(x,{anchor:'day',target:'daeun',scope:'natal',required:['clash']});assert.equal(impossible.joint.excluded,x.candidates.length);
 const timed=timingHaegongFor({...b,birthDate:'1994-04-05',birthTime:''},observation,{direction:'forward'}),candidate=timed.candidates.find(c=>c.signature==='Gap Sul|Jeong Myo|Sin Yu|Mu Ja'),row=candidate.views.find(v=>v.anchor==='day').rows.find(r=>r.target==='hour');
 assert.equal(row.state,'matched');assert.equal(row.evidence.clash.natal.state,'checked-absent');assert.deepEqual(row.evidence.clash.timing.witnesses,[{id:'six-clash',positions:['hour','seun'],signs:['Ja','O'],scope:'timing-involved'}]);assert.equal(row.actualVoidRemoval,'unresolved');
 const qn=queryTimingHaegong(timed,{anchor:'day',target:'hour',scope:'natal',required:['clash']}),qt=queryTimingHaegong(timed,{anchor:'day',target:'hour',scope:'timing',required:['clash']});
 assert.equal(qn.rows.find(r=>r.signature===candidate.signature).joint,'excluded');assert.equal(qt.rows.find(r=>r.signature===candidate.signature).joint,'observed');
 assert.equal(queryTimingHaegong(structuredClone(v),{anchor:'year',target:'month',required:['clash']}).status,'withheld');
 console.log({natalSeparate:natalOnly.individual.map(i=>i.observed),natalJoint:natalOnly.joint.observed,unresolvedDaeun:unknown.joint.withheld});
});

test('one physical target can retain separate Year/Day void flags; hypothetical evidence never erases either calculated match',async()=>{
 const {summarizeTimingVoidTargets}=await import('./timing-haegong.mjs');
 const read=(birthDate,birthTime,dayRule='late-rat')=>timingHaegongFor({birthDate,birthTime,zone:'Asia/Seoul',dayRule},observation,{direction:'forward'});
 const one=read('1994-03-18','10:10'),both=read('1994-02-17','16:10');
 for(const [v,expected] of [[one,['day']],[both,['year','day']]]){
  const before=summarizeTimingVoidTargets(v),target=before.rows[0].targets.find(r=>r.target==='hour');
  assert.deepEqual(target.matchedAnchors,expected);
  assert.equal(before.targets.find(r=>r.target==='hour').physical.matched,1);
  assert.equal(target.state,'matched');
  assert.equal(target.flags.day.state,'matched');assert.equal(target.flags.year.state,expected.length===2?'matched':'checked-non-match');
  assert.equal(before.rows[0].matchedPhysicalTargets,before.rows[0].targets.filter(x=>x.matchedAnchors.length>0).length);
  const q=queryTimingHaegong(v,{anchor:'day',target:'hour',required:['clash']});assert.equal(q.actualVoidRemoval,'unresolved');
  assert.deepEqual(summarizeTimingVoidTargets(v),before);
 }
 const unknown=read('1994-03-18',''),u=summarizeTimingVoidTargets(unknown);
 assert.equal(u.anchors.year.status,'confirmed-block');assert.equal(u.anchors.day.pillar,null);
 const expected=u.rows.map(r=>r.targets.find(x=>x.target==='hour'));
 assert.equal(u.targets.find(r=>r.target==='hour').anchors.day.matched,expected.filter(x=>x.flags.day.state==='matched').length);
 assert.equal(summarizeTimingVoidTargets(structuredClone(both)).status,'withheld');
 console.log({one:one.candidates[0].signature,both:both.candidates[0].signature,year:u.anchors.year,day:u.anchors.day,unknownCandidates:u.candidateCount});
});

test('partial contacts obey the selected scope, without becoming complete conditions',()=>{
 let compared=0,positive=0,natalHits=0,timingHits=0;
 for(const birth of fixtures){const v=timingHaegongFor(birth,observation,{direction:'forward'});if(v.status==='withheld')continue;
 for(const anchor of ['year','day'])for(const target of positions){const results=Object.fromEntries(['natal','timing','combined'].map(scope=>[scope,queryTimingHaegong(v,{anchor,target,scope,required:['harmony','punishment']})]));
 for(const [i,c] of v.candidates.entries()){const raw=c.views.find(x=>x.anchor===anchor).rows.find(x=>x.target===target).partial??[];
 const n=results.natal.rows[i].partial,t=results.timing.rows[i].partial,all=results.combined.rows[i].partial;
 assert.deepEqual(all,raw);assert.deepEqual(n,raw.filter(x=>x.scope==='natal-only'));assert.deepEqual(t,raw.filter(x=>x.scope==='timing-involved'));assert.equal(n.length+t.length,all.length);assert.equal([...n,...t].some(x=>!['half-combination','punishment-pair'].includes(x.id)),false);compared++;if(raw.length)positive++;natalHits+=n.length;timingHits+=t.length;}}}
 assert.ok(positive&&natalHits&&timingHits);console.log({compared,positive,natalHits,timingHits});
});
