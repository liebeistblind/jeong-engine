import test from 'node:test';import assert from 'node:assert/strict';
import {prepareUnknownClockPatternTiming as prep,readUnknownClockPatternTimingCell as read,compareUnknownClockPatternTimingEndpoints as compare} from './pattern-unknown-clock-timing.mjs';
import {prepareRecordedMinutePatternTiming} from './pattern-recorded-minute-timing.mjs';
import {preparePatternContactReserve as reserve} from './pattern-contact-reserve.mjs';
import {prepareTimingDirectionMatrix as timing} from './timing-direction-matrix.mjs';
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),names=['same-phase','generates','controls','controlled-by','generated-by'],ph=s=>Math.floor(stems.indexOf(s)/2),states=['supported','excluded','unresolved'];
const base={zone:'Asia/Seoul',dayRule:'midnight',birthTime:''},birth={...base,birthDate:'1991-10-13'},observation={zone:'Asia/Seoul',date:'2024-01-01',time:'12:00'},profile='ordered-roots-base';
const q={from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'any-allocation',externalRoots:false,level:'ilun',slot:'visible',match:'source',relation:'controls',axes:['structure']};
test('unknown clock preserves every natal candidate while withholding unknown Daeun',()=>{
 const m=prep(birth,observation,{direction:'forward'}),out=m.query({profile,requirements:[q]});assert.equal(out.status,'checked-unknown-clock-pattern-timing');assert.deepEqual(out.joint,{supported:12,excluded:0,unresolved:0});
 const d={...q,level:'daeun',relation:'same-phase',axes:['thermal']},u=m.query({profile,requirements:[q,d]});assert.deepEqual(u.joint,{supported:0,excluded:0,unresolved:12});assert.ok(u.rows.every(r=>r.parts[1].incoming.coverage==='withheld'));assert.equal(out.selectedBirthSecond,null);
 const known=prepareRecordedMinutePatternTiming({...birth,birthTime:'00:10'},observation,{direction:'forward'}).query({profile,requirements:[q]});assert.equal(known.joint.supported.totalMs,60000);const same=out.rows.find(x=>x.signature===known.rows[0].signature);
 assert.deepEqual(same.parts,known.rows[0].parts);
 assert.equal(prep({...birth,birthTime:'00:10'},observation).status,'withheld');
 console.log({unknownCount:12,calendarSupported:12,daeunUnresolved:12,knownChartSameEvidence:true});
});
test('independent chart-profile/observed-slot oracle, explicit capacity and axis predicates across unknown-time candidates',()=>{
 const births=[birth,...Array.from({length:12},(_,i)=>({...base,birthDate:'1994-'+String(i+1).padStart(2,'0')+'-18'}))],observations=[observation,{...observation,date:'2027-02-04'}];
 let queries=0,cells=0,counts={supported:0,excluded:0,unresolved:0};
 for(const b of births){const a=reserve(b),view=a.overview(),pairs=[...new Map(view.rows.flatMap(r=>r.pairs.filter(p=>p.relation==='generation')).map(p=>[p.from+'/'+p.to,[p.from,p.to]])).values()];if(!pairs.length)pairs.push([q.from,q.to]);
  for(const obs of observations){
   const m=prep(b,obs,{direction:'forward'}),t=timing(b,obs,{direction:'forward'});assert.equal(m.status,'prepared-unknown-clock-pattern-timing');
   for(const [from,to] of pairs)for(const profile of ['ordered-roots-base','principal-emphasis','compact-middle-and-early'])for(const level of ['daeun','seun','wolun','ilun'])for(const [i,slot] of ['visible','carryover','intermediate','principal'].entries()){
    const r={...q,from,to,level,slot,axes:i%2?['thermal','structure']:['moisture'],mode:i%2?'all':'direct',requireReserve:i===0?'ignore':i===1?'any-allocation':'all-allocations',externalRoots:i===3,relation:names[(i+1)%5],match:i%2?'source':'target'};
    const out=m.query({profile,requirements:[r]}),e=t.query(r.axes.map(axis=>({level,slot,axis}))),res=a.query({mode:r.mode,from,to,externalRoots:r.externalRoots});assert.equal(out.status,'checked-unknown-clock-pattern-timing');assert.equal(out.rows.length,view.rows.length);queries++;
    const total={supported:0,excluded:0,unresolved:0};for(const row of out.rows){
     const raw=view.rows.find(x=>x.signature===row.signature),cover=res.rows.find(x=>x.signature===row.signature),source=e.rows.find(x=>x.signature===row.signature&&x.profile===profile),first=source.evidence[0],candidate=raw.candidates.find(x=>x.category===(r.match==='source'?r.from:r.to)),basis=cover.observedGeneration,capacity=r.requireReserve==='ignore'||r.requireReserve==='any-allocation'&&cover.joint>0||r.requireReserve==='all-allocations'&&cover.joint===cover.allocationCount;
     let expected='excluded';if(basis&&capacity&&candidate){if(first.coverage==='withheld')expected='unresolved';else if(first.coverage==='checked'&&names[(ph(candidate.stem)-ph(first.stem)+5)%5]===r.relation){const a=source.evidence.map(x=>x.state);expected=a.some(s=>['opposes','neutral','inactive','checked-absent'].includes(s))?'excluded':a.every(s=>s==='supports')?'supported':'unresolved';}}
     assert.equal(row.state,expected);counts[expected]++;total[expected]++;cells++;
    }assert.deepEqual(out.joint,total);
   }
  }
 }
 assert.ok(counts.supported&&counts.excluded&&counts.unresolved);console.log({birthInputs:births.length,queries,cells,counts});
});
test('same whole chart endpoint comparisons reverse exactly and reject forged or mixed profiles',()=>{
 const a=prep(birth,observation,{direction:'forward'}).query({profile,requirements:[q]}),b=prep(birth,{...observation,date:'2024-01-03'},{direction:'forward'}).query({profile,requirements:[q]}),r=compare(a,b),rev=compare(b,a);
 assert.equal(r.status,'compared-unknown-clock-pattern-timing-endpoints');assert.equal(r.rows.length,12);assert.ok(r.rows.every(x=>x.changes[0].samePattern&&x.changes[0].sameReserve));assert.deepEqual(rev.byTransition,Object.fromEntries(Object.entries(r.byTransition).map(([k,v])=>[k.split('→').reverse().join('→'),v])));assert.notDeepEqual(a.joint,b.joint);
 const m=prep(birth,observation,{direction:'forward'});for(const requirements of [[,q],[q,,],[{...q,axes:Array(1)}],[{...q,axes:[,'thermal']}]])assert.equal(m.query({profile,requirements}).status,'withheld');
 const x=a.rows[0],req={signature:x.signature,profile:x.profile,state:x.state},canonical=read(a,req);a.rows[0].parts[0].incoming.stem='fake';assert.deepEqual(read(a,req),canonical);assert.equal(read(structuredClone(a),req).status,'withheld');assert.equal(compare(a,structuredClone(b)).status,'withheld');assert.equal(compare(a,prep(birth,observation).query({profile:'principal-emphasis',requirements:[q]})).status,'withheld');
 console.log({transitions:r.byTransition,reverse:rev.byTransition});
});
