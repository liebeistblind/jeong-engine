import test from 'node:test';import assert from 'node:assert/strict';
import {prepareKoreanNameNatalEvidence as prepare} from './korean-name-natal-contact.mjs';
import {chart,natalClockCoverageFor,hiddenStemsFor} from './index.mjs';
const positions=['year','month','day','hour'],phases=['Wood','Fire','Earth','Metal','Water'];
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const stemPhase=s=>phases[stems.indexOf(s)>>1],branchPhase=b=>['Water','Earth','Wood','Wood','Earth','Fire','Fire','Earth','Metal','Metal','Earth','Water'][branches.indexOf(b)];
const names=[{part:'family',text:'김'},{part:'given',text:'단민서아'}],phase=i=>phases[i],sig=p=>positions.map(k=>p[k].pillar).join('|');
const kinds=['visible-stem','visible-branch','hidden','exact-rooted-stem','same-phase-rooted-stem','exact-exposed-hidden','same-phase-exposed-hidden'];
function oracle(p,q){
 const target=phase(q.rowIndex),ps=positions.filter(x=>q.position==='any'||x===q.position),h=Object.fromEntries(positions.map(x=>[x,hiddenStemsFor(p[x].branch)])),all=positions.flatMap(x=>h[x].map(s=>({id:x+'/hidden/'+s.role,stem:s.stem})));
 function witnesses(pos){
  const st=p[pos].stem,br=p[pos].branch,root=stemPhase(st)===target,hidden=h[pos].filter(s=>stemPhase(s.stem)===target);
  if(q.kind==='visible-stem')return root?[{id:pos+'/stem',links:[]}]:[];
  if(q.kind==='visible-branch')return branchPhase(br)===target?[{id:pos+'/branch',links:[]}]:[];
  if(q.kind==='hidden')return hidden.map(s=>({id:pos+'/hidden/'+s.role,links:[]}));
  const exact=q.kind.startsWith('exact-'),matches=(a,b)=>exact?a===b:a!==b&&stemPhase(a)===stemPhase(b);
  if(q.kind.endsWith('rooted-stem')){const ids=all.filter(x=>matches(st,x.stem)).map(x=>x.id);return root&&ids.length?[{id:pos+'/stem',links:ids}]:[];}
  return hidden.flatMap(s=>{const links=positions.filter(x=>x!=='day'&&matches(s.stem,p[x].stem)).map(x=>x+'/stem');return links.length?[{id:pos+'/hidden/'+s.role,links}]:[];});
 }
 return ps.flatMap(witnesses);
}
const qs=[];for(let i=0;i<5;i++)for(const kind of kinds)for(const position of ['any',...positions])qs.push({rowIndex:i,kind,position});
const b={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'};
const fixtures=[{...b,birthTime:'10:10'},{...b,birthDate:'1994-04-05'},b,{...b,birthDate:'2000-01-01',birthLongitude:127.47},{...b,birthDate:'1988-07-01'}];
test('name syllable evidence uses the same complete candidate, actual exact roots, polarity-opposite roots and non-day exposures independently',()=>{
 let single=0,joint=0,conflicts=0,varying=0,example=null;
 const normalize=x=>x.map(v=>({id:v.id,links:[...v.links].sort()})).sort((a,b)=>a.id.localeCompare(b.id));
 for(const birth of fixtures){
  const view=prepare(birth,names),charts=birth.birthTime?[chart(birth).pillars]:natalClockCoverageFor(birth).charts;
  assert.equal(view.status,'prepared-korean-orthographic-natal-evidence');assert.equal(view.coverage,charts.length);assert.deepEqual(view.orthographicName().rows.map(r=>r.phase),phases);
  const columns=qs.map(q=>{const actual=view.query([q]);assert.equal(actual.status,'korean-orthographic-natal-evidence-only');const exp=charts.map(c=>oracle(c,q));actual.rows.forEach((r,i)=>{assert.equal(r.signature,sig(charts[i]));assert.deepEqual(normalize(r.evidence[0]),normalize(exp[i]));assert.equal(r.joint,!!exp[i].length);const ids=[...new Set(exp[i].flatMap(w=>[w.id,...w.links]))];assert.deepEqual(Object.keys(r.physicalWitnesses).sort(),ids.sort());for(const id of ids){const [pos,axis,role]=id.split('/'),w=r.physicalWitnesses[id],c=charts[i][pos];assert.equal(w.position,pos);assert.equal(w.axis,axis);if(axis==='stem')assert.equal(w.stem,c.stem);else if(axis==='branch')assert.equal(w.branch,c.branch);else{const h=hiddenStemsFor(c.branch).find(x=>x.role===role);assert.equal(w.stem,h.stem);assert.equal(w.branch,c.branch);}}});if(actual.joint>0&&actual.joint<charts.length)varying++;single+=charts.length;return exp.map(r=>r.length>0);});
  const pairs=[];for(let i=0;i<qs.length;i++)for(let j=i+1;j<qs.length;j++)if((i+j)%11===0)pairs.push([i,j]);pairs.push([0,18,70],[33,62,104,157]);
  for(const ids of pairs){const a=view.query(ids.map(i=>qs[i])),exp=charts.map((_,i)=>ids.every(k=>columns[k][i]));assert.deepEqual(a.rows.map(r=>r.joint),exp);assert.equal(a.joint,exp.filter(Boolean).length);if(a.minimalConflict){assert.equal(a.joint,0);assert.ok(a.individual.every(n=>n>0));const x=a.minimalConflict.map(i=>ids[i-1]);assert.ok(!charts.some((_,i)=>x.every(k=>columns[k][i])));conflicts++;example??={birth:birth.birthDate,questions:ids.map(i=>qs[i]),individual:a.individual,conflict:a.minimalConflict};}joint+=charts.length;}
 }
 assert.ok(single&&joint&&varying&&conflicts);console.log(JSON.stringify({single,joint,varying,conflicts,example}));
});
test('no fixed time at a recorded solar boundary, no name-meaning or mixed script substitution',()=>{
 assert.equal(prepare({...b,birthDate:'1994-04-05',birthTime:'09:31'},names).status,'withheld');
 const v=prepare(b,[{part:'given',text:'아A민'}]),q={rowIndex:1,kind:'hidden',position:'any'};assert.equal(v.query([q]).status,'withheld');
 const r=v.query([{...q,rowIndex:0}]);assert.equal(r.countsAreProbabilities,false);assert.equal(r.actualEffect,'not-established');const c=structuredClone(r);r.rows[0].individual[0]=false;r.rows[0].signature='invalid';assert.deepEqual(v.query([{...q,rowIndex:0}]),c);
});
