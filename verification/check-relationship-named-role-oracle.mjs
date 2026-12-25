import assert from 'node:assert/strict';
import {chart,natalRootExposureFor} from '../packages/pillars-core/index.mjs';
import {analyzeRelationship} from '../packages/pillars-core/relationship-analysis.mjs';
import {relationshipNamedRoleRoutes} from '../packages/pillars-core/relationship-named-role-routes.mjs';
const pos=['year','month','day','hour'],people=['a','b'],stems=['Gap','Eul','Byeong','Jeong','Mu','Gi','Gyeong','Sin','Im','Gye'],roles=['peer','rival','eating-god','hurting-officer','indirect-wealth','direct-wealth','seven-killings','direct-officer','indirect-resource','direct-resource'];
const specs=[['eating-god-controls-seven-killings',[2],[6],[8,9]],['hurting-officer-controls-seven-killings',[3],[6],[8,9]],['hurting-officer-resource',[8,9],[3],[4,5]],['direct-officer-resource',[7],[8,9],[]],['seven-killings-resource',[6],[8,9],[]],['eating-god-generates-wealth',[2],[4,5],[]],['hurting-officer-generates-wealth',[3],[4,5],[]],['wealth-generates-authority',[4,5],[6,7],[]]];
const role=(d,s)=>2*((Math.floor(stems.indexOf(s)/2)-Math.floor(stems.indexOf(d)/2)+5)%5)+(stems.indexOf(s)%2!==stems.indexOf(d)%2?1:0);
function raw(a,b,reference){
 const root={a,b},partner=reference==='a'?'b':'a',day=root[reference].witnesses['day/stem']?.stem;if(!day)return null;
 const all=[],missing={a:[],b:[]};
 for(const p of [reference,partner])for(const position of pos){
  const x=root[p].witnesses[position+'/stem'],roster=root[p].exposures.find(g=>g.position===position)?.roster??null;
  if(!(p===reference&&position==='day')){
   if(x)all.push({id:p+'/'+position+'/stem',person:p,stem:x.stem,branch:null,role:role(day,x.stem)});
   else missing[p].push(p+'/'+position+'/visible');
  }
  if(!roster)missing[p].push(p+'/'+position+'/hidden');
  else for(const id of roster){const w=root[p].witnesses[id];all.push({id:p+'/'+id,person:p,stem:w.stem,branch:w.branch,role:role(day,w.stem)});}
 }
 const state=(ids,unknown,specified)=>!specified?'not-specified':ids.length?'counter-role-observed':unknown.length?'withheld':'checked-absent';
 const mechanisms=specs.map(([id,f,z,r])=>{
  const counter=all.filter(x=>r.includes(x.role)),own=counter.filter(x=>x.person===reference).map(x=>x.id),other=counter.filter(x=>x.person===partner).map(x=>x.id);
  const pairs=all.filter(x=>f.includes(x.role)).flatMap(a=>all.filter(x=>z.includes(x.role)).map(b=>({key:a.id+'>'+b.id,from:a.id,to:b.id,scope:a.person===reference?b.person===reference?'own-natal':'own-to-counterpart':b.person===reference?'counterpart-to-own':'counterpart-only',fromStem:a.stem,toStem:b.stem,fromBranch:a.branch,toBranch:b.branch,fromRole:roles[a.role],toRole:roles[b.role]})));
  return {id,pairs,ownCounter:own,otherCounter:other,ownAbsenceCriterion:state(own,missing[reference],r.length),counterpartCounterEvidence:state(other,missing[partner],r.length)};
 });
 return {day,all,mechanisms,ownUnknown:missing[reference],otherUnknown:missing[partner]};
}
const metrics={pairs:0,directions:0,withheldDay:0,witnesses:0,routes:0,scopes:{},ownAbsenceWithIncomingCounter:0,differentDirectionalRole:0,mirrorParity:0,examples:[]};
const dates=Array.from({length:30},(_,i)=>new Date(Date.UTC(1994,0,1+i*3)).toISOString().slice(0,10));
const sort=rows=>rows.slice().sort((a,b)=>a.key.localeCompare(b.key));
for(let i=0;i<30;i++)for(const [j,birthTimeA,birthTimeB,dayRuleA,dayRuleB] of [[0,'00:10','04:10','midnight','midnight'],[1,'10:10','16:10','midnight','midnight'],[3,'','04:10','midnight','midnight'],[7,'10:10','','midnight','late-rat'],[12,'','', 'midnight','midnight'],[15,'','', 'late-rat','late-rat'],[20,'09:31','', 'midnight','midnight'],[29,'04:10','', 'midnight','midnight']]){
 const a={birthDate:dates[i],birthTime:birthTimeA,zone:'Asia/Seoul',dayRule:dayRuleA},b={birthDate:dates[(i+j+1)%30],birthTime:birthTimeB,zone:'Asia/Seoul',dayRule:dayRuleB},ra=chart(a),rb=chart(b),roots={a:natalRootExposureFor(ra),b:natalRootExposureFor(rb)},analysis=analyzeRelationship(a,b),v=relationshipNamedRoleRoutes(analysis.rootExposure);
 assert.equal(v.status,'relationship-named-role-routes');metrics.pairs++;
 for(const p of people){
  const e=raw(roots.a,roots.b,p),actual=v.directions[p];metrics.directions++;
  if(!e){metrics.withheldDay++;assert.equal(actual.reason,'reference-day-stem-unconfirmed');continue;}
  assert.equal(actual.dayStem,e.day);assert.deepEqual(actual.ownUnknown,e.ownUnknown);assert.deepEqual(actual.otherUnknown,e.otherUnknown);
  assert.equal(Object.keys(actual.witnesses).length,e.all.length);for(const w of e.all){const got=actual.witnesses[w.id];assert.deepEqual([got.role,got.stem,got.branch],[roles[w.role],w.stem,w.branch]);}
  metrics.witnesses+=e.all.length;
  for(const m of e.mechanisms){const got=actual.mechanisms.find(g=>g.id===m.id);assert.deepEqual(sort(got.pairs),sort(m.pairs));for(const k of ['ownCounter','otherCounter'])assert.deepEqual(got[k].slice().sort(),m[k].slice().sort());for(const k of ['ownAbsenceCriterion','counterpartCounterEvidence'])assert.equal(got[k],m[k]);metrics.routes+=m.pairs.length;
   for(const x of m.pairs)metrics.scopes[x.scope]=(metrics.scopes[x.scope]??0)+1;
   if(m.ownAbsenceCriterion==='checked-absent'&&m.counterpartCounterEvidence==='counter-role-observed'){metrics.ownAbsenceWithIncomingCounter++;if(metrics.examples.length<4)metrics.examples.push({a,b,reference:p,id:m.id});}
  }
 }
 const [x,y]=[v.directions.a,v.directions.b];
 if(x.status==='observed-directional-named-role-paths'&&y.status==='observed-directional-named-role-paths'){
  const ids=Object.keys(x.witnesses).filter(k=>y.witnesses[k]);metrics.differentDirectionalRole+=ids.filter(k=>x.witnesses[k].role!==y.witnesses[k].role).length;
 }
 if(i%5===0&&j%2===0){
  const swapped=relationshipNamedRoleRoutes(analyzeRelationship(b,a).rootExposure),flip=s=>s.replace(/(^|>)a\//g,'$1@/').replace(/(^|>)b\//g,'$1a/').replace(/(^|>)@\//g,'$1b/');
  for(const p of people){const q=p==='a'?'b':'a',x=v.directions[p],y=swapped.directions[q];assert.equal(x.status,y.status);if(x.dayStem){assert.equal(x.dayStem,y.dayStem);for(const m of x.mechanisms){const n=y.mechanisms.find(t=>t.id===m.id);assert.equal(m.pairs.length,n.pairs.length);assert.deepEqual(m.pairs.map(r=>flip(r.key)).sort(),n.pairs.map(r=>r.key).sort());assert.deepEqual(m.scopes,n.scopes);}}}
  metrics.mirrorParity++;
 }
}
console.log(JSON.stringify(metrics,null,2));
import {natalClockCoverageFor,hiddenStemsFor} from '../packages/pillars-core/index.mjs';
import {rootExposureFromBasics} from '../packages/pillars-core/natal-root-exposure.mjs';
import {prepareRelationshipNamedRoleCandidates,queryRelationshipNamedRoleCandidates} from '../packages/pillars-core/relationship-named-role-routes.mjs';
const rootOf=c=>rootExposureFromBasics(pos.map(position=>{const p=c[position];return {position,stem:{stem:p.stem,element:p.stemElement,polarity:p.stemPolarity},branch:{branch:p.branch,element:p.branchElement},hiddenStems:hiddenStemsFor(p.branch)};}),{hiddenStemsFor});
const getCondition=(reference,m,r)=>({reference,mechanism:m.id,from:{id:r.from,stem:r.fromStem,branch:r.fromBranch},to:{id:r.to,stem:r.toStem,branch:r.toBranch}});
const maskHas=(mask,i)=>!!(mask[i<32?0:1]&(2**(i%32)>>>0));
const cm={inputs:0,candidates:0,chartPairs:0,queries:0,pairChecks:0,joint:0,separate:0,other:0,crossReferenceQueries:0,examples:[]};
for(const [aDate,bDate] of [['1994-01-01','1994-01-07'],['1994-02-04','1994-03-18'],['1994-03-18','1994-04-05'],['1994-01-13','1994-02-21'],['1994-05-10','1994-01-10'],['1994-01-03','1994-03-09']])for(const rule of ['midnight','late-rat']){
 const a={birthDate:aDate,birthTime:'',zone:'Asia/Seoul',dayRule:rule},b={birthDate:bDate,birthTime:'',zone:'Asia/Seoul',dayRule:rule},real={a:natalClockCoverageFor(a).charts,b:natalClockCoverageFor(b).charts};
 const index=prepareRelationshipNamedRoleCandidates(analyzeRelationship(a,b).rootExposure,real);
 assert.equal(index.status,'prepared-relationship-named-role-candidates');
 const roots={a:real.a.map(rootOf),b:real.b.map(rootOf)};cm.inputs++;cm.candidates+=real.a.length+real.b.length;cm.chartPairs+=real.a.length*real.b.length;
 const conditions=[],seen=new Set();
 for(let k=0;k<Math.max(roots.a.length,roots.b.length);k++)for(const reference of people){
  const v=raw(roots.a[k%roots.a.length],roots.b[(k*7+3)%roots.b.length],reference);
  for(const m of v.mechanisms)for(const r of m.pairs.filter(r=>r.scope==='own-to-counterpart'||r.scope==='counterpart-to-own').slice(0,4)){
   const q=getCondition(reference,m,r),key=JSON.stringify(q);if(!seen.has(key)){seen.add(key);conditions.push(q);}
  }
 }
 const direct=(i,j,q)=>{
  const rootsPair={a:roots.a[i],b:roots.b[j]},anchor=rootsPair[q.reference].witnesses['day/stem'].stem,spec=specs.find(s=>s[0]===q.mechanism);
  const find=w=>{const [p,...xs]=w.id.split('/'),x=rootsPair[p].witnesses[xs.join('/')];if(!x||p===q.reference&&xs.join('/')==='day/stem'||x.stem!==w.stem||(x.branch??null)!==w.branch)return null;return role(anchor,x.stem);};
  const f=find(q.from),z=find(q.to);return f!==null&&z!==null&&spec[1].includes(f)&&spec[2].includes(z);
 };
 for(let k=0;k<400;k++){
  const first=conditions[(k*17+3)%conditions.length],second=conditions[(k*41+11)%conditions.length],v=queryRelationshipNamedRoleCandidates(index,{first,second});if(first.reference!==second.reference)cm.crossReferenceQueries++;
  let hasA=false,hasB=false,hasJoint=false;
  for(let i=0;i<roots.a.length;i++)for(let j=0;j<roots.b.length;j++){
   const f=direct(i,j,first),z=direct(i,j,second),match=rows=>rows.some(x=>maskHas(x.a,i)&&maskHas(x.b,j));
   assert.deepEqual([match(v.firstProducts),match(v.secondProducts),match(v.jointProducts)],[f,z,f&&z]);hasA||=f;hasB||=z;hasJoint||=(f&&z);cm.pairChecks++;
  }
  const status=!hasA||!hasB?'one-or-both-conditions-not-observed':hasJoint?'jointly-observed-on-same-chart-pair':'separate-chart-pairs-only';
  assert.equal(v.status,status);cm.queries++;cm[hasJoint?'joint':hasA&&hasB?'separate':'other']++;
  if(cm.examples.length<6&&!hasJoint&&hasA&&hasB&&first.reference!==second.reference)cm.examples.push({aDate,bDate,rule,first,second,status});
 }
}
console.log(JSON.stringify({conditional:cm},null,2));
