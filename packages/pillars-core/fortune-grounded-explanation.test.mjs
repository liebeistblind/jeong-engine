import test from 'node:test';import assert from 'node:assert/strict';
import {prepareFortuneGroundedExplanation as prepare} from './fortune-grounded-explanation.mjs';
import {prepareRecordedMinutePatternTiming as exact,readRecordedMinutePatternTimingSummary as readExact} from './pattern-recorded-minute-timing.mjs';
import {prepareUnknownClockPatternTiming as unknown,readUnknownClockPatternTimingSummary as readUnknown} from './pattern-unknown-clock-timing.mjs';
import {explainPatternTimingJointCause as cause} from './pattern-timing-joint-cause.mjs';
const states=['supported','excluded','unresolved'],base={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'},edge={zone:base.zone,date:'2000-07-17',time:'18:26'},future={...edge,date:'2024-01-01',time:'12:00'},profile='ordered-roots-base',opts={direction:'forward'};
const d={from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'any-allocation',externalRoots:false,level:'daeun',slot:'visible',match:'source',relation:'same-phase',axes:['thermal']},i={...d,level:'ilun',relation:'controls',axes:['structure']};
const data=x=>Object.fromEntries(x.map(v=>[v.state,v.measure]));
test('localized Fortune alone keeps the actual Daeun boundary, contrast, unknown hour and each source stem',()=>{
 const p=prepare(base,edge,opts).read({profile,requirements:[d]},{locale:'ko'});assert.deepEqual(data(p.joint.coverage),{supported:29874,excluded:30126,unresolved:0});assert.equal(p.conditions[0].groups[0].coverage,'inactive');assert.ok(p.conditions[0].groups[0].reasons.includes('period-inactive'));assert.equal(p.conditions[0].groups[1].measure,29874);assert.ok(p.conditions[0].groups[1].reasons.includes('confirmed'));assert.equal(p.conditions[0].groups[1].references.length,1);
 const u=prepare({...base,birthTime:''},future,opts).read({profile,requirements:[i,d]},{locale:'ja'});assert.deepEqual(data(u.conditions[0].coverage),{supported:12,excluded:0,unresolved:0});assert.deepEqual(data(u.conditions[1].coverage),{supported:0,excluded:0,unresolved:12});assert.deepEqual(data(u.joint.coverage),{supported:0,excluded:0,unresolved:12});assert.ok(u.conditions[1].groups.every(g=>g.reasons.includes('period-withheld')&&g.references.every(r=>r.interval===null)));assert.ok(u.conditions[0].groups.every(g=>g.stem==='Gap'&&g.anchor&&g.observedRelation==='controls'));assert.equal(u.selectedBirthSecond,null);
 const all=prepare(base,edge,opts).read({profile,requirements:[d,{...d,mode:'all'}]},{locale:'en'});assert.deepEqual(data(all.joint.coverage),{supported:0,excluded:60000,unresolved:0});assert.ok(all.conditions[1].groups.some(g=>g.reasons.includes('insufficient-allocation')));
});
test('native language summaries preserve every actual source record, all four time layers and both time domains',()=>{
 let queries=0,results=0,rows=0,facts=0;const covered=new Set(),reasons=new Set();
 for(const birth of [base,{...base,birthDate:'1994-04-05',birthTime:'09:31'},{...base,birthTime:''},{...base,birthDate:'1994-04-05',birthTime:''}])for(const observation of [edge,future]){
  const isExact=!!birth.birthTime,domain=isExact?'recorded-minute':'unknown-clock',src=isExact?exact(birth,observation,opts):unknown(birth,observation,opts),read=isExact?readExact:readUnknown,p=prepare(birth,observation,opts);
  assert.equal(p.status,'prepared-fortune-grounded-explanation');assert.ok(src.status.startsWith('prepared-'));
  for(const level of ['daeun','seun','wolun','ilun'])for(const [slot,relation] of [['visible','same-phase'],['principal','controls'],['intermediate','generates']]){
   const q={...d,level,slot,relation,axes:slot==='visible'?['thermal']:['moisture','structure']},request={profile,requirements:[q]},r=src.query(request),raw=read(r,request),c=cause(domain,r,request);assert.equal(c.status,'checked-pattern-timing-joint-cause');queries++;
   let prior=null;
   for(const locale of ['ko','en','ja']){
    const out=p.read(request,{locale});assert.equal(out.status,'checked-fortune-grounded-explanation',JSON.stringify({birth,observation,q,out}));assert.deepEqual(data(out.joint.coverage),c.joint);assert.deepEqual(data(out.conditions[0].coverage),c.individual[0]);assert.equal(out.joint.cause,c.cause);assert.equal(out.unit,c.unit);assert.equal(out.selectedBirthSecond,null);
    const g=out.conditions[0].groups,expected=raw.rows.map(row=>row.sliceId??row.signature).sort(),actual=g.flatMap(z=>z.references.map(ref=>ref.id)).sort();assert.deepEqual(actual,expected);assert.equal(new Set(actual).size,actual.length);covered.add(level);
    const noLatin=locale==='en'?/[가-힣ぁ-ゟ゠-ヿ]/u:/[a-zA-Z]{2,}/;
    for(const text of [out.scope,out.joint.summary,out.conditions[0].title,...out.joint.coverage.map(x=>x.text).filter(()=>locale!=='en')])assert.ok(!noLatin.test(text),text);
    for(const x of g){
     const matched=raw.rows.filter(row=>x.references.some(ref=>ref.id===(row.sliceId??row.signature)));
     assert.equal(x.measure,matched.reduce((n,row)=>n+(isExact?row.elapsedMs:1),0));assert.ok(x.reasonText.length>0&&x.reasonText.every(t=>!noLatin.test(t)),JSON.stringify(x.reasonText));assert.ok([x.sourceText,x.anchorText,x.anchorRoleText,x.relationText,x.observedRelationText,x.requiredRelationText,...x.axisText.flatMap(a=>[a.label,a.state])].filter(Boolean).every(t=>!noLatin.test(t)));assert.equal(x.relationText===null,!(x.coverage==='checked'&&x.stem&&x.anchor&&x.observedRelation));
     for(const row of matched){const z=row.parts[0];assert.equal(x.state,z.state);assert.equal(x.stem,z.incoming.stem);assert.equal(x.pillar,z.incoming.pillar);assert.equal(x.anchor,z.pattern.selectedCandidate?.stem??null);assert.equal(x.coverage,z.incoming.coverage);assert.equal(x.observedRelation,z.incoming.observedRelation);assert.deepEqual(x.axes,z.direction.axes.map(a=>({axis:a.axis,state:a.state})));const ref=x.references.find(ref=>ref.id===(row.sliceId??row.signature));assert.equal(ref.measure,isExact?row.elapsedMs:1);assert.deepEqual(ref.interval,isExact?{startUtc:row.startUtc,endExclusiveUtc:row.endExclusiveUtc}:null);rows++;}x.reasons.forEach(r=>reasons.add(r));facts+=x.reasons.length;
    }
    const compact={joint:data(out.joint.coverage),group:g.map(({label,measureText,sourceText,anchorText,anchorRoleText,relationText,observedRelationText,requiredRelationText,axisText,reasonText,...other})=>other)};
    if(prior)assert.deepEqual(compact,prior);prior=compact;results++;
   }
  }
 }
 assert.equal(covered.size,4);assert.ok(reasons.has('confirmed')&&reasons.has('period-withheld')&&reasons.has('period-inactive')&&reasons.has('relation-mismatch')&&reasons.has('slot-absent'));console.log(JSON.stringify({queries,localizedResults:results,sourceRows:rows,causeFacts:facts,reasonKinds:[...reasons].sort()}));
});
test('malformed requests and mutated public results cannot change future checked explanations',()=>{
 const p=prepare(base,edge,opts),q={profile,requirements:[d]},a=p.read(q,{locale:'en'});assert.equal(a.status,'checked-fortune-grounded-explanation');const good=structuredClone(a);a.conditions[0].groups[0].stem='invented';a.joint.coverage[0].measure=0;assert.deepEqual(p.read(q,{locale:'en'}),good);assert.equal(p.read(q,{locale:'zh'}).status,'withheld');assert.equal(p.read(q,{locale:'ko',claim:'invented'}).status,'withheld');assert.equal(p.read({profile,requirements:[{...d,level:'unknown'}]}).status,'withheld');assert.equal(prepare(null,edge).status,'withheld');
});
