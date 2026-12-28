import test from 'node:test';import assert from 'node:assert/strict';
import {prepareNamingMediationDirection as prepare} from './naming-mediation-direction.mjs';
import {reviewNamingParts} from './naming-review.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
import {chart,natalClockCoverageFor,hiddenStemsFor} from './index.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),positions=['year','month','day','hour'],axes=['thermal','moisture','structure'],phase=s=>phases[Math.floor(stems.indexOf(s)/2)],sig=c=>positions.map(p=>c[p].pillar).join('|'),phaseStems=p=>stems.slice(phases.indexOf(p)*2,phases.indexOf(p)*2+2);
const birth={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'},parts=[{kind:'given',onsets:['tʃ','m','',null],meaning:{label:'A garden image',phase:'Wood'}},{kind:'family',onsets:['k','dʒ'],meaning:{label:'A water image',phase:'Water'}}];
const q=(channel,occurrence,from,axis,natalScope='all',distinctNatalPillars=true)=>({channel,occurrence,from,to:phases[(phases.indexOf(from)+2)%5],axis,natalScope,distinctNatalPillars});
const joint=xs=>xs.includes('excluded')?'excluded':xs.every(s=>s==='supported')?'supported':'unresolved',all=xs=>xs.length&&xs.every(s=>s==='supported')?'supported':xs.length&&xs.every(s=>s==='excluded')?'excluded':'unresolved';
const native=(c,scope)=>positions.flatMap(p=>[{id:p+'/stem',p,phase:phase(c[p].stem),kind:'visible'},...hiddenStemsFor(c[p].branch).map(h=>({id:p+'/hidden/'+h.role,p,phase:phase(h.stem),kind:'hidden'}))]).filter(w=>scope==='all'||w.kind===scope);
function direct(q,c,cell,option,neutral){
 const r=native(c,q.natalScope),pairs=r.filter(x=>x.phase===q.from).flatMap(x=>r.filter(y=>y.phase===q.to&&(!q.distinctNatalPillars||x.p!==y.p)).map(y=>[x.id,y.id])),middle=phases[(phases.indexOf(q.from)+1)%5];
 const state=!pairs.length?'no-natal-restraining-pair':neutral?'neutral-name-occurrence':!option?'name-phase-unresolved':option.phase!==middle?'different-symbolic-phase':'symbolic-bridge-hypothesis';
 const axis=option?cell.stems.find(x=>x.stem===option.stem).axes[q.axis].state:'withheld',result=['no-natal-restraining-pair','neutral-name-occurrence','different-symbolic-phase'].includes(state)||['opposes','neutral','checked-absent'].includes(axis)?'excluded':state==='symbolic-bridge-hypothesis'&&axis==='supports'?'supported':'unresolved';
 return {state,pairs,axis,result,triples:state==='symbolic-bridge-hypothesis'?pairs.map(([a,b])=>[a,'name/'+q.channel+'/'+q.occurrence+'/'+option.phase+'/'+option.stem,b]):[]};
}
test('symbolic name occurrence may bridge natal endpoints only under one consistent phase and polarity; no physical stem claimed',()=>{
 let checked=0,cases=0,positive=0,neutral=0,unknown=0,split=0,conflict=0,noPair=0,triples=0,ex=0;
 for(const b of [birth,{...birth,birthTime:'10:10'}]){
  const m=prepare(b,parts),review=reviewNamingParts(parts),matrix=prepareMultiAxisProfileSensitivity(b).overview(),charts=b.birthTime?[chart(b).pillars]:natalClockCoverageFor(b).charts;assert.equal(m.status,'prepared-naming-mediation-direction');
  const names=m.occurrences(),alt=new Map((review.sounds.conditional?.onsets??[]).map(x=>[x.index,x.phases]));
  const queries=[];for(const ch of ['sound','meaning'])for(const o of names[ch])for(const [i,f] of phases.entries())for(const [j,axis] of axes.entries())queries.push([q(ch,o.index,f,axis,['all','visible','hidden'][i%3],(i+j)%2===0),q(ch,o.index,phases[(i+1)%5],axes[(j+1)%3],'all',true)]);
  for(const [i,qs] of queries.entries()){
   if(i%9===0)qs.push(q(qs[0].channel==='sound'?'meaning':'sound',0,'Water','structure'));
   const r=m.query(qs);assert.equal(r.status,'compared-naming-mediation-direction');assert.equal(r.namePhasesArePhysicalStems,false);assert.equal(r.polaritySelected,false);assert.equal(r.cellCount,matrix.rows.length*matrix.profiles.length);
   for(const row of r.rows){const c=charts.find(c=>sig(c)===row.signature),cell=matrix.rows.find(x=>x.signature===row.signature).cells.find(p=>p.profile===row.profile),states=[],indiv=[];
    for(const g of row.groups){const indexed=qs.map((q,i)=>({q,i})).filter(({q})=>q.channel===g.channel&&q.occurrence===g.occurrence),entries=g.channel==='sound'?review.sounds.entries:review.meanings.entries,e=entries[g.occurrence],hyp=(g.channel==='sound'?alt.get(g.occurrence):null)??(e.phase?[e.phase]:[]),n=g.channel==='sound'&&e.status==='no-consonant-onset';
     const options=hyp.flatMap(p=>phaseStems(p).map(stem=>({phase:p,stem})));assert.deepEqual(g.options.map(o=>[o.phase,o.hypotheticalStem]),options.map(o=>[o.phase,o.stem]));
     function inspect(actual,d){assert.equal(actual.bridge.state,d.state);assert.deepEqual(actual.bridge.pairs,d.pairs);assert.deepEqual(actual.bridge.triples,d.triples);assert.equal(actual.directionState,d.axis);assert.equal(actual.state,d.result);if(actual.bridge.source)assert.equal(actual.bridge.source.physical,false);checked++;if(d.result==='supported')positive++;if(d.state==='neutral-name-occurrence')neutral++;if(d.state==='name-phase-unresolved')unknown++;if(d.state==='no-natal-restraining-pair')noPair++;triples+=d.triples.length;return d.result;}
     const per=options.map((o,k)=>{const ss=indexed.map(({q},j)=>inspect(g.options[k].conditions[j],direct(q,c,cell,o,n)));assert.equal(g.options[k].state,joint(ss));return ss;});
     if(options.length){const gstate=all(per.map(joint));assert.equal(g.state,gstate);states.push(gstate);for(const [j,{i}] of indexed.entries())indiv[i]=all(per.map(x=>x[j]));if(new Set(per.map(joint)).size>1)split++;if(indexed.length>1&&indexed.every((_,i)=>per.some(x=>x[i]==='supported'))&&!per.some(x=>x.every(s=>s==='supported'))){assert.equal(g.state,'excluded');conflict++;}}
     else {const ss=indexed.map(({q,i},j)=>{const v=inspect(g.missing[j],direct(q,c,cell,null,n));indiv[i]=v;return v;});assert.equal(g.state,joint(ss));states.push(g.state);}
    }
    assert.equal(row.status,joint(states));assert.deepEqual(row.individual,indiv);if(row.status==='excluded')ex++;
   }
   cases++;
  }
  assert.equal(m.query([queries[0][0],queries[0][0]]).status,'withheld');
 }
 console.log({checked,cases,positive,neutral,unknown,split,conflict,noPair,triples,ex});
 assert.ok(checked>1000&&positive>0&&neutral>0&&unknown>0&&noPair>0&&triples>0&&ex>0);
});

test('actual affricate alternatives preserve a positive symbolic path without choosing polarity and exclude incompatible bridge pairs',()=>{
 const b={...birth},name=[{kind:'given',label:'Charles',onsets:['tʃ'],meaning:{label:'river',phase:'Water'}}],m=prepare(b,name);
 const first=q('sound',0,'Wood','moisture'),second=q('sound',0,'Earth','thermal'),a=m.query([first]),b0=m.query([second]),j=m.query([first,second]);
 assert.deepEqual(a.summary,{supported:0,excluded:30,unresolved:9});assert.equal(a.polaritySelected,false);
 let mixed=0,optionConflict=0;
 for(const [i,row] of a.rows.entries()){
  const opts=row.groups[0].options,optsB=b0.rows[i].groups[0].options,combined=j.rows[i].groups[0];
  assert.deepEqual(opts.map(o=>[o.phase,o.hypotheticalStem]),optsB.map(o=>[o.phase,o.hypotheticalStem]));
  if(opts.some(o=>o.state==='supported')&&opts.some(o=>o.state==='excluded')){assert.equal(row.status,'unresolved');mixed++;}
  if(opts.some(o=>o.state==='supported')&&optsB.some(o=>o.state==='supported'))optionConflict++;
  assert.equal(combined.state,'excluded');assert.ok(combined.options.every(o=>o.state==='excluded'));
 }
 const meaning=m.query([q('meaning',0,'Metal','thermal')]);assert.deepEqual(meaning.summary,{supported:39,excluded:0,unresolved:0});
 console.log({mixed,optionConflict,combined:j.summary,declaredMeaning:meaning.summary});assert.ok(mixed>0);
});
