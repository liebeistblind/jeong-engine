import assert from 'node:assert/strict';
import test from 'node:test';
import {prepareRecordedMinutePatternBooking as prepare} from './pattern-recorded-minute-booking.mjs';
import {natalRecordedMinuteDomainFor,solarTimingAtInstant,ilunPillarAtInstant,hiddenStemsFor} from './index.mjs';
import {preparePatternContactReserve} from './pattern-contact-reserve.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
const DAY=86400000,YEAR=31556952000,stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '),mod=(a,n)=>((a%n)+n)%n;
const names=['daeun','seun','wolun','ilun'],base={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
const q=(from,to,level,slot,axis,relation,match='source',mode='direct',requireReserve='any-allocation')=>({from,to,level,slot,axes:[axis],relation,match,mode,requireReserve,externalRoots:false});
const dates=[
 [{...base,birthDate:'1991-10-13',birthTime:'00:10',daeunDirection:'forward'},{start:'2000-07-17',end:'2000-07-17',zone:'Asia/Seoul',time:'17:30',windowEnd:'19:00'},'2000-07-17T08:30:00.000Z','2000-07-17T10:00:00.000Z','ordered-roots-base',[q('eating-god','direct-wealth','daeun','visible','thermal','same-phase'),q('eating-god','direct-wealth','ilun','visible','structure','generates')]],
 [{...base,birthDate:'1994-04-05',birthTime:'09:31',daeunDirection:'forward'},{start:'1994-04-05',end:'1994-04-05',zone:'Asia/Seoul',time:'09:30',windowEnd:'13:30'},'1994-04-05T00:30:00.000Z','1994-04-05T04:30:00.000Z','compact-middle-and-early',[q('direct-wealth','direct-officer','daeun','visible','thermal','same-phase'),q('direct-resource','eating-god','wolun','visible','structure','controls')]],
 [{...base,birthDate:'1994-02-14',birthTime:'10:10',daeunDirection:'reverse'},{start:'2024-02-04',end:'2024-02-04',zone:'Asia/Seoul',time:'10:00',windowEnd:'20:00'},'2024-02-04T01:00:00.000Z','2024-02-04T11:00:00.000Z','principal-emphasis',[q('direct-wealth','direct-officer','seun','visible','structure','same-phase'),q('direct-wealth','direct-officer','wolun','principal','thermal','same-phase','target','all')]],
 [{...base,birthDate:'1991-10-13',birthTime:'00:10',daeunSex:'male'},{start:'2024-01-01',end:'2024-01-01',zone:'Asia/Seoul',time:'22:50',windowEnd:'00:10',endDayOffset:1,dayRule:'late-rat'},'2024-01-01T13:50:00.000Z','2024-01-01T15:10:00.000Z','ordered-roots-base',[q('eating-god','direct-wealth','ilun','visible','structure','controls'),q('eating-god','direct-wealth','wolun','principal','mediation','same-phase')]]
];
function clockBasis(start,end,clock){
 const at=t=>{const {seun,wolun}=solarTimingAtInstant(t);return [seun.pillar.pillar,wolun.pillar.pillar,ilunPillarAtInstant(t,clock).pillar];};
 const parts=[],same=(a,b)=>a.every((x,i)=>x===b[i]);
 let a=start,signs=at(start);
 // Independent minute stepping and binary localization of every changed
 // calendar tuple. All test windows are <24h with no two edges in one minute.
 for(let b=Math.min(end,start+60000);a<end;){
  const y=at(b-1);
  if(!same(signs,y)){let lo=Math.max(a,b-60000),hi=b-1;assert.ok(same(signs,at(lo))||lo===a);
   while(hi-lo>1){let m=lo+Math.floor((hi-lo)/2);if(same(signs,at(m)))lo=m;else hi=m;}
   if(!same(signs,at(lo)))hi=lo;
   assert.ok(hi>a);parts.push({a,b:hi,signs});a=hi;signs=at(hi);
  }else if(b===end){parts.push({a,b:end,signs});a=end;}
  else {const next=at(b);if(!same(signs,next)){parts.push({a,b,signs});a=b;signs=next;}b=Math.min(end,b+60000);}
 }
 return parts;
}
function duration(parts,states,allow){
 const accepted=parts.map((p,i)=>allow(states[i]));let sum=0,longest=0;
 for(let i=0;i<parts.length;i++){if(!accepted[i])continue;sum+=parts[i].b-parts[i].a;if(i===0||!accepted[i-1]){let j=i;while(j+1<parts.length&&accepted[j+1])j++;longest=Math.max(longest,parts[j].b-parts[i].a);}}
 return [sum,longest];
}
function hull(stats){return {minLowerMs:stats[0],maxUpperMs:stats[1],minLongestLowerMs:stats[2],maxLongestUpperMs:stats[3],positiveLowerOffsets:stats[4],possibleUpperOffsets:stats[5]};}
function append(x,lo,hi){x[0]=Math.min(x[0],lo[0]);x[1]=Math.max(x[1],hi[0]);x[2]=Math.min(x[2],lo[1]);x[3]=Math.max(x[3],hi[1]);x[4]+=lo[0]>0;x[5]+=hi[0]>0;}
function stats(n){return Array.from({length:n},()=>[Infinity,0,Infinity,0,0,0]);}
function oracle(b,o,start,end,profile,conditions,offsetWitness){
 const pat=preparePatternContactReserve(b).overview();
 const n=natalRecordedMinuteDomainFor(b),origin=Date.parse(n.startUtc),m=prepareMultiAxisProfileSensitivity(b,{basis:'recorded-minute'}).overview(),chartRows=n.rows.map(r=>{
  const a=Date.parse(r.startUtc),z=Date.parse(r.endExclusiveUtc),step=b.daeunDirection?b.daeunDirection==='forward'?1:-1:(stems.indexOf(r.pillars.year.stem)%2===0)===(b.daeunSex==='male')?1:-1;
  const wt=solarTimingAtInstant(a).wolun,term=Date.parse(step===1?wt.endExclusiveUtc:wt.startUtc),row=m.rows.find(x=>x.signature===r.signature),cell=row.cells.find(c=>c.profile===profile);
  const table=Array.from({length:11},(_,i)=>i===0?null:stems[mod(stems.indexOf(r.pillars.month.stem)+i*step,10)]+' '+branches[mod(branches.indexOf(r.pillars.month.branch)+i*step,12)]);
  return {a,z,term,signature:r.signature,cell,table,raw:pat.rows.find(x=>x.signature===r.signature)};
 });
 const cal=clockBasis(start,end,{zone:o.zone,dayRule:o.dayRule??b.dayRule}),overall=stats(conditions.length+1),groups=new Map(),seen=new Set();let witness=null,checks=0;
 for(let offset=0;offset<60000;offset++){
  const t=origin+offset,c=chartRows.find(x=>x.a<=t&&t<x.z),first=t+Number((BigInt(Math.abs(c.term-t))*BigInt(YEAR)+259200000n-1n)/259200000n);
  const cuts=[start,end,...cal.slice(1).map(x=>x.a),t,...Array.from({length:11},(_,i)=>first+i*10*YEAR)].filter(x=>x>=start&&x<=end).sort((a,b)=>a-b);
  const points=[...new Set(cuts)],parts=[],states=[];
  for(let k=0;k+1<points.length;k++){
   const a=points[k],z=points[k+1],v=cal.find(x=>x.a<=a&&a<x.b);let status='after-coverage',pillar=null;
   if(a<t)status='before-birth';else {
    let order=0;for(let j=0;j<11;j++)if(a>=first+j*10*YEAR)order++;
    if(order===0)status='before-first';else if(order<=10){status='active';pillar=c.table[order];}
   }
   seen.add(status);const signs=[pillar,...v.signs];parts.push({a,b:z});
   const s=conditions.map(q=>{
    const candidate=c.raw.candidates.find(x=>x.category===(q.match==='source'?q.from:q.to));
    if(!candidate||!c.raw.pairs.some(x=>x.from===q.from&&x.to===q.to&&x.relation==='generation'))return 'checked-absent';
    const alloc=c.raw.models[q.mode].assignments,available=alloc.filter(a=>a.paths.some(p=>p.from===q.from&&p.to===q.to&&p.state==='available-in-hypothesis')).length;
    if(q.requireReserve==='any-allocation'&&!available||q.requireReserve==='all-allocations'&&available!==alloc.length)return 'checked-absent';
    const g=signs[names.indexOf(q.level)];if(g===null)return ['before-first','before-birth'].includes(status)?'inactive':'withheld';
    const [stem,branch]=g.split(' '),id=q.slot==='visible'?stem:hiddenStemsFor(branch).find(h=>h.role===q.slot)?.stem;
    if(!id||['same-phase','generates','controls','controlled-by','generated-by'][mod(Math.floor(stems.indexOf(candidate.stem)/2)-Math.floor(stems.indexOf(id)/2),5)]!==q.relation)return 'checked-absent';
    return c.cell.stems.find(s=>s.stem===id).axes[q.axes[0]].state;
   });
   const cv=ss=>ss.every(x=>x==='supports')?1:ss.some(x=>['opposes','neutral','inactive','checked-absent'].includes(x))?-1:0;
   states.push([...s.map(x=>cv([x])),cv(s)]);checks+=conditions.length;
  }
  let g=groups.get(c.signature);if(!g){g={offsets:0,stats:stats(conditions.length+1)};groups.set(c.signature,g);}g.offsets++;
  const result=[];
  for(let k=0;k<=conditions.length;k++){
   const v=states.map(s=>s[k]),lo=duration(parts,v,s=>s===1),hi=duration(parts,v,s=>s>=0);append(overall[k],lo,hi);append(g.stats[k],lo,hi);result.push({lowerMs:lo[0],upperMs:hi[0],longestLowerMs:lo[1],longestUpperMs:hi[1]});
  }
  if(offset===offsetWitness)witness={signature:c.signature,individual:result.slice(0,-1),joint:result.at(-1)};
 }
 const summarize=s=>({individual:s.slice(0,-1).map((x,i)=>({condition:conditions[i],...hull(x)})),joint:hull(s.at(-1))});
 return {...summarize(overall),bySignature:[...groups].map(([signature,g])=>({signature,offsets:g.offsets,...summarize(g.stats)})),witness,checks,states:[...seen].sort(),calendarSlices:cal.length};
}
for(const [i,[b,o,s,e,profile,conditions]] of dates.entries())test('real independent fixed birth oracle fixture '+i,()=>{
 const p=prepare(b,o);assert.equal(p.status,'prepared-recorded-minute-pattern-booking',p.reason);const offset=i===1?51805:30000,x=p.query(0,conditions,{profile,inspectOffset:offset});assert.equal(x.status,'compared-recorded-minute-pattern-booking',x.reason);
 const y=oracle(b,o,Date.parse(s),Date.parse(e),profile,conditions,offset);
 assert.equal(x.birthOffsets,60000);assert.deepEqual(x.individual,y.individual);assert.deepEqual(x.joint,y.joint);assert.deepEqual(x.bySignature,y.bySignature);
 const {signature,individual,joint}=x.hypotheticalWitness;assert.deepEqual({signature,individual,joint},y.witness);console.log(JSON.stringify({i,birthOffsets:60000,conditionChecks:y.checks,states:y.states,calendarSlices:y.calendarSlices,joint:y.joint,chartOffsets:y.bySignature.map(x=>x.offsets),profile}));
});
