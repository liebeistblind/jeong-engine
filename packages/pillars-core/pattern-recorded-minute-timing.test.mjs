import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinutePatternTiming as prepare,readRecordedMinutePatternTimingCell as read} from './pattern-recorded-minute-timing.mjs';
import {preparePatternContactReserve as reserve} from './pattern-contact-reserve.mjs';
import {prepareMultiAxisProfileSensitivity as matrix} from './multi-axis-profile-sensitivity.mjs';
import {recordedMinuteDaeunObservationDomainFor,timingAt,hiddenStemsFor} from './index.mjs';
const base={zone:'Asia/Seoul',dayRule:'midnight'},b={...base,birthDate:'1991-10-13',birthTime:'00:10'},profile='ordered-roots-base';
const q={from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'any-allocation',externalRoots:false,level:'daeun',slot:'visible',match:'source',relation:'same-phase',axes:['thermal']};
const edge={zone:'Asia/Seoul',date:'2000-07-17',time:'18:26'},future={zone:'Asia/Seoul',date:'2024-01-01',time:'12:00'};
const states=['supported','excluded','unresolved'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),ph=s=>Math.floor(stems.indexOf(s)/2),names=['same-phase','generates','controls','controlled-by','generated-by'];
test('independent integer birth offsets check first Daeun split and preserve nonadjacent allocation contrast',()=>{
 const p=prepare(b,edge,{direction:'forward'}),r=p.query({profile,requirements:[q]});assert.equal(r.status,'checked-recorded-minute-pattern-timing');assert.equal(r.rows.length,2);
 const domain=recordedMinuteDaeunObservationDomainFor(b,r.observationUtc,{direction:'forward'}),born=BigInt(Date.parse(domain.rows[0].startUtc)),term=BigInt(Date.parse(domain.rows[0].termUtc)),observed=BigInt(Date.parse(r.observationUtc));
 let active=0;for(let i=0n;i<60000n;i++){const t=born+i,delta=term-t,first=t+(delta*31556952000n+259200000n-1n)/259200000n;active+=observed>=first;}
 assert.equal(active,29874);assert.deepEqual(r.rows.map(x=>[x.elapsedMs,x.state,x.parts[0].incoming.coverage]),[[60000-active,'excluded','inactive'],[active,'supported','checked']]);assert.equal(r.joint.supported.totalMs,active);assert.equal(r.joint.supported.longestMs,active);
 const all=p.query({profile,requirements:[{...q,mode:'all'}]});assert.equal(all.joint.supported.totalMs,0);assert.equal(all.joint.excluded.totalMs,60000);
 const w=prepare(b,future,{direction:'forward'}).query({profile,requirements:[{...q,level:'ilun',relation:'controls',axes:['structure']}]});assert.equal(w.joint.supported.totalMs,60000);assert.equal(w.rows[0].parts[0].incoming.stem,'Gap');assert.equal(w.rows[0].parts[0].incoming.observedRelation,'controls');
 const withheld=prepare(b,future).query({profile,requirements:[q]});assert.equal(withheld.joint.unresolved.totalMs,60000);assert.equal(withheld.rows[0].parts[0].incoming.coverage,'withheld');
 console.log({active,prior:60000-active,allAllocationSupported:all.joint.supported.totalMs,actualIncoming:'Gap controls pattern source in checked structure',unresolvedDaeun:60000});
});
function independent(cell,raw,period,req,res){
 const candidate=raw.candidates.find(x=>x.category===(req.match==='source'?req.from:req.to));
 const basis=raw.pairs.some(x=>x.from===req.from&&x.to===req.to&&x.relation==='generation');
 const capacity=req.requireReserve==='ignore'||req.requireReserve==='any-allocation'&&res.joint>0||req.requireReserve==='all-allocations'&&res.joint===res.allocationCount;
 if(!basis||!capacity||!candidate)return 'excluded';
 if(!period.pillar)return period.inactive?'excluded':'unresolved';
 const stem=req.slot==='visible'?period.pillar.stem:hiddenStemsFor(period.pillar.branch).find(h=>h.role===req.slot)?.stem;
 if(!stem||names[(ph(candidate.stem)-ph(stem)+5)%5]!==req.relation)return 'excluded';
 const t=cell.stems.find(x=>x.stem===stem),s=req.axes.map(x=>t.axes[x].state);
 return s.some(x=>['opposes','neutral'].includes(x))?'excluded':s.every(x=>x==='supports')?'supported':'unresolved';
}
test('actual timing slices independently match same chart/profile pattern and period evidence in all four layers',()=>{
 const births=[b,{...base,birthDate:'1994-02-14',birthTime:'10:10'},{...base,birthDate:'1994-04-05',birthTime:'09:31'}],obs=[edge,future,{...future,date:'2027-02-04'},{...future,date:'1901-01-01'}];
 let queries=0,cells=0,support=0,excluded=0,unresolved=0;
 for(const birth of births){
  const a=reserve(birth),v=a.overview(),weight=matrix(birth,{basis:'recorded-minute'}).overview();
  const possible=[...new Map(v.rows.flatMap(r=>r.pairs.filter(p=>p.relation==='generation')).map(r=>[r.from+'/'+r.to,[r.from,r.to]])).values()];
  if(!possible.length)possible.push(['direct-wealth','eating-god']);
  for(const observation of obs)for(const direction of ['forward','reverse','']){
   const m=prepare(birth,observation,{direction});assert.equal(m.status,'prepared-recorded-minute-pattern-timing',m.reason);
   const t=timingAt({...observation,dayRule:'midnight',allowPartialSolarRange:true}),domain=recordedMinuteDaeunObservationDomainFor(birth,t.observationUtc,{direction});
   for(const [from,to] of possible)for(const profile of weight.profiles)for(const level of ['daeun','seun','wolun','ilun'])for(const [i,slot] of ['visible','carryover','intermediate','principal'].entries()){
    const options={...q,from,to,level,slot,axes:i%2?['thermal','structure']:['moisture'],mode:i%2?'all':'direct',requireReserve:i===0?'ignore':i===1?'any-allocation':'all-allocations',externalRoots:i===3,relation:names[(i+1)%5],match:i%2?'source':'target'};
    const actual=m.query({profile,requirements:[options]});assert.equal(actual.status,'checked-recorded-minute-pattern-timing',actual.reason);assert.equal(actual.rows.length,domain.rows.length);queries++;
    const reserveResult=a.query({mode:options.mode,from,to,externalRoots:options.externalRoots});
    const totals={supported:0,excluded:0,unresolved:0};
    for(const row of actual.rows){
     const x=domain.rows.find(s=>s.id===row.sliceId),raw=v.rows.find(y=>y.signature===x.signature),cell=weight.rows.find(y=>y.signature===x.signature).cells.find(c=>c.profile===profile);
     const period=level==='daeun'?{pillar:x.daeun.pillar,inactive:['before-birth','before-first'].includes(x.daeun.status)}:{pillar:t[level]?.pillar,inactive:false};
     const expected=independent(cell,raw,period,options,reserveResult.rows.find(y=>y.signature===x.signature));assert.equal(row.state,expected);assert.equal(row.elapsedMs,x.elapsedMs);totals[expected]+=x.elapsedMs;cells++;support+=expected==='supported';excluded+=expected==='excluded';unresolved+=expected==='unresolved';
    }
    assert.deepEqual(Object.fromEntries(states.map(s=>[s,actual.joint[s].totalMs])),totals);
   }
  }
 }
 assert.ok(support&&excluded&&unresolved);console.log({queries,cells,support,excluded,unresolved});
});
test('trusted canonical readback, same-slice joint conditions and malformed requests',()=>{
 const m=prepare(b,edge,{direction:'forward'}),r=m.query({profile,requirements:[q,{...q,mode:'all'}]});assert.equal(r.joint.excluded.totalMs,60000);assert.equal(r.individual[0].coverage.supported.totalMs,29874);assert.equal(r.individual[1].coverage.excluded.totalMs,60000);
 const row=r.rows[0],request={sliceId:row.sliceId,signature:row.signature,profile:row.profile,state:row.state},before=read(r,request);assert.equal(before.status,'checked-recorded-minute-pattern-timing-cell');r.rows[0].parts[0].incoming.stem='forged';assert.deepEqual(read(r,request),before);assert.equal(read(structuredClone(r),request).status,'withheld');assert.equal(read(r,{...request,extra:1}).status,'withheld');
 for(const requirements of [[,q],[q,,],[{...q,axes:Array(1)}],[{...q,axes:[,'thermal']}]])assert.equal(m.query({profile,requirements}).status,'withheld');
 assert.equal(m.query({profile,requirements:[q,{...q}]}).status,'withheld');assert.equal(m.query({profile:'bad',requirements:[q]}).status,'withheld');assert.equal(m.query({profile,requirements:[{...q,externalRoots:true,requireReserve:'ignore'}]}).status,'withheld');
});
test('endpoint refinement uses the same exact birth milliseconds, not independently feasible Daeun states',async()=>{
 const {compareRecordedMinutePatternTimingEndpoints:compare}=await import('./pattern-recorded-minute-timing.mjs'),early={...edge,time:'17:30'};
 const a=prepare(b,early,{direction:'forward'}).query({profile,requirements:[q]}),z=prepare(b,edge,{direction:'forward'}).query({profile,requirements:[q]});
 const result=compare(a,z),reverse=compare(z,a);assert.equal(result.status,'compared-recorded-minute-pattern-timing-endpoints');assert.equal(reverse.status,result.status);
 const d=recordedMinuteDaeunObservationDomainFor(b,z.observationUtc,{direction:'forward'}),born=BigInt(Date.parse(d.rows[0].startUtc)),term=BigInt(Date.parse(d.rows[0].termUtc)),before=BigInt(Date.parse(a.observationUtc)),after=BigInt(Date.parse(z.observationUtc)),counter={};
 for(let i=0n;i<60000n;i++){const t=born+i,first=t+((term-t)*31556952000n+259200000n-1n)/259200000n,key=(before>=first?'supported':'excluded')+'→'+(after>=first?'supported':'excluded');counter[key]=(counter[key]??0)+1;}
 assert.deepEqual(result.byTransition,counter);assert.equal(result.elapsedMs,60000);assert.ok(result.rows.every(x=>x.changes[0].samePattern&&x.changes[0].sameReserve));assert.equal(counter['excluded→supported']>0,true);
 assert.deepEqual(reverse.byTransition,Object.fromEntries(Object.entries(counter).map(([k,v])=>[k.split('→').reverse().join('→'),v])));
 assert.equal(compare(a,structuredClone(z)).status,'withheld');assert.equal(compare(a,prepare(b,edge,{direction:'reverse'}).query({profile,requirements:[q]})).status,'withheld');assert.equal(compare(a,prepare(b,edge,{direction:'forward'}).query({profile:'principal-emphasis',requirements:[q]})).status,'withheld');
 console.log({endpointTransitions:counter,reverse:reverse.byTransition});
});
