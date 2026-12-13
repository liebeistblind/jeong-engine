import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,natalInteractionRulesFor as lookup,NATAL_INTERACTION_RULES} from './index.mjs';
import {natalInteractionsForChart as scan} from './natal-interactions.mjs';
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const ids=(kind,...signs)=>lookup(kind,...signs).map(r=>r.id).sort();

test('exhaustive ordered pairs match independent cycle identities for harmony, clash, harm, break and stems',()=>{
 for(let a=0;a<12;a++)for(let b=0;b<12;b++){
  const row=ids('branch',branches[a],branches[b]),rev=ids('branch',branches[b],branches[a]);
  const checks={'six-harmony':(a+b)%12===1,'six-clash':(a+6)%12===b,'six-harm':(a+b)%12===7,
   'six-break':(a+(a%2?3:9))%12===b,'self-punishment':a===b&&[4,6,9,11].includes(a),
   'mutual-punishment':[a,b].sort((x,y)=>x-y).join(',')==='0,3',
   'punishment-pair':a!==b&&[[2,5,8],[1,7,10]].some(g=>g.includes(a)&&g.includes(b)),
   'half-combination':a!==b&&a%4===b%4&&[a,b].some(n=>[0,3,6,9].includes(n))};
  for(const [id,expected] of Object.entries(checks))assert.equal(row.includes(id),expected,[id,a,b].join(':'));
  assert.deepEqual(row,rev);
 }
 for(let a=0;a<10;a++)for(let b=0;b<10;b++){
  const row=ids('stem',stems[a],stems[b]);
  assert.equal(row.includes('stem-combination'),Math.abs(a-b)===5);
  assert.equal(row.includes('stem-clash'),Math.abs(a-b)===6);
 }
});
test('all ordered branch triples distinguish full groups, partial groups and repeated signs',()=>{
 const expectedSeason=['In Myo Jin','Sa O Mi','Sin Yu Sul','Hae Ja Chuk'].map(x=>x.split(' ').sort().join(' '));
 const expectPunish=['In Sa Sin','Chuk Sul Mi'].map(x=>x.split(' ').sort().join(' '));
 for(let a=0;a<12;a++)for(let b=0;b<12;b++)for(let c=0;c<12;c++){
  const signs=[branches[a],branches[b],branches[c]],row=ids('branch',...signs), key=[...signs].sort().join(' ');
  assert.equal(row.includes('three-harmony'),new Set(signs).size===3&&a%4===b%4&&a%4===c%4);
  assert.equal(row.includes('seasonal-meeting'),expectedSeason.includes(key));
  assert.equal(row.includes('punishment-trio'),expectPunish.includes(key));
 }
 assert.deepEqual(ids('branch','Sa','Sin'),['punishment-pair','six-break','six-harmony']);
 assert.deepEqual(ids('branch','In','Hae'),['six-break','six-harmony']);
 assert.deepEqual(ids('branch','In','Sul'),[]);
 assert.deepEqual(ids('branch','Ja','Myo'),['mutual-punishment']);
 assert.equal(NATAL_INTERACTION_RULES.length,84);
});
test('natal detector retains positions and adjacency, does not infer effects, withholds missing data',()=>{
 const p=(stem,branch)=>({stem,branch});
 const x=scan({year:p('Gap','Sin'),month:p('Gap','In'),day:p('Gi','Sa'),hour:null});
 assert.deepEqual(x.unknownPositions,['hour']);
 const pair=x.events.filter(e=>e.kind==='branch'&&e.participants.map(p=>p.position).join(' ')==='year day');
 assert.deepEqual(pair.map(e=>e.id).sort(),['punishment-pair','six-break','six-harmony']);
 assert.ok(pair.every(e=>!e.adjacent&&e.status==='detected-only'));
 assert.ok(x.events.some(e=>e.id==='punishment-trio'&&e.adjacent));
 assert.equal(x.events.filter(e=>e.id==='stem-combination').length,2);
 const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const known=chart(input),unknown=chart({...input,birthTime:''});
 assert.ok(known.natalInteractions.events.some(e=>e.id==='six-harmony'));
 assert.deepEqual(unknown.natalInteractions.unknownPositions,['hour']);
 assert.equal(chart({...input,birthDate:'2024-02-04',birthTime:''}).natalInteractions,null);
});

test('Wonjin and Gwimun keep their six separate pairs and coexist with Six Harm',()=>{
 const w=['Ja Mi','Chuk O','In Yu','Myo Sin','Jin Hae','Sa Sul'];
 const g=['Ja Yu','Chuk O','In Mi','Myo Sin','Jin Hae','Sa Sul'];
 const match=(a,b,list)=>list.includes(a+' '+b)||list.includes(b+' '+a);
 for(const a of branches)for(const b of branches){
  const row=lookup('branch',a,b);
  assert.equal(row.some(r=>r.id==='wonjin'),match(a,b,w));
  assert.equal(row.some(r=>r.id==='gwimun'),match(a,b,g));
  assert.ok(row.filter(r=>['wonjin','gwimun'].includes(r.id)).every(r=>r.category==='symbolic-marker'));
 }
 assert.equal(w.filter(p=>g.includes(p)).length,4);
 assert.deepEqual(ids('branch','Chuk','O'),['gwimun','six-harm','wonjin']);
});

test('named hidden combinations derive evidence from the current hidden-stem roster',()=>{
 const x=scan({year:{stem:'Gap',branch:'In'},month:{stem:'Jeong',branch:'Chuk'},day:{stem:'Gye',branch:'Myo'},hour:null});
 const candidate=x.events.find(e=>e.id==='hidden-combination');
 assert.deepEqual(candidate.hiddenEvidence.map(r=>r.participants.map(p=>p.sign).join(' ')).sort(),['Byeong Sin','Gap Gi','Mu Gye']);
 assert.ok(candidate.hiddenEvidence.every(r=>r.participants.map(p=>p.position).join(' ')==='year month'));
 const pairs=['In Chuk','Ja Sul','O Hae','Myo Sin','In Mi'];
 for(const a of branches)for(const b of branches){
  assert.equal(ids('branch',a,b).includes('hidden-combination'),pairs.includes(a+' '+b)||pairs.includes(b+' '+a));
 }
});

test('nets are exact pair lookups; Three Wonders uses distinct stems and does not require order',()=>{
 for(const a of branches)for(const b of branches){
  const row=ids('branch',a,b),pair=[a,b].sort().join(' ');
  assert.equal(row.includes('heavenly-net'),pair==='Hae Sul');
  assert.equal(row.includes('earthly-net'),pair==='Jin Sa');
 }
 const expected={'Gap Gyeong Mu':'three-wonders-heaven','Gye Im Sin':'three-wonders-human','Byeong Eul Jeong':'three-wonders-earth'};
 for(const a of stems)for(const b of stems)for(const c of stems){
  const key=[a,b,c].sort().join(' ');
  assert.deepEqual(ids('stem',a,b,c),Object.hasOwn(expected,key)?[expected[key]]:[]);
 }
 const x=scan({year:{stem:'Gyeong',branch:'Jin'},month:{stem:'Mu',branch:'Sa'},day:{stem:'Gap',branch:'Jin'},hour:null});
 const ev=x.events.find(e=>e.id==='three-wonders-heaven');
 assert.deepEqual(ev.participants.map(p=>p.position),['year','month','day']);
 assert.deepEqual(ev.signs,['Gap','Mu','Gyeong']);
 assert.equal(ev.status,'detected-only');
 assert.ok(x.events.some(e=>e.id==='earthly-net'));
 assert.equal(scan({year:{stem:'Gyeong',branch:'Jin'},month:{stem:'Mu',branch:'Sa'},day:null,hour:null}).events.some(e=>e.id==='three-wonders-heaven'),false);
});
