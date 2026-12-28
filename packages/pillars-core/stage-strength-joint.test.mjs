import test from 'node:test';import assert from 'node:assert/strict';
import {prepareStageStrengthEvidence as prepare,readStageStrengthClaim as read} from './stage-strength-joint.mjs';
import {chart,natalClockCoverageFor,natalStructuralStrengthPossibilitiesFor,natalStructuralStrengthFor} from './index.mjs';
const ps=['year','month','day','hour'],branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '),stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),starts=['Hae','O','In','Yu','In','Yu','Sa','Ja','Sin','Myo'],stage=['growth','exposure','assuming-a-role','establishment','peak','easing','strain','closure','storage','discontinuity','formation','nurture'],profiles=['kr-stage-fire-earth@1','kr-stage-water-earth@1'];
function direct(s,b,p){const i=stems.indexOf(s),start=p===profiles[1]&&i===4?'Sin':p===profiles[1]&&i===5?'Myo':starts[i],step=(12+(i%2?-1:1)*(branches.indexOf(b)-branches.indexOf(start)))%12;return {id:stage[step],step};}
const assess=(v,q)=>v===null?'unresolved':q.oneOf.includes(v)?'supported':'excluded',joint=xs=>xs.includes('excluded')?'excluded':xs.every(s=>s==='supported')?'supported':'unresolved';
function verify(input,pillars,conditions){
 const m=prepare(input),v=m.query(conditions),s=natalStructuralStrengthPossibilitiesFor(input),sources=s.candidates??[{baseline:s.baseline.baseline,modelSensitivity:s.baseline.modelSensitivity}];
 assert.equal(v.status,'compared-stage-strength-evidence');assert.equal(v.candidateCount,pillars.length);assert.equal(v.cellCount,pillars.length*6);assert.equal(v.stageContributesToStrengthNumerator,false);assert.equal(v.seasonContributesToStrengthNumerator,false);
 for(const row of v.rows){
  const i=Number(row.chart.split('-')[1])-1,p=pillars[i],src=sources[i],strength=src.modelSensitivity.results.find(x=>x.id===row.strengthProfile);
  const checks=conditions.map(q=>q.kind==='stage'?direct(p.day.stem,p[q.position].branch,row.stageProfile).id:q.kind==='season'?src.baseline.season.state:q.kind==='strength'?strength?.grade??null:src.baseline.stems.find(x=>x.witness===q.position+'/stem'&&x.rootTierResolved)?.rootTier??null);
  assert.deepEqual(row.evidence.map(e=>e.value),checks);assert.equal(row.state,joint(checks.map((x,i)=>assess(x,conditions[i]))));
  for(const [j,e] of row.evidence.entries()){if(e.kind==='stage'){assert.equal(e.source.step,direct(p.day.stem,p[conditions[j].position].branch,row.stageProfile).step);assert.equal(e.source.witness,conditions[j].position+'/branch');}if(e.kind==='strength'&&e.source){assert.equal(e.source.numerator,strength.numerator);assert.equal(e.source.denominator,strength.denominator);}if(e.kind==='season'&&e.source)assert.equal(e.source.independent,true);}
 }
 const c=v.rows[0],request={cell:c.id,state:c.state,stageProfile:c.stageProfile,strengthProfile:c.strengthProfile},proof=read(v,request);
 assert.equal(proof.status,'checked-canonical-stage-strength-claim');assert.deepEqual(proof.evidence,c.evidence);
 assert.equal(read(v,{...request,stageProfile:profiles.find(p=>p!==c.stageProfile)}).status,'rejected');assert.equal(read(structuredClone(v),request).status,'rejected');
 const previous=c.evidence[0].value;c.evidence[0].value='invented';assert.deepEqual(read(v,request),proof);c.evidence[0].value=previous;
 assert.equal(Object.values(v.totals).reduce((a,b)=>a+b,0),v.cellCount);assert.equal(Object.values(v.chartCounts).reduce((a,b)=>a+b,0),v.candidateCount);
 for(const row of v.perStage){const rs=v.rows.filter(r=>r.stageProfile===row.stageProfile&&r.strengthProfile===row.strengthProfile);assert.equal(rs.length,v.candidateCount);for(const k of Object.keys(row.counts))assert.equal(rs.filter(r=>r.state===k).length,row.counts[k]);}
 return v;
}
test('Twelve-Stage, seasonal, structural strength and exact root evidence remain on one fixed candidate, convention and weights',()=>{
 let charts=0,cells=0,earthDifferences=0,actualConflict=0,unknown=0;const earthStems=new Set();
 const dates=[1988,1994,2003,2024].flatMap(year=>[1,3,6,9].map(month=>year+'-'+String(month).padStart(2,'0')+'-18'));
 // The original 48 charts happen to omit both Earth Day Stems. Retain them
 // and add the adjacent verified Mu and Gi days to exercise both conventions.
 dates.push('1994-03-23','1994-03-24');
 for(const birthDate of dates)for(const birthTime of ['02:10','10:10','18:10']){
  const input={birthDate,birthTime,zone:'Asia/Seoul'},p=chart(input).pillars;
  const conditions=[{kind:'stage',position:'month',oneOf:['growth','establishment','peak']},{kind:'strength',oneOf:['jung-gang','sin-wang']},{kind:'season',oneOf:['wang','sang']},{kind:'root',position:'year',oneOf:['exact-root','same-phase-root']}];
  const result=verify(input,[p],conditions);charts++;cells+=result.cellCount;if(['Mu','Gi'].includes(p.day.stem)){
   const a=direct(p.day.stem,p.year.branch,profiles[0]),b=direct(p.day.stem,p.year.branch,profiles[1]);assert.notEqual(a.id,b.id);earthDifferences++;earthStems.add(p.day.stem);
   const q=[{kind:'stage',position:'year',oneOf:[a.id]},{kind:'stage',position:'year',oneOf:[b.id]}],v=verify(input,[p],q);assert.deepEqual(v.individual.map(x=>x.counts.supported),[3,3]);assert.equal(v.totals.supported,0);assert.deepEqual(v.minimalConflict,[1,2]);actualConflict++;
  }
 }
 for(const birthDate of ['1994-04-05','1994-03-18','2000-03-24']){
  const input={birthDate,zone:'Asia/Seoul',dayRule:'late-rat'},p=natalClockCoverageFor(input).charts,q=[{kind:'stage',position:'hour',oneOf:['growth','peak']},{kind:'stage',position:'day',oneOf:['storage','nurture','closure']},{kind:'strength',oneOf:['so-yak','so-gang']},{kind:'season',oneOf:['wang','sang','hyu']}];
  const v=verify(input,p,q);unknown+=v.cellCount;assert.equal(v.chosenBirthChart,false);assert.equal(v.stageConventionSelected,false);
  const m=prepare(input);assert.equal(m.query([{kind:'root',position:'day',oneOf:['exact-root']}]).status,'withheld');assert.equal(m.query([q[0],q[0]]).status,'withheld');
 }
 assert.equal(charts,54);assert.equal(earthDifferences,6);assert.equal(actualConflict,6);assert.deepEqual([...earthStems].sort(),['Gi','Mu']);assert.ok(unknown>0);console.log({charts,cells,earthDifferences,actualConflict,unknown});
});
