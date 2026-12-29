import test from 'node:test';import assert from 'node:assert/strict';
import {preparePatternNamingDirection as prepare,readPatternNamingDirectionCell as read} from './pattern-naming-direction.mjs';
import {preparePatternContactReserve as reserve} from './pattern-contact-reserve.mjs';
import {prepareMultiAxisProfileSensitivity as matrix} from './multi-axis-profile-sensitivity.mjs';
const b={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'},profile='ordered-roots-base';
const parts=[{kind:'given',onsets:['tʃ','m','',null],meaning:{label:'Earth image',phase:'Earth'}},{kind:'family',onsets:['k','dʒ'],meaning:{label:'Water image',phase:'Water'}}];
const q={from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'any-allocation',externalRoots:false,channel:'meaning',occurrence:0,match:'source',relation:'same-phase',axes:['thermal']};
const p1={...q,channel:'sound',requireReserve:'ignore',relation:'generates',axes:['structure']},p2={...p1,relation:'generated-by',axes:['thermal']};
test('recorded minute preserves different hypothetical polarity directions, not real new stem',()=>{
 const p=prepare(b,parts),x=p.query({profile,requirements:[q]});assert.equal(x.status,'checked-pattern-naming-direction',x.reason);assert.equal(x.rows.length,1);
 assert.deepEqual(x.joint.elapsedMs,{supported:0,excluded:0,unresolved:60000});
 assert.deepEqual(x.rows[0].occurrences[0].options.map(o=>[o.phase,o.hypotheticalStem,o.state]),[['Earth','Mu','excluded'],['Earth','Gi','supported']]);
 assert.equal(x.rows[0].basis[0].observedGeneration,true);assert.equal(x.namePhasesArePhysicalStems,false);assert.equal(x.polaritySelected,false);assert.equal(x.selectedBirthSecond,null);
 const all=p.query({profile,requirements:[{...q,mode:'all'}]});assert.equal(all.joint.elapsedMs.excluded,60000);assert.equal(all.rows[0].basis[0].observedGeneration,true);
 const y=p.query({profile,requirements:[p1,p2]});assert.equal(y.joint.elapsedMs.excluded,60000);
 assert.deepEqual(y.rows[0].occurrences[0].options.map(o=>[o.phase,o.hypotheticalStem,o.conditions.map(c=>c.state),o.state]),[
 ['Fire','Byeong',['supported','excluded'],'excluded'],['Fire','Jeong',['supported','excluded'],'excluded'],['Metal','Gyeong',['excluded','supported'],'excluded'],['Metal','Sin',['excluded','supported'],'excluded']]);
 assert.deepEqual(y.individual.map(r=>r.elapsedMs.unresolved),[60000,60000]);
 assert.equal(y.rows[0].occurrences[0].options.filter(x=>x.state==='supported').length,0);
 console.log({polarity:x.rows[0].occurrences[0].options.map(o=>[o.hypotheticalStem,o.state]),individual:y.individual.map(r=>r.elapsedMs),joint:y.joint.elapsedMs});
});
const ps={Wood:['Gap','Eul'],Fire:['Byeong','Jeong'],Earth:['Mu','Gi'],Metal:['Gyeong','Sin'],Water:['Im','Gye']},rels=['same-phase','generates','controls','controlled-by','generated-by'],stems=Object.values(ps).flat(),ph=s=>Math.floor(stems.indexOf(s)/2);
const axes=['thermal','moisture','structure','mediation'],all=xs=>xs.length&&xs.every(x=>x==='supported')?'supported':xs.length&&xs.every(x=>x==='excluded')?'excluded':'unresolved';
function independent(raw,cell,r,o,qs){
 const candidates=qs.map(q=>raw.candidates.find(x=>x.category===(q.match==='source'?q.from:q.to)));
 const cap=qs.map((q,i)=>{
  if(!candidates[i]||!raw.pairs.some(x=>x.from===q.from&&x.to===q.to&&x.relation==='generation'))return false;
  if(q.requireReserve==='ignore')return true;
  const model=raw.models[q.mode],z=model.assignments.filter(a=>a.paths.some(x=>x.from===q.from&&x.to===q.to&&x.state==='available-in-hypothesis')&&(!q.externalRoots||raw.candidates.find(x=>x.category===q.from).outsideMonthExact.length&&raw.candidates.find(x=>x.category===q.to).outsideMonthExact.length)).length;
  return q.requireReserve==='any-allocation'?z>0:z===model.assignments.length;
 });
 return o.options.flatMap(phase=>ps[phase].map(stem=>{
  const decisions=qs.map((q,i)=>{
   if(!cap[i]||rels[(ph(candidates[i].stem)-ph(stem)+5)%5]!==q.relation)return 'excluded';
   const st=cell.stems.find(x=>x.stem===stem),v=q.axes.map(a=>st.axes[a].state);
   return v.some(s=>['opposes','neutral'].includes(s))?'excluded':v.every(s=>s==='supports')?'supported':'unresolved';
  });
  return [phase,stem,decisions,decisions.includes('excluded')?'excluded':decisions.every(x=>x==='supported')?'supported':'unresolved'];
 }));
}
test('exact candidate/weight and same occurrence alternative oracle across known and unknown births',()=>{
 const births=[b,{...b,birthTime:''},{...b,birthDate:'1994-04-05',birthTime:'09:31'},{...b,birthDate:'1994-02-14',birthTime:''}];
 let comparisons=0,hypotheses=0,conflicts=0,states={supported:0,excluded:0,unresolved:0};
 for(const birth of births){
  const p=prepare(birth,parts),n=reserve(birth).overview(),m=matrix(birth,{basis:birth.birthTime?'recorded-minute':'standard'}).overview();
  const pairs=[...new Map(n.rows.flatMap(x=>x.pairs.filter(y=>y.relation==='generation')).map(x=>[x.from+'/'+x.to,[x.from,x.to]])).values()];
  if(!pairs.length)pairs.push(['eating-god','direct-wealth']);
  for(const [from,to] of pairs)for(const profile of p.profiles)for(const channel of ['sound','meaning'])for(const o of p.occurrences()[channel])for(const [i,a] of axes.entries())for(const [j,relation] of rels.entries()){
   const one={...q,from,to,channel,occurrence:o.index,relation,match:j%2?'target':'source',mode:i%2?'all':'direct',requireReserve:i===0?'ignore':i===1?'any-allocation':'all-allocations',externalRoots:i===3,axes:[a]};
   const two={...one,relation:rels[(j+3)%5],match:j%2?'target':'source',axes:[axes[i===2?0:(i+1)%axes.length]]};
   const r=p.query({profile,requirements:[one,two]});assert.equal(r.status,'checked-pattern-naming-direction',r.reason);
   for(const row of r.rows){
    const raw=n.rows.find(x=>x.signature===row.signature),cell=m.rows.find(x=>x.signature===row.signature).cells.find(c=>c.profile===profile),ex=independent(raw,cell,row,o,[one,two]),got=row.occurrences[0];
    assert.deepEqual(got.options.map(x=>[x.phase,x.hypotheticalStem,x.conditions.map(z=>z.state),x.state]),ex);
    if(ex.length){assert.equal(got.state,all(ex.map(x=>x[3])));hypotheses+=ex.length;if(ex.some(x=>x[2][0]==='supported')&&ex.some(x=>x[2][1]==='supported')&&ex.every(x=>x[3]==='excluded'))conflicts++;}
    if(birth.birthTime)assert.equal(r.joint.elapsedMs.supported+r.joint.elapsedMs.excluded+r.joint.elapsedMs.unresolved,60000);
    else assert.equal(r.joint.elapsedMs,null);
    states[row.state]++;comparisons++;
   }
  }
 }
 console.log({comparisons,hypotheses,conflicts,states});assert.ok(comparisons>1000&&hypotheses>1000);
});
test('canonical readback and fixed allocation domain; malformed input is withheld',()=>{
 const p=prepare(b,parts),r=p.query({profile,requirements:[q]}),row=r.rows[0],request={signature:row.signature,profile,state:row.state},x=read(r,request);
 assert.equal(x.status,'checked-pattern-naming-direction-cell');r.rows[0].occurrences[0].options[0].phase='forged';assert.deepEqual(read(r,request),x);assert.equal(read(structuredClone(r),request).status,'withheld');
 assert.equal(p.query({profile,requirements:[q,q]}).status,'withheld');assert.equal(p.query({profile,requirements:[q,{...q,mode:'all'}]}).status,'withheld');
 assert.equal(p.query({profile,requirements:[{...q,axes:['thermal','thermal']}]}).status,'withheld');
 assert.equal(p.query({profile,requirements:[{...q,occurrence:999}]}).status,'withheld');
 for(const requirements of [[q,,],[,q],new Array(1),[q,undefined],[q,null]])assert.equal(p.query({profile,requirements}).status,'withheld');
 for(const axes of [['thermal',,],[,'thermal'],new Array(1),['thermal',undefined],['thermal',null]])assert.equal(p.query({profile,requirements:[{...q,axes}]}).status,'withheld');
 const joint=p.query({profile,requirements:[q,{...q,axes:['structure']}]});assert.equal(joint.rows[0].sharedAllocation.joint,1);assert.equal(joint.rows[0].sharedAllocation.allocationCount,1);
});
test('positive and separately withheld cases remain distinct, including multiple name occurrences',()=>{
 const pp=structuredClone(parts);pp[0].meaning.phase='Fire';pp[1].meaning.phase='Fire';
 const p=prepare(b,pp),a={...q,relation:'generates',axes:['structure']},c={...a,occurrence:1};
 const x=p.query({profile,requirements:[a,c]});assert.equal(x.status,'checked-pattern-naming-direction');
 assert.equal(x.joint.elapsedMs.supported,60000);assert.equal(x.rows[0].sharedAllocation.joint,1);assert.equal(x.rows[0].occurrences.length,2);
 const y=p.query({profile,requirements:[a,{...c,axes:['mediation']}]});assert.equal(y.joint.elapsedMs.unresolved,60000);
 const neutral=p.query({profile,requirements:[{...a,channel:'sound',occurrence:2}]});assert.equal(neutral.joint.elapsedMs.excluded,60000);
 console.log({positive:x.joint.elapsedMs,mediation:y.joint.elapsedMs,neutral:neutral.joint.elapsedMs});
});
