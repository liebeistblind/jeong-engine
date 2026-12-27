import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRelationshipVoidContacts as prepare} from './relationship-haegong-evidence.mjs';
import {chart,natalClockCoverageFor} from './index.mjs';
const people=['A','B'],positions=['year','month','day','hour'],roster=people.flatMap(p=>positions.map(k=>p+'/'+k));
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const code=s=>s.split(' ').map(x=>branches.indexOf(x)).sort((a,b)=>a-b).join(',');
const defs={harmony:['Ja Chuk','In Hae','Myo Sul','Jin Yu','Sa Sin','O Mi','Sin Ja Jin','Hae Myo Mi','In O Sul','Sa Yu Chuk','In Myo Jin','Sa O Mi','Sin Yu Sul','Hae Ja Chuk'],clash:['Ja O','Chuk Mi','In Sin','Myo Yu','Jin Sul','Sa Hae'],punishment:['Ja Myo','Jin Jin','O O','Yu Yu','Hae Hae','In Sa Sin','Chuk Sul Mi']};
const rules=Object.fromEntries(Object.entries(defs).map(([f,v])=>[f,new Set(v.map(code))]));
const noble={Gap:['Chuk','Mi'],Mu:['Chuk','Mi'],Gyeong:['Chuk','Mi'],Eul:['Ja','Sin'],Gi:['Ja','Sin'],Byeong:['Hae','Yu'],Jeong:['Hae','Yu'],Sin:['In','O'],Im:['Myo','Sa'],Gye:['Myo','Sa']};
function oracle(pair,q){
 const owner=pair[q.owner],reference=owner[q.anchor],i=stems.indexOf(reference.stem),j=branches.indexOf(reference.branch),block=(j+12-i)%12;
 const voidPair=[branches[(block+10)%12],branches[(block+11)%12]],target=q.owner+'/'+q.target,branch=owner[q.target].branch;
 if(!voidPair.includes(branch))return {matchedVoid:false,voidPair,hit:false};
 const signs=Object.fromEntries(roster.map(s=>{const [p,k]=s.split('/');return [s,pair[p][k].branch];}));let hit=false;
 for(let mask=1;mask<256;mask++){
  const slots=roster.filter((_,n)=>mask>>n&1);if(!slots.includes(target)||slots.length>3)continue;
  const across=slots.some(s=>!s.startsWith(q.owner+'/'));if(q.scope==='own'&&across||q.scope==='cross'&&!across)continue;
  if(q.family==='noble'){if(slots.length===1&&noble[owner.day.stem].includes(branch))hit=true;continue;}
  if(slots.length>=2&&rules[q.family].has(code(slots.map(s=>signs[s]).join(' '))))hit=true;
 }
 return {matchedVoid:true,voidPair,hit};
}
const b={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'};
const a={...b,birthDate:'1994-02-17',birthTime:'16:10'},c={...b,birthDate:'1994-04-05'},other={...b,birthDate:'2000-01-01',birthTime:'12:10'};
const fs=[[a,other],[a,c],[b,c],[{...b,birthDate:'2000-03-01'},b]];
const qs=[];
for(const owner of people)for(const anchor of ['year','day'])for(const target of ['hour','month'])for(const [scope,family] of [['own','harmony'],['cross','harmony'],['cross','clash'],['cross','punishment'],['combined','noble'],['cross','noble']])qs.push({owner,anchor,target,scope,family});
const key=p=>positions.map(k=>p[k].pillar).join('|');
const charts=b=>b.birthTime?[chart(b).pillars]:natalClockCoverageFor(b).charts;
test('owner-specific anchors, scope and complete physical contacts agree with independent subset enumeration across real whole-chart pairs',()=>{
 let checks=0,crossPositive=0,ownPositive=0,dual=0,jointChecks=0,conflicts=0,positive=null,contradiction=null;
 for(const [A,B] of fs){
  const p=prepare(A,B);assert.equal(p.status,'prepared-relationship-evidence');const as=charts(A),bs=charts(B),pairs=as.flatMap(A=>bs.map(B=>({A,B,a:key(A),b:key(B)})));assert.equal(p.candidatePairs,pairs.length);
  const columns=qs.map(q=>{const v=p.query([q]);assert.equal(v.status,'relationship-void-contact-evidence-only');assert.equal(v.rows.length,pairs.length);assert.equal(v.countsAreProbabilities,false);const expected=pairs.map(pair=>oracle(pair,q));
   for(const [i,row] of v.rows.entries()){
    assert.equal(row.a,pairs[i].a);assert.equal(row.b,pairs[i].b);const e=expected[i];assert.equal(row.individual[0],e.hit);assert.equal(row.evidence[0].matchedVoid,e.matchedVoid);assert.deepEqual(row.evidence[0].voidPair,e.voidPair);
    for(const w of row.evidence[0].witnesses){assert.ok(w.positions.includes(q.owner+'/'+q.target));assert.equal(new Set(w.positions).size,w.positions.length);if(q.scope==='own')assert.ok(w.positions.every(s=>s.startsWith(q.owner+'/')));if(q.scope==='cross')assert.ok(w.positions.some(s=>!s.startsWith(q.owner+'/')));if(w.id==='cheoneul')assert.equal(w.referenceOwner,q.owner);}
    if(e.hit&&q.scope==='cross')crossPositive++;if(e.hit&&q.scope==='own')ownPositive++;if(e.matchedVoid&&q.family==='noble'&&q.scope==='cross')assert.equal(e.hit,false);
    checks++;
   }return expected.map(x=>x.hit);
  });
  const chosen=[];for(let i=0;i<qs.length;i++)for(let j=i+1;j<qs.length;j++)if((i+j)%4===0)chosen.push([i,j]);chosen.push([0,5,17],[12,21,27,41]);
  for(const ids of chosen){
   const x=p.query(ids.map(i=>qs[i])),expected=pairs.map((_,i)=>ids.every(k=>columns[k][i]));assert.deepEqual(x.rows.map(r=>r.joint),expected);assert.equal(x.joint,expected.filter(Boolean).length);
   if(x.joint&&new Set(ids.map(i=>qs[i].owner)).size===2){dual++;positive??={a:A.birthDate,b:B.birthDate,questions:ids.map(i=>qs[i]),joint:x.joint};}
   if(x.minimalConflict){assert.equal(x.joint,0);assert.ok(x.individual.every(n=>n>0));const sub=x.minimalConflict.map(j=>ids[j-1]);assert.ok(!pairs.some((_,i)=>sub.every(k=>columns[k][i])));conflicts++;contradiction??={a:A.birthDate,b:B.birthDate,questions:ids.map(i=>qs[i]),counts:x.individual,conflict:x.minimalConflict};}
   jointChecks+=pairs.length;
  }
 }
 assert.ok(crossPositive&&ownPositive&&dual&&conflicts);console.log(JSON.stringify({checks,jointChecks,crossPositive,ownPositive,dual,conflicts,positive,contradiction}));
});
test('A/B mirror, owner Day-stem Noble remains own-scoped, and input uncertainty is not guessed',()=>{
 const x=prepare(b,c),y=prepare(c,b),q=[{owner:'A',anchor:'day',target:'hour',scope:'cross',family:'clash'},{owner:'B',anchor:'year',target:'hour',scope:'combined',family:'harmony'}],mirror=q.map(a=>({...a,owner:a.owner==='A'?'B':'A'}));
 const a=x.query(q),z=y.query(mirror);assert.equal(a.joint,z.joint);const map=new Map(z.rows.map(r=>[r.b+'#'+r.a,r]));for(const r of a.rows){const n=map.get(r.a+'#'+r.b);assert.deepEqual(r.individual,n.individual);assert.equal(r.joint,n.joint);}
 const noble=x.query([{owner:'A',anchor:'day',target:'hour',scope:'cross',family:'noble'}]);assert.equal(noble.joint,0);assert.equal(x.query([q[0],q[0]]).status,'withheld');assert.equal(x.query([]).status,'withheld');
 const old=structuredClone(a);a.rows[0].evidence[0].voidPair.push('bad');assert.deepEqual(x.query(q),old);
 assert.equal(prepare({...b,birthDate:'1994-04-05',birthTime:'09:31'},c).status,'withheld');
});
