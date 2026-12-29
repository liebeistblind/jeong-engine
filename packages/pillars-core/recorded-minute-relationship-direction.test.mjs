import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinuteRelationshipDirection as prepare,readRecordedMinuteRelationshipDirectionCell as read} from './recorded-minute-relationship-direction.mjs';
import {prepareMultiAxisDirection as direction} from './multi-axis-direction.mjs';
import {prepareMultiAxisProfileSensitivity as sensitivity} from './multi-axis-profile-sensitivity.mjs';
import {prepareRelationshipDirectionMatrix as standard} from './relationship-direction-matrix.mjs';
import {prepareOuterInnerEvidence as outer} from './outer-inner-evidence.mjs';
import {recordedMinutePhysicalModelsFor} from './recorded-minute-direction-basis.mjs';
import {natalRecordedMinuteDomainFor,hiddenStemsFor,STRENGTH_MODELS} from './index.mjs';
const A={birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul',dayRule:'midnight'},B={...A,birthLongitude:127.24583333333334},stable={...A,birthDate:'1994-04-06',birthTime:'10:10'};
const p=['year','month','day','hour'],phases=['Wood','Fire','Earth','Metal','Water'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure','disease-remedy','mediation'];
const profileIds=STRENGTH_MODELS.map(x=>x.id),states=['supported','excluded','unresolved'];
const maps={stem:[['Gap','Eul','Byeong','Jeong','Mu'],['Gyeong','Sin','Im','Gye','Gi'],['Im','Gye','Gi'],['Byeong','Jeong','Mu']],branch:[['In','Myo','Sa','O','Mi'],['Sin','Yu','Hae','Ja','Chuk'],['Hae','Ja','Chuk','Jin'],['Sa','O','Sul','Mi']]};
const vector=(kind,s)=>[maps[kind][0].includes(s)?1:maps[kind][1].includes(s)?-1:0,maps[kind][2].includes(s)?1:maps[kind][3].includes(s)?-1:0];
function climate(chart){let T=0,M=0;for(const pos of p)for(const kind of ['stem','branch']){const [t,m]=vector(kind,chart[pos][kind]),w=pos==='month'&&kind==='branch'?3:1;T+=t*w;M+=m*w;}return {T,M};}
const phaseFor=s=>phases[Math.floor(stems.indexOf(s)/2)],supports=(day,other)=>[0,4].includes((phases.indexOf(other)-phases.indexOf(day)+5)%5);
function numerator(chart,model){const day=chart.day.stemElement,roster=p.flatMap(k=>hiddenStemsFor(chart[k].branch));let n=0;
 for(const k of p){const hs=hiddenStemsFor(chart[k].branch),w=hs.reduce((s,h)=>s+model.hidden[h.role],0);for(const h of hs)n+=(supports(day,h.element)?1:-1)*model.hidden[h.role]*420/w;}
 for(const k of p.filter(x=>x!=='day')){const st=chart[k],tier=roster.some(h=>h.stem===st.stem)?'exact-root':roster.some(h=>h.element===st.stemElement)?'same-phase-root':'no-matched-root';n+=(supports(day,st.stemElement)?1:-1)*model.visible[tier];}
 return n;
}
const modelFor=k=>STRENGTH_MODELS.find(m=>m.id===k),stateFor=x=>x==='supports'?'supported':['opposes','neutral','checked-absent'].includes(x)?'excluded':'unresolved';
function independent(recipient,source,q,profile){
 const pos=source[q.position],src=q.slot==='visible'?{stem:pos.stem}:hiddenStemsFor(pos.branch).find(h=>h.role===q.slot);
 if(!src)return {state:'checked-absent',stem:null};
 const stem=src.stem,witness=(q.recipient==='A'?'B':'A')+'/'+q.position+(q.slot==='visible'?'/stem':'/hidden/'+q.slot);
 if(q.axis==='disease-remedy'||q.axis==='mediation')return {state:'withheld',stem,witness};
 if(q.axis==='structure'){const n=numerator(recipient,modelFor(profile)),middle=5*Math.abs(n)<2310,s=supports(recipient.day.stemElement,phaseFor(stem));return {stem,witness,numerator:n,state:middle?'not-directional':n>0?(s?'opposes':'supports'):(s?'supports':'opposes')};}
 const before=climate(recipient)[q.axis==='thermal'?'T':'M'],delta=vector('stem',stem)[q.axis==='thermal'?0:1],after=before+delta;
 return {stem,witness,before,delta,after,state:Math.abs(after)<Math.abs(before)?'supports':Math.abs(after)>Math.abs(before)?'opposes':'neutral'};
}
test('stable recorded-minute model exactly matches existing standard model, while split default stays withheld',()=>{
 for(const f of [outer,direction,sensitivity]){const s=f(stable),r=f(stable,{basis:'recorded-minute'});assert.equal(s.status,r.status);assert.deepEqual(r.overview(),s.overview());assert.equal(f(A).status,'withheld');}
 const q={recipient:'A',position:'day',slot:'visible',axis:'structure'};
 assert.deepEqual(standard(stable,{...stable,birthDate:'1998-03-18'}).query([q]),standard(stable,{...stable,birthDate:'1998-03-18'},{basisA:'recorded-minute',basisB:'recorded-minute'}).query([q]));
});
test('every split physical direction matches independent climate and structural weight arithmetic on the exact same pair and profile',()=>{
 const da=natalRecordedMinuteDomainFor(A),db=natalRecordedMinuteDomainFor(B);assert.equal(da.rows.length,2);assert.equal(db.rows.length,3);
 const aa=new Map(da.rows.map(r=>[r.signature,r.pillars])),bb=new Map(db.rows.map(r=>[r.signature,r.pillars]));
 for(const [input,map] of [[A,aa],[B,bb]]){const m=recordedMinutePhysicalModelsFor(input);assert.equal(m.status,'checked-recorded-minute-physical-models');for(const x of m.rows){assert.deepEqual({T:x.vector.result.T,M:x.vector.result.M},climate(map.get(x.signature)));for(const r of x.modelSensitivity.results)assert.equal(r.numerator,numerator(map.get(x.signature),modelFor(r.id)));}}
 const m=prepare(A,B);assert.equal(m.status,'prepared-recorded-minute-relationship-direction');assert.equal(m.pairCount,6);
 let checked=0,positive=0,excluded=0,unknown=0,divergent=0;const candidates=[];
 for(const recipient of ['A','B'])for(const position of p)for(const slot of slots)for(const axis of axes){
  const q={recipient,position,slot,axis},r=m.query([q]);assert.equal(r.status,'checked-recorded-minute-relationship-direction');
  assert.equal(r.profiles.length,profileIds.length);const rows=[];
  for(const profile of r.profiles)for(const rect of profile.coverage.rectangles){
   const a=rect.a.signature,b=rect.b.signature,e=independent(recipient==='A'?aa.get(a):bb.get(b),recipient==='A'?bb.get(b):aa.get(a),q,profile.profile);
   const expected=stateFor(e.state);assert.equal(rect.state,expected);
   const x=read(r,{a,b,profile:profile.profile,state:expected});assert.equal(x.status,'checked-recorded-minute-relationship-direction-cell');const v=x.evidence[0];assert.equal(v.state,e.state);assert.equal(v.stem,e.stem);
   if(e.witness)assert.equal(v.witness,e.witness);
   for(const k of ['before','delta','after','numerator'])if(Object.hasOwn(e,k))assert.equal(v.evidence[k],e[k]);
   checked++;if(expected==='supported')positive++;else if(expected==='excluded')excluded++;else unknown++;
   rows.push({a,b,profile:profile.profile,state:expected});
  }
  if(r.summary.supported>0)candidates.push({q,r,rows});
  if(rows.some(x=>rows.some(y=>x.a===y.a&&x.b===y.b&&x.profile!==y.profile&&x.state!==y.state)))divergent++;
  assert.equal(r.summary.supported+r.summary.excluded+r.summary.unresolved,18);
 }
 assert.equal(checked,2880);assert.ok(positive&&excluded&&unknown&&divergent);
 let conflict=null;for(let i=0;i<candidates.length&&!conflict;i++)for(let j=i+1;j<candidates.length;j++){
  const x=candidates[i],y=candidates[j],same=x.rows.some(r=>r.state==='supported'&&y.rows.some(s=>s.a===r.a&&s.b===r.b&&s.profile===r.profile&&s.state==='supported'));
  if(same)continue;const q=m.query([x.q,y.q]);if(q.summary.excluded===18){conflict={x,y,q};break;}
 }
 assert.ok(conflict);assert.deepEqual(conflict.q.minimalConflict,[1,2]);assert.equal(conflict.q.summary.supported,0);
 for(const p of conflict.q.profiles){assert.equal(p.coverage.pairCounts.excluded,6);assert.deepEqual(p.individual[0].coverage,conflict.x.r.profiles.find(z=>z.profile===p.profile).coverage);assert.deepEqual(p.individual[1].coverage,conflict.y.r.profiles.find(z=>z.profile===p.profile).coverage);}
 const row=conflict.q.profiles[0].coverage.rectangles[0],req={a:row.a.signature,b:row.b.signature,profile:conflict.q.profiles[0].profile,state:'excluded'};const witness=read(conflict.q,req);assert.equal(witness.status,'checked-recorded-minute-relationship-direction-cell');assert.equal(read(structuredClone(conflict.q),req).status,'withheld');assert.equal(read(conflict.q,{...req,state:'supported'}).status,'withheld');conflict.q.profiles[0].coverage.rectangles[0].state='supported';assert.deepEqual(read(conflict.q,req),witness);
 console.log(JSON.stringify({checked,positive,excluded,unknown,divergent,strictConflict:conflict.q.conditions,individual:conflict.q.individual.map(x=>x.supported),joint:conflict.q.summary.supported}));
});
test('unknown or ambiguous entered times remain withheld; one stable counterpart stays exact',()=>{
 assert.equal(prepare({...A,birthTime:''},B).status,'withheld');assert.equal(prepare({birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York'},B).status,'withheld');assert.equal(prepare(stable,B).pairCount,3);
});
test('calendar boundary, historical Korean DST and both resolved repeated clocks retain exact independent candidate models',()=>{
 const base={birthDate:'1994-03-18',birthTime:'00:00',zone:'Asia/Seoul',dayRule:'midnight'};
 const cases=[base,{...base,birthLongitude:134.99583333333334},{...base,birthTime:'01:00',birthLongitude:134.99583333333334},{...base,birthTime:'23:00',dayRule:'late-rat',birthLongitude:134.99583333333334},A,B,{birthDate:'1988-07-01',birthTime:'00:30',zone:'Asia/Seoul',dayRule:'midnight'},{birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York',dayRule:'midnight',fold:'earlier'},{birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York',dayRule:'midnight',fold:'later'}];
 const domains=cases.map(natalRecordedMinuteDomainFor),maps=domains.map(d=>new Map(d.rows.map(r=>[r.signature,r.pillars])));let climateChecks=0,strengthChecks=0,pairChecks=0;
 for(const [i,input] of cases.entries()){const m=recordedMinutePhysicalModelsFor(input);assert.equal(m.status,'checked-recorded-minute-physical-models');assert.equal(m.candidateCount,maps[i].size);for(const r of m.rows){const p=maps[i].get(r.signature);assert.deepEqual({T:r.vector.result.T,M:r.vector.result.M},climate(p));climateChecks++;for(const x of r.modelSensitivity.results){assert.equal(x.numerator,numerator(p,modelFor(x.id)));strengthChecks++;}}}
 const qs=[{recipient:'A',position:'month',slot:'visible',axis:'thermal'},{recipient:'B',position:'hour',slot:'principal',axis:'moisture'},{recipient:'A',position:'day',slot:'visible',axis:'structure'},{recipient:'B',position:'year',slot:'carryover',axis:'structure'},{recipient:'A',position:'month',slot:'principal',axis:'disease-remedy'},{recipient:'B',position:'day',slot:'visible',axis:'mediation'}];
 for(let i=0;i<cases.length;i++){
  const j=(i+1)%cases.length,m=prepare(cases[i],cases[j]);assert.equal(m.status,'prepared-recorded-minute-relationship-direction');assert.equal(m.pairCount,maps[i].size*maps[j].size);
  for(const q of qs){const r=m.query([q]);assert.equal(r.status,'checked-recorded-minute-relationship-direction');for(const prof of r.profiles)for(const rect of prof.coverage.rectangles){
   const a=maps[i].get(rect.a.signature),b=maps[j].get(rect.b.signature),e=independent(q.recipient==='A'?a:b,q.recipient==='A'?b:a,q,prof.profile);assert.equal(rect.state,stateFor(e.state));assert.equal(read(r,{a:rect.a.signature,b:rect.b.signature,profile:prof.profile,state:rect.state}).evidence[0].state,e.state);pairChecks++;
  }}
 }
 assert.equal(climateChecks,15);assert.equal(strengthChecks,45);assert.ok(pairChecks>100);
 console.log({calendarContexts:cases.length,climateChecks,strengthChecks,pairChecks});
});
test('swapping the two people transposes fixed-counterpart time evidence without mixing structural profiles',()=>{
 const qs=[{recipient:'A',position:'year',slot:'carryover',axis:'thermal'},{recipient:'A',position:'year',slot:'intermediate',axis:'moisture'},{recipient:'B',position:'day',slot:'visible',axis:'structure'}];
 const a=prepare(A,B),b=prepare(B,A);let pairs=0;
 for(const q of [qs.slice(0,1),qs.slice(1,2),qs.slice(0,2),qs]){
  const x=a.query(q),y=b.query(q.map(v=>({...v,recipient:v.recipient==='A'?'B':'A'})));
  assert.equal(x.status,'checked-recorded-minute-relationship-direction');assert.equal(y.status,x.status);assert.deepEqual(x.summary,y.summary);
  for(const xp of x.profiles){const yp=y.profiles.find(z=>z.profile===xp.profile);assert.ok(yp);
   for(const [u,v] of [[xp.coverage,yp.coverage],...xp.individual.map((z,i)=>[z.coverage,yp.individual[i].coverage])]){
    assert.deepEqual(u.conditionedA,v.conditionedB);assert.deepEqual(u.conditionedB,v.conditionedA);
    for(const r of u.rectangles){const found=v.rectangles.find(s=>s.a.signature===r.b.signature&&s.b.signature===r.a.signature&&s.a.startUtc===r.b.startUtc&&s.b.startUtc===r.a.startUtc);assert.deepEqual(found,{a:r.b,b:r.a,state:r.state});pairs++;}
   }
  }
 }
 assert.equal(pairs,198);console.log({mirroredExactRectangles:pairs});
});
