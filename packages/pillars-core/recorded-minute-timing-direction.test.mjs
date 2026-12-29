import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinuteTimingDirection as prepare,readRecordedMinuteTimingDirectionCell as read,compareRecordedMinuteTimingDirectionEndpoints as compare} from './recorded-minute-timing-direction.mjs';
import {summarizeRecordedMinuteDirectedSlices as coverage} from './recorded-minute-directed-slice-coverage.mjs';
import {recordedMinuteDaeunObservationDomainFor as daeun,natalRecordedMinuteDomainFor as natal,solarTimingAtInstant,civilClockAt,timingAt,hiddenStemsFor,STRENGTH_MODELS} from './index.mjs';
const p=['year','month','day','hour'],phases=['Wood','Fire','Earth','Metal','Water'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure','disease-remedy','mediation'];
const profileIds=STRENGTH_MODELS.map(x=>x.id),states=['supported','excluded','unresolved'];
const maps={stem:[['Gap','Eul','Byeong','Jeong','Mu'],['Gyeong','Sin','Im','Gye','Gi'],['Im','Gye','Gi'],['Byeong','Jeong','Mu']],branch:[['In','Myo','Sa','O','Mi'],['Sin','Yu','Hae','Ja','Chuk'],['Hae','Ja','Chuk','Jin'],['Sa','O','Sul','Mi']]};
const vector=(kind,s)=>[maps[kind][0].includes(s)?1:maps[kind][1].includes(s)?-1:0,maps[kind][2].includes(s)?1:maps[kind][3].includes(s)?-1:0];
function climate(chart){let T=0,M=0;for(const pos of p)for(const kind of ['stem','branch']){const [t,m]=vector(kind,chart[pos][kind]),w=pos==='month'&&kind==='branch'?3:1;T+=t*w;M+=m*w;}return {T,M};}
const phaseFor=s=>phases[Math.floor(stems.indexOf(s)/2)],supports=(day,other)=>[0,4].includes((phases.indexOf(other)-phases.indexOf(day)+5)%5);
function numerator(chart,model){const day=chart.day.stemElement,roster=p.flatMap(k=>hiddenStemsFor(chart[k].branch));let n=0;
 for(const k of p){const hs=hiddenStemsFor(chart[k].branch),w=hs.reduce((s,h)=>s+model.hidden[h.role],0);for(const h of hs)n+=(supports(day,h.element)?1:-1)*model.hidden[h.role]*420/w;}
 for(const k of p.filter(x=>x!=='day')){const st=chart[k],tier=roster.some(h=>h.stem===st.stem)?'exact-root':roster.some(h=>h.element===st.stemElement)?'same-phase-root':'no-matched-root';n+=(supports(day,st.stemElement)?1:-1)*model.visible[tier];}
 return n;
}
const modelFor=k=>STRENGTH_MODELS.find(m=>m.id===k),stateFor=x=>x==='supports'?'supported':['opposes','neutral','checked-absent'].includes(x)?'excluded':'unresolved';
const DAY=86400000,YEAR=365.2425*DAY,branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const A={birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul',dayRule:'midnight'},B={...A,birthLongitude:127.24583333333334},stable={...A,birthDate:'1994-03-18',birthTime:'10:10'};
const iso=t=>new Date(t).toISOString(),time=x=>Date.parse(x),mod=(x,n)=>((x%n)+n)%n;
function directionFor(n,mode,sex){return mode==='birth-rule'?(stems.indexOf(n.pillars.year.stem)%2===0)===(sex==='male')?'forward':'reverse':mode;}
function termFor(n,d){const w=solarTimingAtInstant(time(n.startUtc)).wolun;return time(d==='forward'?w.endExclusiveUtc:w.startUtc);}
function raw(n,d,at,t,term){
 if(!d)return ['withheld',null,null];if(t>at)return ['before-birth',null,null];
 const age=(at-t)/YEAR,first=Math.abs(term-t)/(3*DAY);if(age<first)return ['before-first',null,null];if(age>=first+100)return ['after-coverage',null,null];
 let rank=0;for(let i=0;i<10;i++)if(age>=first+10*i)rank++;
 const step=d==='forward'?rank:-rank,month=n.pillars.month,stem=stems[mod(stems.indexOf(month.stem)+step,10)],branch=branches[mod(branches.indexOf(month.branch)+step,12)];return ['active',rank,stem+' '+branch];
}
function edgeAt(b,mode,row=0,order=1){const n=natal(b).rows[row],t=time(n.startUtc)+Math.floor(n.elapsedMs/2),d=directionFor(n,mode,b.daeunSex),term=termFor(n,d),age=Math.abs(term-t)/(3*DAY)+10*(order-1);let elapsed=Math.ceil(age*YEAR);while((elapsed-1)/YEAR>=age)elapsed--;while(elapsed/YEAR<age)elapsed++;return t+elapsed;}

const levels=['daeun','seun','wolun','ilun'],state=xs=>xs.some(x=>['opposes','neutral','inactive','checked-absent'].includes(x))?'excluded':xs.every(x=>x==='supports')?'supported':'unresolved';
const observation=(at,zone='Asia/Seoul')=>{const c=civilClockAt(at,zone);return {date:c.date,time:c.time.slice(0,5),zone};};
function direct(n,profile,q,obs,mode,at,birthMs){
 let s,period=null;
 if(q.level==='daeun'){const d=directionFor(n,mode,mode==='birth-rule'?n.sex:null),r=raw(n,d,at,birthMs,d?termFor(n,d):null);if(r[0]!=='active')return {coverage:['before-birth','before-first'].includes(r[0])?'inactive':'withheld',state:['before-birth','before-first'].includes(r[0])?'inactive':'withheld',stem:null,pillar:null};period=r[2];}
 else period=obs[q.level]?.pillar?.pillar??null;
 if(!period)return {coverage:'withheld',state:'withheld',stem:null,pillar:null};
 const [stem,branch]=period.split(' ');s=q.slot==='visible'?stem:hiddenStemsFor(branch).find(h=>h.role===q.slot)?.stem;
 if(!s)return {coverage:'checked-absent',state:'checked-absent',stem:null,pillar:period};
 const chart=n.pillars;
 if(q.axis==='disease-remedy'||q.axis==='mediation')return {coverage:'checked',stem:s,pillar:period,state:'withheld'};
 if(q.axis==='structure'){const n=numerator(chart,modelFor(profile)),middle=5*Math.abs(n)<2310,a=supports(chart.day.stemElement,phaseFor(s));return {coverage:'checked',stem:s,pillar:period,state:middle?'not-directional':n>0?(a?'opposes':'supports'):(a?'supports':'opposes'),numerator:n};}
 const i=q.axis==='thermal'?0:1,b=climate(chart)[i===0?'T':'M'],delta=vector('stem',s)[i],a=b+delta;return {coverage:'checked',stem:s,pillar:period,state:Math.abs(a)<Math.abs(b)?'supports':Math.abs(a)>Math.abs(b)?'opposes':'neutral',before:b,delta,after:a};
}
const sum=(rows,profile)=>{const totals=Object.fromEntries(states.map(x=>[x,0])),longest={...totals};let last=null,run=0;for(const r of rows.filter(x=>x.profile===profile)){totals[r.state]+=r.elapsedMs;run=last===r.state?run+r.elapsedMs:r.elapsedMs;last=r.state;longest[r.state]=Math.max(longest[r.state],run);}return {totals,longest};};
function canon(result,domain,qs,birth,o,mode){
 const obs=timingAt({...o,dayRule:birth.dayRule,allowPartialSolarRange:true}),at=time(obs.observationUtc),natalRows=natal(birth).rows;
 assert.deepEqual(result.slices,domain.rows.map(x=>({sliceId:x.id,signature:x.signature,startUtc:x.startUtc,endExclusiveUtc:x.endExclusiveUtc,elapsedMs:x.elapsedMs,direction:x.direction,termUtc:x.termUtc,daeun:{status:x.daeun.status,order:x.daeun.order,pillar:x.daeun.pillar?.pillar??null}})));
 const rows=[];
 for(const x of domain.rows)for(const profile of profileIds){const n0=natalRows.find(n=>time(n.startUtc)<=time(x.startUtc)&&time(n.endExclusiveUtc)>=time(x.endExclusiveUtc)),n={...n0,sex:birth.daeunSex};
  const expected=qs.map(q=>direct(n,profile,q,obs,mode,at,time(x.startUtc))),rs=state(expected.map(e=>e.state));
  const w=read(result,{sliceId:x.id,signature:x.signature,profile,state:rs});assert.equal(w.status,'checked-recorded-minute-timing-direction-cell');assert.equal(w.elapsedMs,x.elapsedMs);assert.equal(w.startUtc,x.startUtc);assert.equal(w.endExclusiveUtc,x.endExclusiveUtc);assert.equal(w.selectedBirthSecond,null);
  assert.deepEqual(w.evidence.map(e=>({coverage:e.coverage,state:e.state,stem:e.stem,pillar:e.pillar})),expected.map(({coverage,state,stem,pillar})=>({coverage,state,stem,pillar})));
  for(const [k,e] of expected.entries())for(const f of ['numerator','before','delta','after'])if(Object.hasOwn(e,f))assert.equal(w.evidence[k].evidence[f],e[f]);
  rows.push({sliceId:x.id,signature:x.signature,profile,state:rs,elapsedMs:x.elapsedMs,expected});
 }
 for(const p of result.coverage.profiles){const v=sum(rows,p.profile);assert.deepEqual(p.totals,v.totals);assert.deepEqual(p.longest,v.longest);for(const [i,c] of result.individual.entries()){const v=sum(rows.map(r=>({...r,state:state([r.expected[i].state])})),p.profile),cp=c.coverage.profiles.find(x=>x.profile===p.profile);assert.deepEqual(cp.totals,v.totals);assert.deepEqual(cp.longest,v.longest);}}
 return rows;
}
test('actual directed period slots, stable or split natal basis, fixed weights and exact duration match independent physical arithmetic',()=>{
 const cases=[[stable,'forward',observation(edgeAt(stable,'forward'))],[stable,'reverse',observation(edgeAt(stable,'reverse',0,3))],[A,'forward',observation(edgeAt(A,'forward',0,1))],[B,'reverse',observation(edgeAt(B,'reverse',2,2))],[A,'',observation(time('2024-01-01T00:00:00.000Z'))],[{...A,daeunSex:'female'},'birth-rule',observation(time('2024-01-01T00:00:00.000Z'))]];
 let checks=0,positives=0,unresolved=0,excluded=0,paired=0,profileDifferences=0,withinSameChartPeriodDifferences=0;
 for(const [birth,mode,o] of cases){
  const obs=timingAt({...o,dayRule:birth.dayRule}),domain=daeun(birth,obs.observationUtc,{direction:mode}),m=prepare(birth,o,{direction:mode});assert.equal(m.status,'prepared-recorded-minute-timing-direction');assert.equal(m.sliceCount,domain.rows.length);
  const qs=[];for(const level of levels)for(const slot of slots)for(const axis of axes)qs.push({level,slot,axis});
  for(const q of qs){const r=m.query([q]);assert.equal(r.status,'checked-recorded-minute-timing-direction');const rows=canon(r,domain,[q],birth,o,mode);checks+=rows.length;positives+=rows.filter(x=>x.state==='supported').length;unresolved+=rows.filter(x=>x.state==='unresolved').length;excluded+=rows.filter(x=>x.state==='excluded').length;
   if(rows.some(x=>rows.some(y=>y.sliceId===x.sliceId&&y.profile!==x.profile&&y.state!==x.state)))profileDifferences++;
   if(rows.some(x=>rows.some(y=>y.signature===x.signature&&y.sliceId!==x.sliceId&&y.profile===x.profile&&y.state!==x.state)))withinSameChartPeriodDifferences++;
  }
  for(const q of [[{level:'daeun',slot:'visible',axis:'thermal'},{level:'seun',slot:'principal',axis:'moisture'}],[{level:'daeun',slot:'principal',axis:'structure'},{level:'ilun',slot:'visible',axis:'structure'}]]){const r=m.query(q);paired+=canon(r,domain,q,birth,o,mode).length;}
 }
 assert.ok(checks>2000&&positives&&unresolved&&excluded&&paired&&profileDifferences&&withinSameChartPeriodDifferences);
 console.log(JSON.stringify({checks,positives,unresolved,excluded,paired,profileDifferences,withinSameChartPeriodDifferences}));
});
test('same hidden birth instant and weight at two observations; no crossing of independently possible Daeun slices',()=>{
 const birth=stable,mode='forward',edge=edgeAt(birth,mode),o1=observation(edge-60000),o2=observation(edge+120000),q=[{level:'daeun',slot:'visible',axis:'disease-remedy'},{level:'seun',slot:'visible',axis:'structure'}];
 // The single Daeun clause exposes inactive versus unresolved after start;
 // then test a combined case independently.
 const single=q.slice(0,1);let changes=0;
 for(const qs of [single,q]){
  const a=prepare(birth,o1,{direction:mode}).query(qs),b=prepare(birth,o2,{direction:mode}).query(qs),c=compare(a,b);assert.equal(c.status,'compared-recorded-minute-timing-direction-endpoints');
  const d1=timingAt({...o1,dayRule:birth.dayRule}),d2=timingAt({...o2,dayRule:birth.dayRule}),nd=natal(birth),start=time(nd.startUtc);
  for(const p of c.profiles){let ix=0,cursor=start,total=0;const by={};
   for(let t=start;t<start+60000;t++){const n=nd.rows.find(x=>time(x.startUtc)<=t&&time(x.endExclusiveUtc)>t);
    if(t>=time(p.rows[ix].endExclusiveUtc))ix++;
    const a=state(qs.map(q=>direct(n,p.profile,q,d1,mode,time(d1.observationUtc),t).state)),b=state(qs.map(q=>direct(n,p.profile,q,d2,mode,time(d2.observationUtc),t).state)),r=p.rows[ix];
    assert.equal(r.before,a);assert.equal(r.after,b);assert.equal(r.signature,n.signature);by[a+'→'+b]=(by[a+'→'+b]??0)+1;total++;if(a!==b)changes++;
   }
   assert.equal(total,60000);assert.deepEqual(p.byTransition,by);assert.equal(p.rows[0].startUtc,nd.startUtc);assert.equal(p.rows.at(-1).endExclusiveUtc,nd.endExclusiveUtc);
  }
  assert.equal(compare(structuredClone(a),b).status,'withheld');const wrong=prepare({...birth,birthDate:'1994-03-19'},o2,{direction:mode}).query(qs);assert.equal(compare(a,wrong).status,'withheld');const changed=prepare(birth,o2,{direction:'reverse'}).query(qs);assert.equal(compare(a,changed).status,'withheld');const r0=c.profiles[0].rows[0];a.coverage.profiles[0].runs[0].state='supported';assert.deepEqual(compare(a,b),c);
 }
 assert.ok(changes>0);console.log({endpointMsChecks:360000,changes});
});
test('slice domain permits same signature with distinct Daeun state, rejects dropped/duplicated slices and forged reads',()=>{
 const o=observation(edgeAt(stable,'forward')),at=timingAt({...o,dayRule:stable.dayRule}).observationUtc,d=daeun(stable,at,{direction:'forward'});assert.ok(d.rows.length>1&&new Set(d.rows.map(x=>x.signature)).size===1);
 const cells=d.rows.flatMap((r,i)=>profileIds.map(profile=>({sliceId:r.id,profile,state:i===0?'supported':'excluded'}))),valid=coverage(d,cells,profileIds);assert.equal(valid.status,'checked-directed-slice-minute-coverage');assert.ok(valid.profiles.every(p=>p.totals.supported+p.totals.excluded===60000));
 for(const bad of [cells.slice(1),[...cells,cells[0]]])assert.equal(coverage(d,bad,profileIds).status,'withheld');
 const q=[{level:'daeun',slot:'visible',axis:'thermal'}],m=prepare(stable,o,{direction:'forward'}),r=m.query(q),p=r.coverage.profiles[0],slice=p.runs[0].sliceIds[0],n=d.rows.find(x=>x.id===slice),req={sliceId:slice,signature:n.signature,profile:p.profile,state:p.runs[0].state};
 const witness=read(r,req);assert.equal(witness.status,'checked-recorded-minute-timing-direction-cell');assert.equal(read(structuredClone(r),req).status,'withheld');assert.equal(read(r,{...req,sliceId:'fake'}).status,'withheld');r.coverage.profiles[0].runs[0].state='supported';assert.deepEqual(read(r,req),witness);
 assert.equal(prepare(stable,o,{direction:'forward',order:1}).status,'withheld');assert.equal(prepare({...stable,birthTime:''},o,{direction:'forward'}).status,'withheld');
});
