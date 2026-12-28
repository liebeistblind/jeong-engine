import test from 'node:test';import assert from 'node:assert/strict';
import {prepareNamingDirectionMatrix as prepare} from './naming-direction-matrix.mjs';
import {reviewNamingParts} from './naming-review.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
const ps={Wood:['Gap','Eul'],Fire:['Byeong','Jeong'],Earth:['Mu','Gi'],Metal:['Gyeong','Sin'],Water:['Im','Gye']},axes=['thermal','moisture','structure','disease-remedy','mediation'];
const b={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'},parts=[{kind:'given',onsets:['tʃ','m','',null],meaning:{label:'A garden image',phase:'Wood'}},{kind:'family',onsets:['k','dʒ'],meaning:{label:'A water image',phase:'Water'}}],q=(channel,occurrence,axis)=>({channel,occurrence,axis});
const state=xs=>xs.some(s=>['opposes','neutral','checked-absent','excluded'].includes(s))?'excluded':xs.every(s=>s==='supports'||s==='supported')?'supported':'unresolved';
const universal=xs=>xs.length&&xs.every(s=>s==='supported')?'supported':xs.length&&xs.every(s=>s==='excluded')?'excluded':'unresolved';
test('same name occurrence cannot borrow incompatible polarity/phase alternatives across axes',()=>{
 const review=reviewNamingParts(parts),m=prepare(b,parts),model=prepareMultiAxisProfileSensitivity(b).overview();
 assert.equal(m.status,'prepared-naming-direction-matrix');const roster=m.occurrences(),hypotheses=review.sounds.conditional.onsets;
 assert.ok(hypotheses.length>=2);assert.deepEqual(roster.sound[0].options,hypotheses.find(x=>x.index===0).phases);assert.equal(review.sounds.entries[0].phase,null);
 let comparisons=0,split=0,cross=0;
 for(const channel of ['sound','meaning'])for(const occurrence of roster[channel])for(const a of axes)for(const z of axes.filter(x=>x!==a)){
  const qs=[q(channel,occurrence.index,a),q(channel,occurrence.index,z)],r=m.query(qs);
  assert.equal(r.cellCount,model.rows.length*model.profiles.length);assert.equal(r.countsAreProbabilities,false);assert.equal(r.polaritySelected,false);assert.equal(r.namePhasesArePhysicalStems,false);
  for(const row of r.rows){const c=model.rows.find(x=>x.signature===row.signature).cells.find(x=>x.profile===row.profile),e=row.evidence[0];assert.equal(row.evidence.length,1);const refs=occurrence.options.flatMap(phase=>ps[phase].map(stem=>{const s=c.stems.find(x=>x.stem===stem);return [phase,stem,s.axes[a].state,s.axes[z].state];}));
   assert.deepEqual(e.options.map(x=>[x.phase,x.hypotheticalStem,...x.directions.map(y=>y.state)]),refs);
   const decisions=refs.map(x=>state(x.slice(2))),expected=occurrence.status==='neutral'?'excluded':universal(decisions);assert.equal(row.status,expected);if(new Set(decisions).size>1)split++;
   if(refs.some(x=>x[2]==='supports')&&refs.some(x=>x[3]==='supports')&&!refs.some(x=>x[2]==='supports'&&x[3]==='supports'))cross++;
   comparisons++;
  }
 }
 for(const row of m.query([q('sound',0,'thermal'),q('meaning',1,'moisture')]).rows)assert.equal(row.status,state(row.evidence.map(e=>e.status)));
 assert.equal(m.query([q('sound',0,'thermal'),q('sound',0,'thermal')]).status,'withheld');
 console.log({comparisons,split,cross});assert.ok(comparisons>1000&&split>0&&cross>0);
});
