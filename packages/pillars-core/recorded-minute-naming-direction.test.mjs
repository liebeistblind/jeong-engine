import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinuteNamingDirection as prepare,readRecordedMinuteNamingDirectionCell as read} from './recorded-minute-naming-direction.mjs';
import {prepareNamingDirectionMatrix as standard} from './naming-direction-matrix.mjs';
import {summarizeRecordedMinuteWeightProfiles as cover} from './recorded-minute-profile-coverage.mjs';
import {reviewNamingParts} from './naming-review.mjs';
import {natalRecordedMinuteDomainFor,hiddenStemsFor,STRENGTH_MODELS} from './index.mjs';
const A={birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul',dayRule:'midnight'},B={...A,birthLongitude:127.24583333333334},stable={...A,birthDate:'1994-04-06',birthTime:'10:10'};
const parts=[{kind:'given',onsets:['tʃ','m','',null],meaning:{label:'A garden image',phase:'Wood'}},{kind:'family',onsets:['k','dʒ'],meaning:{label:'A water image',phase:'Water'}}];
const phaseStems={Wood:['Gap','Eul'],Fire:['Byeong','Jeong'],Earth:['Mu','Gi'],Metal:['Gyeong','Sin'],Water:['Im','Gye']};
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

function direction(chart,stem,axis,profile){
 if(axis==='structure'){const n=numerator(chart,modelFor(profile)),middle=5*Math.abs(n)<2310,s=supports(chart.day.stemElement,phaseFor(stem));return middle?'not-directional':n>0?(s?'opposes':'supports'):(s?'supports':'opposes');}
 if(axis==='thermal'||axis==='moisture'){const i=axis==='thermal'?0:1,b=climate(chart)[i===0?'T':'M'],v=b+vector('stem',stem)[i];return Math.abs(v)<Math.abs(b)?'supports':Math.abs(v)>Math.abs(b)?'opposes':'neutral';}
 return 'withheld';
}
const combined=xs=>xs.some(x=>['opposes','neutral','checked-absent','excluded'].includes(x))?'excluded':xs.every(x=>['supports','supported'].includes(x))?'supported':'unresolved';
const universal=xs=>xs.length&&xs.every(x=>x==='supported')?'supported':xs.length&&xs.every(x=>x==='excluded')?'excluded':'unresolved';
function reference(chart,profile,conditions,parts){
 const review=reviewNamingParts(parts),groups=new Map();
 for(const q of conditions){const k=q.channel+'/'+q.occurrence,a=groups.get(k)??[];a.push(q);groups.set(k,a);}
 const evidence=[];
 for(const g of groups.values()){
  const q=g[0],e=(q.channel==='sound'?review.sounds.entries:review.meanings.entries)[q.occurrence];
  const alternative=q.channel==='sound'?review.sounds.conditional?.onsets?.find(x=>x.index===q.occurrence):null,opts=alternative?.phases??(e.phase?[e.phase]:[]);
  const options=opts.flatMap(phase=>phaseStems[phase].map(stem=>{const ds=g.map(x=>[x.axis,direction(chart,stem,x.axis,profile)]);return {phase,stem,ds,status:combined(ds.map(x=>x[1]))};}));
  evidence.push({state:!alternative&&e.status==='no-consonant-onset'?'excluded':universal(options.map(x=>x.status)),options});
 }
 return {state:combined(evidence.map(x=>x.state)),evidence};
}
const exactCoverage=(d,rs,profile)=>{const totals=Object.fromEntries(states.map(s=>[s,0])),longest={...totals};let run=0,prior=null;for(const x of d.rows){const state=rs.find(r=>r.signature===x.signature&&r.profile===profile).state;totals[state]+=x.elapsedMs;run=state===prior?run+x.elapsedMs:x.elapsedMs;prior=state;longest[state]=Math.max(longest[state],run);}return {totals,longest};};
test('standard naming results unchanged on stable, explicit minute basis only for split and exact clock',()=>{
 const q=[{channel:'sound',occurrence:0,axis:'thermal'}];
 assert.deepEqual(standard(stable,parts).query(q),standard(stable,parts,{basis:'recorded-minute'}).query(q));
 assert.equal(standard(A,parts).status,'withheld');assert.equal(prepare(A,parts).status,'prepared-recorded-minute-naming-direction');
 assert.equal(prepare({...A,birthTime:''},parts).status,'withheld');
 assert.equal(prepare({birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York'},parts).status,'withheld');
 assert.equal(prepare({birthDate:'2024-03-10',birthTime:'02:30',zone:'America/New_York'},parts).status,'withheld');
});
test('one chart, profile and same naming occurrence phase/polarity across all selected axes; independent arithmetic and exact time coverage',()=>{
 const base={birthDate:'1994-03-18',birthTime:'00:00',zone:'Asia/Seoul',dayRule:'midnight'};
 const cases=[base,{...base,birthLongitude:134.99583333333334},{...base,birthTime:'01:00',birthLongitude:134.99583333333334},{...base,birthTime:'23:00',dayRule:'late-rat',birthLongitude:134.99583333333334},A,B,{birthDate:'1988-07-01',birthTime:'00:30',zone:'Asia/Seoul',dayRule:'midnight'},{birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York',dayRule:'midnight',fold:'earlier'},{birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York',dayRule:'midnight',fold:'later'}];
 let checks=0,optionsChecked=0,hypothesisSplit=0,incompatiblePolarity=0,coverageChecks=0,profileChanges=0;let example=null;
 for(const b of cases){
  const d=natalRecordedMinuteDomainFor(b),m=prepare(b,parts),roster=m.occurrences(),charts=[...new Map(d.rows.map(x=>[x.signature,x.pillars])).entries()];
  assert.equal(m.candidateCount,charts.length);assert.equal(m.profileCount,3);
  const questions=[];for(const channel of ['sound','meaning'])for(const o of roster[channel]){
   for(const axis of axes)questions.push([{channel,occurrence:o.index,axis}]);
   for(const [x,y] of [['thermal','moisture'],['thermal','structure'],['moisture','structure']])questions.push([{channel,occurrence:o.index,axis:x},{channel,occurrence:o.index,axis:y}]);
  }
  questions.push([{channel:'sound',occurrence:0,axis:'thermal'},{channel:'meaning',occurrence:1,axis:'structure'}]);
  for(const q of questions){const r=m.query(q);assert.equal(r.status,'checked-recorded-minute-naming-direction');assert.equal(r.selectedBirthSecond,null);assert.equal(r.polaritySelected,false);assert.equal(r.rankingAltered,false);
   const rs=[];for(const [signature,chart] of charts)for(const profile of profileIds){
    const expected=reference(chart,profile,q,parts),w=read(r,{signature,profile,state:expected.state});assert.equal(w.status,'checked-recorded-minute-naming-direction-cell');
    assert.equal(w.state,expected.state);assert.equal(w.evidence.length,expected.evidence.length);
    for(const [i,x] of w.evidence.entries()){
     const e=expected.evidence[i];assert.equal(x.status,e.state);
     assert.deepEqual(x.options.map(o=>({phase:o.phase,stem:o.hypotheticalStem,ds:o.directions.map(x=>[x.axis,x.state]),status:o.status})),e.options);
     optionsChecked+=e.options.length;if(new Set(e.options.map(o=>o.status)).size>1)hypothesisSplit++;
     if(q.length===2&&e.options.some(o=>o.ds[0]?.[1]==='supports')&&e.options.some(o=>o.ds[1]?.[1]==='supports')&&!e.options.some(o=>o.ds.length===2&&o.ds.every(z=>z[1]==='supports'))){incompatiblePolarity++;if(!example)example={b,q,signature,profile,state:e.state,options:e.options};}
    }
    assert.equal(w.elapsedMs,d.rows.filter(x=>x.signature===signature).reduce((a,x)=>a+x.elapsedMs,0));rs.push({signature,profile,state:expected.state});checks++;
   }
   for(const prof of r.coverage.profiles){const ex=exactCoverage(d,rs,prof.profile);assert.deepEqual(prof.totals,ex.totals);assert.deepEqual(prof.longest,ex.longest);assert.equal(prof.totals.supported+prof.totals.excluded+prof.totals.unresolved,60000);assert.ok(!Object.hasOwn(prof,'stageProfile'));coverageChecks++;
    for(const [i,x] of r.individual.entries()){const single=q[i],singleR=charts.flatMap(([signature,chart])=>profileIds.map(profile=>({signature,profile,state:reference(chart,profile,[single],parts).state}))),t=exactCoverage(d,singleR,prof.profile);const cp=x.coverage.profiles.find(p=>p.profile===prof.profile);assert.deepEqual(cp.totals,t.totals);assert.deepEqual(cp.longest,t.longest);}
   }
   if(rs.some(x=>rs.some(y=>y.signature===x.signature&&y.profile!==x.profile&&y.state!==x.state)))profileChanges++;
  }
 }
 assert.ok(checks>2000&&optionsChecked>checks&&hypothesisSplit&&incompatiblePolarity&&profileChanges);
 console.log(JSON.stringify({calendarContexts:cases.length,checks,optionsChecked,hypothesisSplit,incompatiblePolarity,coverageChecks,profileChanges,example}));
});
test('coverage rejects missing and duplicate weight cells and canonical witness is not mutable or forged',()=>{
 const d=natalRecordedMinuteDomainFor(B),m=prepare(B,parts),q=[{channel:'sound',occurrence:0,axis:'thermal'}],r=m.query(q);
 const signatures=[...new Set(d.rows.map(x=>x.signature))],cells=signatures.flatMap(signature=>profileIds.map(profile=>({signature,profile,state:'supported'})));
 const valid=cover(d,cells,profileIds);assert.equal(valid.status,'checked-fixed-weight-minute-coverage');assert.ok(valid.profiles.every(x=>x.fullSupport&&x.totals.supported===60000&&!Object.hasOwn(x,'stageProfile')));
 for(const bad of [cells.slice(1),[...cells,cells[0]],[{...cells[0],stageProfile:'invented'},...cells.slice(1)]])assert.equal(cover(d,bad,profileIds).status,'withheld');
 const signature=signatures[0],p=r.coverage.profiles[0],state=p.runs.find(x=>x.signatures.includes(signature)).state,req={signature,profile:p.profile,state},w=read(r,req);
 assert.equal(w.status,'checked-recorded-minute-naming-direction-cell');assert.equal(read(structuredClone(r),req).status,'withheld');assert.equal(read(r,{...req,state:states.find(x=>x!==state)}).status,'withheld');assert.equal(read(r,{...req,polarity:'chosen'}).status,'withheld');
 r.coverage.profiles[0].runs[0].state='supported';assert.deepEqual(read(r,req),w);assert.equal(m.query([...q,...q]).status,'withheld');
});
