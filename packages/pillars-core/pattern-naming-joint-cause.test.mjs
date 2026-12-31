import test from 'node:test';import assert from 'node:assert/strict';
import {preparePatternNamingDirection as prepare,readPatternNamingDirectionSummary as read} from './pattern-naming-direction.mjs';
import {explainPatternNamingJointCause as explain} from './pattern-naming-joint-cause.mjs';
const b={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'},profile='ordered-roots-base';
const parts=[{kind:'given',onsets:['tʃ','m','',null],meaning:{label:'Earth image',phase:'Earth'}},{kind:'family',onsets:['k','dʒ'],meaning:{label:'Water image',phase:'Water'}}];
const q={from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'any-allocation',externalRoots:false,channel:'meaning',occurrence:0,match:'source',relation:'same-phase',axes:['thermal']};
const p1={...q,channel:'sound',requireReserve:'ignore',relation:'generates',axes:['structure']},p2={...p1,relation:'generated-by',axes:['thermal']};
function check(p,requirements,profileId=profile){const req={profile:profileId,requirements},r=p.query(req),x=explain(r,req);assert.equal(x.status,'checked-pattern-naming-joint-cause',JSON.stringify(x));return {x,r,req};}
test('same occurrence has distinct phase hypotheses, not a missing chart or physical change',()=>{
 const p=prepare(b,parts),{x}=check(p,[p1,p2]);
 assert.equal(x.joint.excluded,60000);assert.equal(x.reasonCoverage['different-symbolic-hypotheses'],60000);
 assert.deepEqual(x.rows[0].occurrences[0].individual.map(i=>i.supportingHypotheses),[['Byeong','Jeong'],['Gyeong','Sin']]);
 assert.equal(x.rows[0].occurrences[0].sharedSupportingHypotheses.length,0);
 assert.equal(x.polaritySelected,false);assert.equal(x.namePhasesArePhysicalStems,false);
 const y=check(p,[q]).x;assert.equal(y.joint.unresolved,60000);assert.equal(y.reasonCoverage['symbolic-alternatives-disagree'],60000);assert.equal(y.reasonCoverage['different-symbolic-hypotheses'],undefined);
 console.log({disjoint:x.reasonCoverage,ambiguous:y.reasonCoverage});
});
test('known positive, neutral, absent, missing and unknown candidate units',()=>{
 const pp=structuredClone(parts);pp[0].meaning.phase='Fire';pp[1].meaning.phase='Fire';
 const p=prepare(b,pp),a={...q,relation:'generates',axes:['structure']},c={...a,occurrence:1};
 const x=check(p,[a,c]).x;assert.equal(x.joint.supported,60000);
 const y=check(p,[a,{...c,axes:['mediation']}]).x;assert.equal(y.joint.unresolved,60000);
 const z=check(p,[{...a,channel:'sound',occurrence:2}]).x;assert.equal(z.joint.excluded,60000);assert.equal(z.reasonCoverage['neutral-no-onset'],60000);
 const unknown=check(prepare({...b,birthTime:''},pp),[a,c]).x;assert.equal(unknown.elapsedMs,null);assert.equal(unknown.unit,'whole-chart-candidate');assert.equal(Object.values(unknown.joint).reduce((s,v)=>s+v,0),unknown.candidateCount);
 console.log({mediation:y.reasonCoverage,unknown:unknown.joint});
});
test('query identity and immutable full summary, not arbitrary caller ordering',()=>{
 const p=prepare(b,parts),{x,r,req}=check(p,[p1,p2]);r.rows[0].occurrences[0].options[0].state='supported';
 assert.deepEqual(explain(r,req),x);
 assert.equal(explain(structuredClone(r),req).status,'withheld');
 assert.equal(explain(r,{...req,requirements:[p2,p1]}).status,'withheld');
 assert.equal(read(r,{...req,extra:true}).status,'withheld');
 assert.equal(read(r,{...req,requirements:[{...p1,occurrence:Number.MAX_SAFE_INTEGER},p2]}).status,'withheld');
 for(const requirements of [Array(2),[p1,,],[,p2],[p1,undefined],[undefined,p2]]){assert.equal(read(r,{...req,requirements}).status,'withheld');assert.equal(explain(r,{...req,requirements}).status,'withheld');}
});
test('previous recorded-minute direction fixture separates unavailable and checked negative across profiles',async()=>{
 const {prepareRecordedMinuteNamingDirection:prepare,readRecordedMinuteNamingDirectionCell:read}=await import('./recorded-minute-naming-direction.mjs');
 const birth={...b,birthDate:'1994-04-05',birthTime:'09:31'},p=prepare(birth,[{kind:'given',label:'Charles',onsets:['tʃ'],meaning:{label:'garden',phase:'Wood'}}]),q=(channel,axis)=>({channel,occurrence:0,axis});
 const mean=p.query([q('meaning','structure')]),joint=p.query([q('sound','thermal'),q('sound','moisture')]),base=mean.coverage.profiles.find(x=>x.profile==='ordered-roots-base'),principal=mean.coverage.profiles.find(x=>x.profile==='principal-emphasis');
 assert.deepEqual(base.totals,{supported:0,excluded:0,unresolved:60000});
 assert.deepEqual(principal.totals,{supported:8194,excluded:0,unresolved:51806});
 assert.equal(joint.coverage.profiles.find(x=>x.profile==='principal-emphasis').totals.excluded,60000);
 const details=base.runs.flatMap(r=>r.signatures.map(signature=>read(mean,{signature,profile:base.profile,state:r.state})));
 assert.ok(details.every(d=>d.status==='checked-recorded-minute-naming-direction-cell'&&d.evidence.every(e=>e.status==='unresolved')));
 const states=details.flatMap(d=>d.evidence.flatMap(e=>e.options.flatMap(o=>o.directions.map(v=>v.state))));
 assert.ok(states.length>0&&states.every(s=>s==='not-directional'));
 console.log({base:base.totals,principal:principal.totals,baseExactDirections:states});
});
test('independent per-option intersection and reason units across actual charts and profiles',()=>{
 const births=[b,{...b,birthTime:''},{...b,birthDate:'1994-02-14',birthTime:''},{...b,birthDate:'1994-04-05',birthTime:'09:31'}];
 const relations=['same-phase','generates','generated-by','controls','controlled-by'],axes=['thermal','moisture','structure','mediation'];
 let groups=0,candidates=0,hypotheses=0,disjoint=0;
 for(const birth of births){const p=prepare(birth,parts);for(const prof of p.profiles)for(const [a,c] of [[p1,p2],...relations.flatMap(relation=>axes.map((axis,i)=>[{...p1,relation,axes:[axis]},{...p2,relation:relations[(relations.indexOf(relation)+2)%relations.length],axes:[axes[(i+1)%axes.length]]}]))]){
  const {x,r}=check(p,[a,c],prof);groups++;
  let actual=0;
  for(const row of r.rows){const got=x.rows.find(v=>v.signature===row.signature),o=row.occurrences[0],supports=o.conditions.map(i=>new Set(o.options.filter(v=>v.conditions.find(z=>z.index===i).state==='supported').map(v=>v.hypotheticalStem)));
   const intersection=o.options.filter(v=>supports.every(s=>s.has(v.hypotheticalStem))).map(v=>v.hypotheticalStem);
   assert.deepEqual(got.occurrences[0].sharedSupportingHypotheses,intersection);
   const conflict=supports.every(s=>s.size>0)&&o.options.every(v=>v.conditions.some(c=>c.state==='excluded'));
   assert.equal(got.occurrences[0].reasons.includes('different-symbolic-hypotheses'),conflict);
   if(conflict){actual+=birth.birthTime?row.intervals.reduce((n,v)=>n+v.elapsedMs,0):1;disjoint++;}
   candidates++;hypotheses+=o.options.length;
  }
  assert.equal(x.reasonCoverage['different-symbolic-hypotheses']??0,actual);
 }}
 console.log({groups,candidates,hypotheses,disjoint});assert.ok(groups>=200&&hypotheses>=1000&&disjoint>0);
});
