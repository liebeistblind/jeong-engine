import test from 'node:test';import assert from 'node:assert/strict';
import {prepareDateSampledVoidContacts as prepare} from './date-sampled-haegong.mjs';import {natalClockCoverageFor,daeunSampledOccupiedPaths} from './index.mjs';
import {reviewCandidateDates} from './date-review.mjs';
const natal=['year','month','day','hour'],levels=['daeun','seun','wolun','ilun'],positions=[...natal,...levels];
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const code=s=>s.split(' ').map(x=>branches.indexOf(x)).sort((a,b)=>a-b).join(',');
const defs={harmony:['Ja Chuk','In Hae','Myo Sul','Jin Yu','Sa Sin','O Mi','Sin Ja Jin','Hae Myo Mi','In O Sul','Sa Yu Chuk','In Myo Jin','Sa O Mi','Sin Yu Sul','Hae Ja Chuk'],clash:['Ja O','Chuk Mi','In Sin','Myo Yu','Jin Sul','Sa Hae'],punishment:['Ja Myo','Jin Jin','O O','Yu Yu','Hae Hae','In Sa Sin','Chuk Sul Mi']};const rules=Object.fromEntries(Object.entries(defs).map(([f,v])=>[f,new Set(v.map(code))]));
const noble={Gap:['Chuk','Mi'],Mu:['Chuk','Mi'],Gyeong:['Chuk','Mi'],Eul:['Ja','Sin'],Gi:['Ja','Sin'],Byeong:['Hae','Yu'],Jeong:['Hae','Yu'],Sin:['In','O'],Im:['Myo','Sa'],Gye:['Myo','Sa']};
function oracle(r,s,chart,daeun){
 const natalW=r.rootExposureEvidence.natalWitnesses,st=Object.fromEntries(natal.map(k=>[k,chart[k].stem])),known=Object.fromEntries(natal.map(k=>[k,chart[k].branch]));
 for(const [i,k] of levels.entries()){const p=r.balanceEvidence.periods[s.originalPeriodRefs[i]];known[k]=p.pillar?p.pillar.split(' ')[1]:['before-first','before-birth'].includes(p.status)?false:null;}
 known.daeun=daeun.status==='active'?daeun.pillar.split(' ')[1]:false;
 const hits=(q,signs)=>{if(!st[q.anchor]||!known[q.anchor])throw Error('fixture requires confirmed anchors');const start=(branches.indexOf(known[q.anchor])+12-stems.indexOf(st[q.anchor]))%12;if(![branches[(start+10)%12],branches[(start+11)%12]].includes(signs[q.target]))return false;
  for(let mask=1;mask<256;mask++){const slots=positions.filter((_,i)=>mask>>i&1);if(!slots.includes(q.target)||slots.length>3||slots.some(p=>!signs[p]))continue;const timing=slots.some(p=>levels.includes(p));if(q.scope==='natal'&&timing||q.scope==='timing'&&!timing)continue;
   if(q.family==='noble'){if(slots.length===1&&noble[st.day].includes(signs[q.target]))return true;}
   else if(slots.length>=2&&rules[q.family].has(code(slots.map(p=>signs[p]).join(' '))))return true;
  }return false;
 };
 const unknown=positions.filter(p=>known[p]===null),variants=[];function enumerate(i,signs){if(i===unknown.length){variants.push(signs);return;}for(const b of branches)enumerate(i+1,{...signs,[unknown[i]]:b});}enumerate(0,known);
 return {known,variants,hits};
}
const b={birthDate:'1994-01-07',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'},o={start:'2024-07-06',end:'2024-07-06',zone:'Asia/Seoul',time:'22:00',windowEnd:'02:00',endDayOffset:1};
const questions=[];for(const anchor of ['year','day'])for(const target of ['hour','daeun','wolun','ilun'])for(const family of ['harmony','clash','punishment','noble'])questions.push({anchor,target,scope:'combined',family});questions.push({anchor:'day',target:'hour',scope:'natal',family:'noble'},{anchor:'day',target:'hour',scope:'timing',family:'noble'},{anchor:'day',target:'daeun',scope:'natal',family:'clash'});
const states=['observed','excluded','withheld'];
function checkDuration(x,slices,expected){let run=0,max=0,ur=0,um=0;const total={observed:0,excluded:0,withheld:0};for(let i=0;i<slices.length;i++){const e=expected[i],ms=slices[i].elapsedMs;total[e]+=ms;run=e==='observed'?run+ms:0;max=Math.max(max,run);ur=e==='excluded'?0:ur+ms;um=Math.max(um,ur);}assert.deepEqual(x.durations,total);assert.equal(x.observedLowerMs,total.observed);assert.equal(x.possibleUpperMs,total.observed+total.withheld);assert.equal(x.longestObservedMs,max);assert.equal(x.longestPossibleMs,um);}



const sig=p=>natal.map(k=>p[k].pillar).join('|');
const fixtures=[
 [{...b,birthTime:'',dayRule:'late-rat'}, {...o,time:'12:00',windowEnd:'12:00',dayRule:'late-rat'}],
 [{...b,birthTime:'',birthDate:'1994-03-18'}, {start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',minimumMinutes:10}],
 [{...b,birthTime:'',birthDate:'2024-07-05'},o]
];
const combos=[
 [{anchor:'year',target:'daeun',scope:'combined',family:'harmony'},{anchor:'year',target:'daeun',scope:'combined',family:'punishment'}],
 [{anchor:'day',target:'hour',scope:'combined',family:'harmony'},{anchor:'day',target:'daeun',scope:'timing',family:'clash'}],
 [{anchor:'year',target:'hour',scope:'natal',family:'noble'},{anchor:'day',target:'ilun',scope:'combined',family:'punishment'},{anchor:'day',target:'daeun',scope:'timing',family:'clash'}]
];
test('actual sampled personal Daeun is held with the same natal chart across every actual occupied segment',()=>{
 let paths=0,checks=0,strict=0,example=null;
 for(const [birth,opts] of fixtures){
  const review=reviewCandidateDates(birth,opts),plan=prepare(birth,opts),charts=new Map(natalClockCoverageFor(birth).charts.map(c=>[sig(c),c]));
  assert.equal(plan.status,'prepared-date-sampled-void-evidence');
  const raw=review.rows[0].rootExposureWindow,ws=raw.status==='conditional-clocks'?raw.alternatives.filter(a=>a.window).map(a=>a.window):[raw];
  const models=ws.map(w=>daeunSampledOccupiedPaths(birth,w.startUtc,w.endExclusiveUtc,birth.daeunDirection));
  for(const qs of combos){
   const view=plan.query(0,qs);
   assert.equal(view.fixedDaeunPathAcrossSlices,'same-sampled-personal-daeun-path');assert.equal(view.continuousBirthClockInference,'not-asserted');assert.equal(view.countsAreProbabilities,false);
   const windows=view.status==='conditional-clocks'?view.alternatives.filter(a=>a.window).map(a=>a.window):[view];
   if(view.status==='conditional-clocks'){assert.equal(view.selected,null);assert.deepEqual(windows.map(w=>w.elapsedMs),[3900000,300000]);}
   for(const [i,w] of windows.entries()){
    assert.equal(w.status,'compared');const model=models[i],calendar=ws[i];assert.equal(w.pathGroupCount,model.rows.length);assert.equal(w.sampledOccurrences,model.occurrences);
    for(const [j,row] of w.rows.entries()){
     const path=model.rows[j],chart=charts.get(path.signature);assert.equal(row.signature,path.signature);assert.equal(row.occurrences,path.occurrences);assert.deepEqual(row.endObservation,path.endObservation);
     let covered=0;const derived=[];
     for(const d of path.spans)for(const s of calendar.slices){
      const a=Math.max(Date.parse(d.startUtc),Date.parse(s.startUtc)),b=Math.min(Date.parse(d.endExclusiveUtc),Date.parse(s.endExclusiveUtc));if(a>=b)continue;
      const x=oracle(review,s,chart,d),individual=qs.map(q=>x.hits(q,x.known)?'observed':x.variants.some(v=>x.hits(q,v))?'withheld':'excluded');
      const joint=individual.every(v=>v==='observed')?'observed':x.variants.some(v=>qs.every(q=>x.hits(q,v)))?'withheld':'excluded';
      derived.push({a,b,individual,joint,daeun:d.pillar});covered+=b-a;checks+=qs.length;
     }
     assert.equal(covered,w.elapsedMs);assert.deepEqual(row.slices.map(s=>({a:Date.parse(s.startUtc),b:Date.parse(s.endExclusiveUtc),individual:s.individual,joint:s.joint,daeun:s.sampledDaeun.pillar})),derived);
     for(const [k,x] of row.individual.entries())checkDuration(x,row.slices,derived.map(e=>e.individual[k]));checkDuration(row.joint,row.slices,derived.map(e=>e.joint));paths++;
    }
    if(birth.birthDate==='1994-01-07'&&qs===combos[0]){assert.equal(w.joint.possibleUpperMs.max,0);strict++;example={birth:birth.birthDate,options:opts,questions:qs,sampledPathUpperMs:w.joint.possibleUpperMs.max};}
   }
  }
 }
 assert.ok(paths&&checks&&strict);console.log(JSON.stringify({paths,checks,strict,example}));
});
test('no selected direction or known birth minute means the sampled path is withheld',()=>{
 assert.equal(prepare({...b,birthTime:'' ,daeunDirection:''},o).status,'withheld');assert.equal(prepare(b,o).status,'withheld');
});

test('repeated queries cannot be changed by mutating an earlier returned sampled path',()=>{
 const [birth,opts]=fixtures[1],plan=prepare(birth,opts),view=plan.query(0,combos[1]),saved=structuredClone(view);const r=view.alternatives.find(x=>x.window?.status==='compared').window.rows[0];r.endObservation.status='MUTATED';r.slices[0].sampledDaeun.status='MUTATED';r.slices[0].evidence[0].witnesses.push({id:'MUTATED'});assert.deepEqual(plan.query(0,combos[1]),saved);
});
