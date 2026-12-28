import test from 'node:test';import assert from 'node:assert/strict';
import {prepareMultiAxisProfileSensitivity as prepare} from './multi-axis-profile-sensitivity.mjs';
import {prepareMultiAxisDirection as baseDirection} from './multi-axis-direction.mjs';
import {chart,natalClockCoverageFor} from './index.mjs';
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),axes=['thermal','moisture','structure','disease-remedy','mediation'],keys=['year','month','day','hour'];
const hidden={Ja:['Im',null,'Gye'],Chuk:['Gye','Sin','Gi'],In:['Mu','Byeong','Gap'],Myo:['Gap',null,'Eul'],Jin:['Eul','Gye','Mu'],Sa:['Mu','Gyeong','Byeong'],O:['Byeong','Gi','Jeong'],Mi:['Jeong','Eul','Gi'],Sin:['Mu','Im','Gyeong'],Yu:['Gyeong',null,'Sin'],Sul:['Sin','Jeong','Mu'],Hae:['Mu','Gap','Im']};
const profiles=[['ordered-roots-base',[1,2,3],[210,140,35]],['principal-emphasis',[1,2,4],[210,105,28]],['compact-middle-and-early',[1,1,3],[210,168,42]]];
const p=s=>Math.floor(stems.indexOf(s)/2),support=(d,s)=>[0,4].includes((p(s)-p(d)+5)%5),sign=(d,s)=>support(d,s)?1:-1;
const sig=c=>keys.map(k=>c[k].pillar).join('|'),base={zone:'Asia/Seoul',dayRule:'late-rat'},birth=(birthDate,birthTime='')=>({...base,birthDate,birthTime});
function oracle(c,profile){
 const [,weights,visible]=profile,d=c.day.stem,roots=keys.flatMap(k=>hidden[c[k].branch].filter(Boolean));
 const numerator=keys.reduce((n,k)=>{
  const parts=hidden[c[k].branch].map((s,i)=>({s,w:weights[i]})).filter(x=>x.s);
  return n+420*parts.reduce((sum,x)=>sum+sign(d,x.s)*x.w,0)/parts.reduce((sum,x)=>sum+x.w,0);
 },0)+keys.filter(k=>k!=='day').reduce((n,k)=>{const s=c[k].stem,w=roots.includes(s)?visible[0]:roots.some(x=>p(x)===p(s))?visible[1]:visible[2];return n+sign(d,s)*w;},0);
 return {numerator,middle:5*Math.abs(numerator)<2310,stemState:s=>5*Math.abs(numerator)<2310?'not-directional':(numerator<0)===support(d,s)?'supports':'opposes'};
}
const outcome=xs=>xs.includes('opposes')?'opposed':xs.every(x=>x==='supports')?'joint-support':xs.includes('withheld')||xs.includes('not-directional')?'unresolved':'not-joint';
test('exact whole-chart and fixed-weight axes cross independently without combining different cells',()=>{
 let rows=0,checks=0,queries=0,chartVaries=0,profileVaries=0,partialJoint=0,structuralChanges=0;
 for(const b of [birth('1994-03-18'),birth('1998-03-18'),birth('1980-01-18','10:10'),birth('2024-11-03'),birth('1994-12-18','10:10')]){
  const charts=b.birthTime?[chart(b).pillars]:natalClockCoverageFor(b).charts,m=prepare(b),got=m.overview(),baseRows=baseDirection(b).overview().rows;
  assert.deepEqual(got.profiles,profiles.map(x=>x[0]));assert.equal(got.rows.length,charts.length);assert.equal(got.scoreOrRank,null);
  const expected=charts.map((c,i)=>({signature:sig(c),cells:profiles.map(profile=>{const v=oracle(c,profile);return {profile:profile[0],v,stems:stems.map(s=>{const row=baseRows[i].stems.find(x=>x.stem===s);return {stem:s,states:axes.map(a=>a==='structure'?v.stemState(s):row.axes[a].state)};})};})}));
  for(const [i,a] of got.rows.entries()){
   const e=expected[i];assert.equal(a.signature,e.signature);
   for(const [j,cell] of a.cells.entries()){
    const w=e.cells[j];assert.equal(cell.profile,w.profile);for(const r of cell.stems){
     const s=w.stems.find(x=>x.stem===r.stem),old=baseRows[i].stems.find(x=>x.stem===r.stem);assert.equal(r.axes.structure.numerator,w.v.numerator);assert.equal(r.axes.structure.denominator,2310);assert.equal(r.axes.structure.middleBand,w.v.middle);assert.deepEqual(axes.map(a=>r.axes[a].state),s.states);assert.deepEqual(r.visible,old.visible);assert.deepEqual(r.hidden,old.hidden);checks++;
    }
   }
   for(const stem of stems)if(new Set(e.cells.map(c=>c.stems.find(s=>s.stem===stem).states[2])).size>1)structuralChanges++;
   rows++;
  }
  for(const stem of stems)for(let mask=1;mask<32;mask++){
   const requirements=axes.filter((_,i)=>mask>>i&1),indexes=axes.map((_,i)=>i).filter(i=>mask>>i&1),q=m.query({stem,requirements});
   const expectedRows=expected.map(r=>({signature:r.signature,cells:r.cells.map(c=>{const states=indexes.map(i=>c.stems.find(s=>s.stem===stem).states[i]);return {profile:c.profile,states,status:outcome(states)};})}));
   assert.deepEqual(q.rows,expectedRows);
   const all=expectedRows.filter(r=>r.cells.every(c=>c.status==='joint-support')).length,any=expectedRows.filter(r=>r.cells.some(c=>c.status==='joint-support')).length;
   assert.equal(q.allProfileJoint,all);assert.equal(q.anyProfileJoint,any);assert.deepEqual(q.fixedProfileAllCharts,profiles.map(x=>x[0]).filter(p=>expectedRows.every(r=>r.cells.find(c=>c.profile===p).status==='joint-support')));
   for(const r of q.byChart){const states=expectedRows.find(x=>x.signature===r.signature).cells.map(c=>c.status);assert.equal(r.state,new Set(states).size===1?'stable':'varies');assert.equal(Object.values(r.counts).reduce((n,x)=>n+x,0),3);if(r.state==='varies')profileVaries++;}
   for(const r of q.byProfile){const states=expectedRows.map(x=>x.cells.find(c=>c.profile===r.profile).status);assert.equal(r.state,new Set(states).size===1?'stable':'varies');assert.equal(Object.values(r.counts).reduce((n,x)=>n+x,0),expectedRows.length);if(r.state==='varies')chartVaries++;}
   if(any>all)partialJoint++;
   queries++;
  }
 }
 assert.ok(checks>1000&&queries>1000&&structuralChanges&&chartVaries&&profileVaries&&partialJoint);console.log({rows,checks,queries,structuralChanges,chartVaries,profileVaries,partialJoint});
});
test('no unverified axis or unresolved minute is promoted to support; outputs detached',()=>{
 assert.equal(prepare(birth('1994-04-05','09:31')).status,'withheld');const m=prepare(birth('1994-03-18')),q={stem:'Gap',requirements:['disease-remedy','mediation']},r=m.query(q);
 assert.equal(r.anyProfileJoint,0);assert.equal(r.allProfileJoint,0);assert.ok(r.rows.every(x=>x.cells.every(c=>c.status==='unresolved')));
 assert.equal(m.query({stem:'Gap',requirements:['structure','structure']}).status,'withheld');const a=m.overview();a.rows[0].cells[0].stems[0].axes.thermal.state='forged';assert.deepEqual(m.query(q),r);
});
