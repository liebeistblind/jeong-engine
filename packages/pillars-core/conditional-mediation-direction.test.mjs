import test from 'node:test';import assert from 'node:assert/strict';
import {prepareConditionalMediationDirection as prepare} from './conditional-mediation-direction.mjs';
import {resolveTimingPhysicalDomain} from './timing-physical-domain.mjs';
import {daeunStableRecordedMinuteIntervals,natalClockCoverageFor,hiddenStemsFor} from './index.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),pos=['year','month','day','hour'],slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure'],p=s=>phases[Math.floor(stems.indexOf(s)/2)],sig=c=>pos.map(k=>c[k].pillar).join('|'),key=v=>JSON.stringify([v.status,v.order??null,v.pillar??null]),birth=birthDate=>({birthDate,birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'}),obs=date=>({date,time:'12:00',zone:'Asia/Seoul'}),opt={direction:'forward'};
const joint=ss=>ss.includes('excluded')?'excluded':ss.every(s=>s==='supported')?'supported':'unresolved';
const roster=(c,scope)=>pos.flatMap(k=>[{id:k+'/stem',pos:k,phase:p(c[k].stem),scope:'visible'},...hiddenStemsFor(c[k].branch).map(h=>({id:k+'/hidden/'+h.role,pos:k,phase:p(h.stem),scope:'hidden'}))]).filter(w=>scope==='all'||w.scope===scope);
const sum=(a,k)=>a.reduce((n,v)=>n+v[k],0);
function check(q,v,basis,chart,profile){
 const w=roster(chart,q.natalScope),pairs=w.filter(a=>a.phase===q.from).flatMap(a=>w.filter(z=>z.phase===q.to&&(!q.distinctNatalPillars||a.pos!==z.pos)).map(b=>[a.id,b.id]));let source;
 if(q.level==='daeun'){
  if(['before-birth','before-first'].includes(v.status))source={coverage:'inactive',stem:null,pillar:null};
  else if(v.status!=='active')source={coverage:'withheld',stem:null,pillar:null};
  else {const [stem,branch]=v.pillar.split(' ');source={coverage:'checked',stem,branch,pillar:v.pillar};}
 }else source=basis.observed[q.level]?{coverage:'checked',...basis.observed[q.level]}:{coverage:'withheld',stem:null,pillar:null};
 let stem=source.stem;if(source.coverage==='checked'&&q.slot!=='visible'){stem=hiddenStemsFor(source.branch).find(h=>h.role===q.slot)?.stem??null;if(!stem)source.coverage='checked-absent';}
 const dir=source.coverage==='checked'?profile.stems.find(w=>w.stem===stem).axes[q.axis].state:source.coverage;
 const middle=phases[(phases.indexOf(q.from)+1)%5],state=!pairs.length?'no-natal-restraining-pair':source.coverage==='withheld'?'incoming-unresolved':['inactive','checked-absent'].includes(source.coverage)?'incoming-absent':p(stem)!==middle?'different-incoming-phase':'incoming-bridge-witnessed';
 const condition=['no-natal-restraining-pair','incoming-absent','different-incoming-phase'].includes(state)||['opposes','neutral','inactive','checked-absent'].includes(dir)?'excluded':state==='incoming-bridge-witnessed'&&dir==='supports'?'supported':'unresolved';
 return {pairs,triples:state==='incoming-bridge-witnessed'?pairs.map(([a,b])=>[a,q.level+'/'+q.slot,b]):[],state,stem:stem??null,coverage:source.coverage,direction:dir,condition};
}
test('conditional mediation keeps actual Daeun alternatives and exact observed other periods in the same recorded-minute chart/profile',()=>{
 let variants=0,checked=0,positive=0,withheld=0,inactive=0,sampleOnly=0,cases=0,positiveFixture=null;
 for(const [b,o,dir='forward'] of [[birth('1994-03-18'),obs('2025-07-06')],[birth('1994-12-18'),obs('2025-12-01')],[birth('2024-07-05'),obs('2024-07-06')],[birth('1905-03-18'),obs('2025-07-06')],[{...birth('1994-04-05'),birthLongitude:127.47},{...obs('2026-12-27'),time:'10:00'},'reverse']]){
  const m=prepare(b,o,{direction:dir}),basis=resolveTimingPhysicalDomain(b,o,{direction:dir}),periods=daeunStableRecordedMinuteIntervals(b,basis.observationUtc,dir),matrix=prepareMultiAxisProfileSensitivity(b).overview(),charts=natalClockCoverageFor(b).charts;
  assert.equal(m.status,'prepared-conditional-mediation-direction');
  for(const [i,from] of phases.entries())for(const slot of slots)for(const axis of axes){
   const q={from,to:phases[(i+2)%5],level:'daeun',slot,axis,natalScope:'all',distinctNatalPillars:true},t={...q,level:'ilun',slot:'visible',axis:'moisture'},r=m.query([q,t]);assert.equal(r.status,'compared-conditional-mediation-direction');
   assert.equal(r.cellCount,matrix.rows.length*matrix.profiles.length);
   for(const c of r.cells){
    const chart=charts.find(z=>sig(z)===c.signature),profile=matrix.rows.find(z=>z.signature===c.signature).cells.find(z=>z.profile===c.profile),p0=periods.rows.find(z=>z.signature===c.signature),sample=periods.sampledOptions.filter(z=>z.signature===c.signature);
    for(const v of c.variants){
     assert.equal(v.modeledBirthMs,p0?.periods.find(z=>key(z)===key(v))?.modeledMs??0);assert.equal(v.sampledOccurrences,sample.filter(z=>key(z)===key(v)).reduce((n,z)=>n+z.occurrences,0));
     if(v.status==='after-coverage')withheld++;if(['before-birth','before-first'].includes(v.status))inactive++;if(v.modeledBirthMs===0&&v.sampledOccurrences)sampleOnly++;
     const direct=[q,t].map(z=>check(z,v,basis,chart,profile));
     for(const [i,d] of direct.entries()){
      const x=v.conditions[i],e=x.bridge;assert.deepEqual(e.pairs,d.pairs);assert.deepEqual(e.triples,d.triples);assert.equal(e.state,d.state);assert.deepEqual([e.source.stem,e.source.coverage,x.directionState,x.state],[d.stem,d.coverage,d.direction,d.condition]);checked++;
     }
     assert.equal(v.state,joint(direct.map(x=>x.condition)));if(v.state==='supported'&&v.modeledBirthMs>0){positive++;if(!positiveFixture)positiveFixture={birth:b.birthDate,observation:o.date,q,t,profile:c.profile,modeled:v.modeledBirthMs};}
     variants++;
    }
   }
   for(const profile of r.profiles){
    const z=r.cells.filter(c=>c.profile===profile.profile).flatMap(c=>c.variants);assert.equal(sum(z,'modeledBirthMs'),periods.coveredMs);assert.equal(sum(z,'sampledOccurrences'),periods.occurrences);
    for(const state of ['supported','excluded','unresolved']){const vs=z.filter(v=>v.state===state);assert.deepEqual(profile.summary[state],{modeledBirthMs:sum(vs,'modeledBirthMs'),sampledOccurrences:sum(vs,'sampledOccurrences')});}
    const support=profile.summary.supported.modeledBirthMs;assert.ok(support<=Math.min(...profile.individual.map(x=>x.supported.modeledBirthMs)));
   }
   cases++;
  }
 }
 assert.ok(variants>1000&&checked===2*variants&&inactive>0&&withheld>0&&sampleOnly>0);console.log({cases,variants,checked,positive,withheld,inactive,sampleOnly,positiveFixture});
 const m=prepare(birth('1994-03-18'),obs('2025-07-06'),opt);assert.equal(m.query([{from:'Wood',to:'Earth',level:'ilun',slot:'visible',axis:'thermal',natalScope:'all',distinctNatalPillars:true}]).status,'withheld');
});
