import test from 'node:test';import assert from 'node:assert/strict';
import {analyzeRelationship} from './relationship-analysis.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';
import {relationshipGroupGrounding as ground} from './relationship-group-grounding.mjs';
const birth=(birthDate,birthTime,dayRule='midnight')=>({birthDate,birthTime,zone:'Asia/Seoul',dayRule});
const a=birth('1998-03-18','10:10'),b=birth('1994-03-18','08:10');
const group=(v,d,phase='Wood',id='seasonal-meeting')=>v.byDirection[d].groups.find(x=>x.id===id&&x.phase===phase);
const source=(r,id)=>r.physicalSupport.find(x=>x.source===id),target=(s,id)=>s.contacts.find(x=>x.target===id);
test('same Wood meeting has a different visible stem and support when actual B month or B day provides center',()=>{
 const x=ground(analyzeRelationship(a,b)),g=group(x,'bWithA');assert.equal(g.routes.length,2);assert.equal(g.transformation,'not-determined');
 const [m,d]=g.routes;assert.deepEqual(m.members.map(x=>x.id),['b/month','b/hour','a/year']);assert.deepEqual(d.members.map(x=>x.id),['b/day','b/hour','a/year']);
 assert.deepEqual([source(m,'b/month').stem,source(m,'b/month').relationToGroup],['Jeong','group-generates-stem']);
 assert.deepEqual([source(d,'b/day').stem,source(d,'b/day').relationToGroup],['Gye','generates-group']);
 assert.deepEqual(m.contacts[0].pair,['b/month','b/hour']);assert.deepEqual(d.contacts[0].pair,['b/day','b/hour']);
 assert.equal(m.contacts[0].scope,'within-one-chart');assert.equal(d.contacts[0].scope,'within-one-chart');
 assert.deepEqual(m.contacts[0].rules,d.contacts[0].rules);assert.ok(!m.members.some(x=>x.id==='b/day'));assert.ok(!d.members.some(x=>x.id==='b/month'));
});
test('own Earth root and other-chart Earth correspondence stay physically separate in the cross-chart triplet',()=>{
 const x=ground(analyzeRelationship(a,b)),r=group(x,'aWithB').routes[0],s=source(r,'a/year');
 assert.deepEqual(r.members.map(x=>[x.id,x.role]),[['a/year','opening'],['a/month','center'],['b/hour','turning']]);
 assert.equal(target(s,'a/year').relation,'own-root');assert.ok(target(s,'a/year').witnesses.some(x=>x.kind==='exact-stem-root'&&x.id==='a/year/hidden/carryover'));
 assert.equal(target(s,'b/hour').relation,'counterpart-correspondence');assert.deepEqual(target(s,'b/hour').witnesses,[{id:'b/hour/hidden/principal',kind:'exact-stem-correspondence',stem:'Mu'}]);
 assert.deepEqual(target(s,'a/month'),{target:'a/month',relation:'own-root',status:'checked-absent',witnesses:[]});
 assert.deepEqual(r.contacts,[{pair:['a/month','b/hour'],scope:'cross-chart',roles:['center','turning'],signs:['Myo','Jin'],rules:[{id:'six-harm',category:'structural-relation'}]}]);
});
test('role directions and exact triplets mirror when people are swapped; temperature and source calculation are not modified',()=>{
 const raw=analyzeRelationship(a,b),saved=JSON.stringify(raw),x=ground(raw),z=ground(analyzeRelationship(b,a));assert.equal(JSON.stringify(raw),saved);
 const swappedStrings=x=>JSON.parse(JSON.stringify(x).replace(/\b([ab])\//g,(_,p)=>(p==='a'?'b':'a')+'/').replace(/"person":"([ab])"/g,(_,p)=>'"person":"'+(p==='a'?'b':'a')+'"'));
 assert.deepEqual(swappedStrings(x.byDirection.aWithB),z.byDirection.bWithA);assert.deepEqual(swappedStrings(x.byDirection.bWithA),z.byDirection.aWithB);
});
test('unknown base completeness keeps known triplet and an unconfirmed source cannot add a physical branch',()=>{
 const x=ground(analyzeRelationship({...a,birthTime:''},b));const g=group(x,'aWithB');assert.equal(g.status,'base-completeness-unknown');assert.ok(g.routes.every(r=>r.status==='observed-triplet'&&r.members.every(m=>m.id!=='a/hour')));
 const y=ground(analyzeRelationship(a,{...b,birthTime:''}));assert.equal(group(y,'aWithB'),undefined);assert.ok(y.byDirection.aWithB.unsettled.other.some(x=>x.position==='hour'));
});
test('malformed triplet cannot create roots and incomplete physical roster never becomes a checked absence',()=>{
 const raw=analyzeRelationship(a,b);raw.branchGroups.aWithB.groups[0].evidence.push({base:[{position:'year',sign:'In'},{position:'year',sign:'In'}],other:{position:'hour',sign:'Jin'}});
 delete raw.rootExposure.bWitnesses['hour/hidden/principal'];const r=group(ground(raw),'aWithB');
 assert.equal(r.routes[1].status,'withheld-invalid-triplet');assert.equal(r.routes[1].physicalSupport,null);
 assert.deepEqual(target(source(r.routes[0],'a/year'),'b/hour'),{target:'b/hour',relation:'counterpart-correspondence',status:'target-withheld',witnesses:null});
});
test('60 independent synthetic pairs reproduce physical triples and every scoped pair without additional unobserved memberships',()=>{
 const births=[a,b,{...a,birthTime:''},birth('1994-04-05','09:31'),birth('1994-03-18','','late-rat'),birth('1994-05-10','04:10')];let cases=0,trips=0;
 for(let i=0;i<births.length;i++)for(let j=0;j<births.length;j++)for(const lens of ['partners','communication']){if(i===j)continue;const raw=analyzeRelationship(births[i],births[j],lens),v=ground(raw);assert.deepEqual(raw.branchGroupGrounding,v);cases++;
 for(const [dir,[base,other]] of Object.entries({aWithB:['a','b'],bWithA:['b','a']}))for(const g of v.byDirection[dir].groups){const original=raw.branchGroups[dir].groups.find(z=>z.id===g.id&&z.signs.join('/')===g.signs.join('/'));assert.equal(g.routes.length,original.evidence.length);
  for(const [k,r] of g.routes.entries()){trips++;assert.equal(r.status,'observed-triplet');const orig=original.evidence[k];assert.deepEqual(r.members.map(m=>[m.person,m.position,m.sign]),[...orig.base.map(x=>[base,x.position,x.sign]),[other,orig.other.position,orig.other.sign]]);
   for(const m of r.members)assert.equal(raw.rootExposure[m.person+'Witnesses'][m.position+'/branch'].branch,m.sign);
   for(const p of r.contacts)assert.deepEqual(p.rules,natalInteractionRulesFor('branch',...p.signs).map(x=>({id:x.id,category:x.category})));
   const selected=new Set(r.members.map(m=>m.id));const outside=[base,other].flatMap(person=>['year','month','day','hour'].map(position=>({person,position,id:person+'/'+position,branch:raw.rootExposure[person+'Witnesses'][position+'/branch']?.branch}))).filter(m=>!selected.has(m.id));
   const seen=[];for(const m of r.members)for(const o of outside){if(!o.branch)continue;const rules=natalInteractionRulesFor('branch',m.sign,o.branch).map(q=>({id:q.id,category:q.category}));if(rules.length)seen.push({selected:m.id,outside:o.id,scope:m.person===o.person?'within-one-chart':'cross-chart',selectedRole:m.role,signs:[m.sign,o.branch],rules});}
   assert.deepEqual(r.surroundingContacts.rows,seen);assert.deepEqual(r.surroundingContacts.withheldOutside,outside.filter(x=>!x.branch).map(x=>x.id));
   for(const s of r.physicalSupport)for(const c of s.contacts){if(c.witnesses)for(const w of c.witnesses){assert.ok(w.id.startsWith(c.target+'/hidden/'));assert.ok(c.relation==='own-root'?w.kind.includes('root')||w.kind==='resource-support':w.kind.endsWith('-correspondence'));}}
  }
 }
 }
 assert.equal(cases,60);assert.ok(trips>20);
});
test('the same Wood group preserves two different actual natal seasons and never treats a masked Month as the nominal one',()=>{
 const c=birth('1994-05-10','04:10'),x=ground(analyzeRelationship(b,c)),g=group(x,'aWithB');assert.deepEqual(g.season,{base:{status:'checked',sign:'Myo',monthPhase:'Wood',state:'wang'},other:{status:'checked',sign:'Sa',monthPhase:'Fire',state:'hyu'}});
 assert.deepEqual(g.routes[0].members.map(x=>x.id),['a/month','a/hour','b/hour']);
 const w=ground(analyzeRelationship(birth('1994-02-04','16:10'),birth('1994-04-05','09:31'))),metal=group(w,'aWithB','Metal');
 assert.deepEqual(metal.season.other,{status:'withheld',sign:null,monthPhase:null,state:null});assert.equal(metal.season.base.state,'su');
 assert.deepEqual(metal.routes.map(r=>r.members.map(m=>[m.id,m.role])),[[['a/year','turning'],['a/hour','opening'],['b/day','center']],[['a/day','center'],['a/hour','opening'],['b/year','turning']]]);
 assert.ok(metal.routes.every(r=>r.members.every(m=>m.id!=='b/month')));
});
test('a reversed duplicate base pair in the same exact triplet is withheld rather than counted twice',()=>{
 const r=analyzeRelationship(a,b),g=r.branchGroups.aWithB.groups[0],e=g.evidence[0];g.evidence.push({...e,base:[...e.base].reverse()});const x=group(ground(r),'aWithB');
 assert.equal(x.routes[0].status,'observed-triplet');assert.deepEqual(x.routes[1],{status:'withheld-duplicate-triplet',members:null,contacts:null,physicalSupport:null,surroundingContacts:null});
});

test('both Wood meeting alternatives retain the contributing opening branch clash and punishment with an outside position, without making it a member',()=>{
 const x=group(ground(analyzeRelationship(b,birth('1994-05-10','04:10'))),'aWithB');assert.equal(x.routes.length,2);
 for(const r of x.routes){const c=r.surroundingContacts.rows.find(x=>x.selected==='b/hour'&&x.outside==='b/day');assert.deepEqual(c,{selected:'b/hour',outside:'b/day',scope:'within-one-chart',selectedRole:'opening',signs:['In','Sin'],rules:[{id:'six-clash',category:'structural-relation'},{id:'punishment-pair',category:'structural-relation'}]});assert.ok(!r.members.some(x=>x.id==='b/day'));assert.ok(!r.contacts.some(x=>x.pair.includes('b/day')));}
 const u=group(ground(analyzeRelationship({...a,birthTime:''},b)),'aWithB');assert.ok(u.routes.every(r=>r.surroundingContacts.withheldOutside.includes('a/hour')&&!r.surroundingContacts.rows.some(x=>x.outside==='a/hour')));
});
