import test from 'node:test';
import assert from 'node:assert/strict';
import {NATAL_INTERACTION_RULES} from './natal-interactions.mjs';
import {minimumObservedBranchRoutes} from './timing-branch-routes.mjs';

const signs=['Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae'];
const positions=['year','month','day','hour'];
const levels=['daeun','seun','wolun','ilun'];
const triples=NATAL_INTERACTION_RULES.filter(r=>r.kind==='branch'&&r.category==='structural-relation'&&r.signs.length===3);
const key=(x)=>JSON.stringify([x.id,x.signs.toSorted()]);
const chart=(a,b,c,d)=>Object.fromEntries([a,b,c,d].map((branch,i)=>[positions[i],{branch}]));
const normalized=(out)=>out.groups.map(g=>[key(g),g.patterns.map(p=>JSON.stringify([p.status,p.routes.map(route=>route.map(r=>r.level).sort().join('/')).sort()])).sort()]).sort();

function brute(known,candidates,observed){
 const fixed=new Set(known.map(k=>k.sign));
 const seen=new Set(Object.values(observed));
 return triples.filter(group=>group.signs.some(s=>fixed.has(s))&&group.signs.some(s=>!fixed.has(s)&&seen.has(s))&&candidates.some(c=>{
   const branches=new Set(Object.values(c).map(x=>x.branch));
   return group.signs.every(s=>branches.has(s)||seen.has(s));
 })).map(group=>{
   const outcomes=new Set();
   for(const c of candidates){
     const natal=new Set(Object.values(c).map(x=>x.branch));
     const active=levels.filter(l=>observed[l]);
     const subsets=Array.from({length:1<<active.length},(_,mask)=>active.filter((_,i)=>(mask & (1<<i))!==0));
     const sufficient=subsets.filter(subset=>group.signs.every(s=>natal.has(s)||subset.some(l=>observed[l]===s)));
     const minimal=sufficient.filter(subset=>!sufficient.some(smaller=>smaller.length<subset.length&&smaller.every(l=>subset.includes(l))));
     const status=minimal.length===0?'not-established':minimal[0].length===0?'already-natal':'observed-routes';
     outcomes.add(JSON.stringify([status,minimal.map(subset=>[...subset].sort().join('/')).sort()]));
   }
   return [key(group),[...outcomes].sort()];
 }).sort();
}

test('all checked branches match an independent brute-force subset search; candidate order adds no route',()=>{
 assert.ok(triples.length>4);
 for(let a=0;a<12;a++)for(let b=0;b<12;b++)for(let c=0;c<12;c++){
   const at=i=>signs[(i+12)%12];
   const known=[{position:'year',sign:at(a)},{position:'month',sign:at(b)}];
   const candidates=[chart(at(a),at(b),at(c),at(a+b+1)),chart(at(a),at(b),at(c),at(b+c+3))];
   const observed={...(a%2?{daeun:at(a+c)}:{}),seun:at(b+c),wolun:at(c+a),...(b%3?{ilun:at(a+b)}:{})};
   const expected=brute(known,candidates,observed);
   assert.deepEqual(normalized(minimumObservedBranchRoutes(known,candidates,observed)),expected,[a,b,c].join('/'));
   assert.deepEqual(normalized(minimumObservedBranchRoutes(known,[...candidates].reverse().concat(candidates[0]),observed)),expected,[a,b,c,'order'].join('/'));
 }
});