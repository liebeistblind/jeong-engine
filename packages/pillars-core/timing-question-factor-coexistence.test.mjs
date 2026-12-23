import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
import {occupiedLifeQuestionEvidence as recheck,coexistingQuestionFactors as coexist} from './timing-question-occupied-evidence.mjs';
const zone='Asia/Seoul', birth={birthDate:'1994-03-09',birthTime:'10:10',zone},at=(date,time)=>({date,time,zone});
const first=at('2025-04-04','01:00'),second=at('2025-04-06','18:00');
const inspect=(end=second)=>compare(birth,first,end,{direction:'reverse'});
const report=v=>v.occupiedLifeQuestions.find(x=>x.id==='creative-project');
const pair=r=>coexist(r,'tools-and-learning','schedule-obligations');
const h=3600000;

test('the obligations can appear without cancelling or extending focus evidence',()=>{
 const v=inspect(),r=report(v),p=pair(r);
 assert.equal(p.status,'checked');
 assert.deepEqual(p.totals,{together:159085814,'focus-only':74914186,'check-only':0,'not-observed':0,unresolved:0});
 assert.equal(Object.values(p.totals).reduce((a,b)=>a+b,0),65*h);
 assert.equal(p.spans[0].check.status,'not-observed');
 assert.equal(p.spans[1].status,'together');
 assert.equal(p.spans[1].startUtc,'2025-04-04T12:48:34.186Z');
 assert.ok(p.spans.at(-1).focus.evidence.length>1);
 assert.deepEqual(coexist(r,'tools-and-learning','project-resources').totals,{...p.totals,together:65*h,'focus-only':0});
});

test('an unavailable slot cannot turn an unresolved point to check into focus-only time',()=>{
 const v=inspect(),copy=structuredClone(v.jointPersonalPath);
 copy.spans[0].roles.seun=null;
 const p=pair(recheck(copy,'creative-project'));
 assert.equal(p.status,'partial');
 assert.equal(p.totals.unresolved,74914186);
 assert.equal(p.totals['focus-only'],0);
 assert.equal(p.spans[0].focus.status,'present');
 assert.equal(p.spans[0].check.status,'unresolved');
});

test('two witnessed factors may coexist even with an unrelated unverified role slot',()=>{
 const v=inspect(),copy=structuredClone(v.jointPersonalPath);
 copy.spans[1].roles.ilun=null;
 const r=recheck(copy,'creative-project'),p=pair(r);
 assert.equal(r.status,'partial');
 assert.deepEqual(p.totals,pair(report(v)).totals);
 assert.equal(p.spans[1].status,'together');
});

test('missing observation time withholds both sides and wrong question factors are rejected',()=>{
 const r=report(inspect(at('2025-04-06',''))),p=pair(r);
 assert.equal(p.status,'path-unavailable');
 assert.deepEqual(p.spans,[]);
 assert.throws(()=>coexist(r,'project-resources','training-constraints'),RangeError);
});

test('the same question can begin with obligations alone before support appears on another checked chart path',()=>{
 const v=compare(birth,at('2025-03-03','01:00'),at('2025-03-05','23:00'),{direction:'forward'});
 const result=pair(report(v));
 assert.deepEqual(result.totals,{together:169200000,'focus-only':0,'check-only':82800000,'not-observed':0,unresolved:0});
 assert.equal(result.spans[0].focus.status,'not-observed');
 assert.equal(result.spans[0].check.status,'present');
 assert.equal(result.spans[1].status,'together');
});

test('continuous coexistence windows give the exact change time without multiplying counts',()=>{
 const p=pair(report(inspect())),time='2025-04-04T12:48:34.186Z';
 assert.deepEqual(p.intervals.map(r=>[r.status,r.startUtc,r.endExclusiveUtc,r.elapsedMs]),[
   ['focus-only','2025-04-03T16:00:00.000Z',time,74914186],
   ['together',time,'2025-04-06T09:00:00.000Z',159085814],
 ]);
 assert.equal(p.intervals.reduce((sum,r)=>sum+r.elapsedMs,0),p.coverage.elapsedMs);
 const other=coexist(report(inspect()),'tools-and-learning','project-resources');
 assert.equal(other.spans.length>1,true);
 assert.deepEqual(other.intervals.map(x=>[x.status,x.elapsedMs]),[['together',65*h]]);
});

test('different kinds of unresolved evidence stay in adjacent separate windows',()=>{
 const ref={level:'ilun',slot:'principal'};
 const span=(start,end,lane)=>({startUtc:start,endExclusiveUtc:end,elapsedMs:3600000,
  evidence:[lane==='relevant'?{lane,id:'tools-and-learning'}:{lane,id:'schedule-obligations'}],unknown:[ref]});
 const a='2025-04-03T16:00:00.000Z',b='2025-04-03T17:00:00.000Z',c='2025-04-03T18:00:00.000Z';
 const p=pair({id:'creative-project',status:'partial',spans:[span(a,b,'relevant'),span(b,c,'check')]});
 assert.deepEqual(p.intervals.map(r=>[r.status,r.focus,r.check,r.together]),[
  ['unresolved','present','unresolved','unresolved'],['unresolved','unresolved','present','unresolved'],
 ]);
 assert.equal(p.totals.unresolved,2*h);
});

test('coexisting factors distinguish shared timing periods from independent timing periods',()=>{
 const r=inspect().occupiedLifeQuestions.find(row=>row.id==='resource-commitment');
 const testReport=report=>coexist(report,'resource-allocation','competing-demands');
 const v=testReport(r);
 assert.deepEqual(v.periodSources,{'same-period':161314186,'different-periods-only':72685814,'period-unresolved':0});
 assert.equal(Object.values(v.periodSources).reduce((sum,x)=>sum+x,0),v.totals.together);
 assert.ok(v.spans.some(({origins})=>origins?.commonPeriods.includes('ilun')));
 assert.deepEqual(v.sourceIntervals.map(({status,commonPeriods,startUtc,endExclusiveUtc})=>
  [status,commonPeriods.join(','),startUtc,endExclusiveUtc]),[
   ['same-period','wolun','2025-04-03T16:00:00.000Z','2025-04-04T12:48:34.186Z'],
   ['different-periods-only','','2025-04-04T12:48:34.186Z','2025-04-04T15:00:00.000Z'],
   ['same-period','ilun','2025-04-04T15:00:00.000Z','2025-04-05T15:00:00.000Z'],
   ['different-periods-only','','2025-04-05T15:00:00.000Z','2025-04-06T09:00:00.000Z'],
  ]);
 assert.equal(v.sourceIntervals.reduce((sum,x)=>sum+x.elapsedMs,0),v.totals.together);

 const s=r.spans.at(-1),p=v.spans.at(-1);
 assert.equal(p.origins.status,'different-periods-only');
 const withUnknown=(...more)=>testReport({...r,spans:[{...s,unknown:[...s.unknown,...more]}]});
 const a={level:'seun',slot:'visible'},b={level:'seun',slot:'principal'};
 const span={...s,evidence:[
  {id:'resource-allocation',lane:'relevant',origins:[{level:'daeun',slot:'visible'}]},
  {id:'competing-demands',lane:'check',origins:[{level:'wolun',slot:'visible'}]},
 ],unknown:[]};
 const pair=(...unknown)=>testReport({...r,spans:[{...span,unknown}]});
 assert.equal(pair(a).spans[0].origins.status,'different-periods-only');
 assert.equal(pair(a,b).spans[0].origins.status,'period-unresolved');
 assert.equal(pair({level:'daeun',slot:'principal'}).spans[0].origins.status,'period-unresolved');
 assert.equal(withUnknown(a).totals.together,s.elapsedMs);
});

test('both exact roles can persist when different periods converge into a common Seun at Ipchun',()=>{
 const v=compare(birth,at('2027-02-03','01:00'),at('2027-02-05','18:00'),{direction:'reverse'});
 const r=v.occupiedLifeQuestions.find(x=>x.id==='career-transition');
 const selected=r=>coexist(r,'transferable-output','resources-for-transition');
 const data=selected(r),utc='2027-02-04T01:46:24.431Z';
 const read=x=>x.retainedSourceTransitions.find(row=>row.utc===utc);
 const change=read(data);
 assert.deepEqual(change,{
  utc,level:'seun',direction:'converged',
  focus:{role:{dayStem:'Gap',stem:'Jeong',id:'hurting-officer',label:'Hurting Officer'},
   before:[{level:'seun',slot:'principal'}],after:[{level:'seun',slot:'visible'}]},
  check:{role:{dayStem:'Gap',stem:'Gi',id:'direct-wealth',label:'Direct Wealth'},
   before:[{level:'wolun',slot:'principal'}],after:[{level:'seun',slot:'principal'}]},
 });
 assert.ok(data.intervals.some(row=>row.startUtc<utc&&row.endExclusiveUtc>utc&&row.status==='together'));
 assert.equal(Object.values(data.periodSources).reduce((a,b)=>a+b,0),data.totals.together);
 const withheld=structuredClone(v.jointPersonalPath);
 withheld.spans.find(row=>row.startUtc===utc).roles.seun.principal=null;
 assert.equal(read(selected(recheck(withheld,'career-transition'))),undefined);
 const unrelated=structuredClone(r);
 const after=unrelated.spans.find(row=>row.startUtc===utc);
 const retained=after.evidence.find(row=>row.id==='resources-for-transition'&&row.role.stem==='Gi');
 retained.origins=[{level:'wolun',slot:'principal'}];
 after.evidence.push({...retained,role:{dayStem:'Gap',stem:'Mu',id:'indirect-wealth',label:'Indirect Wealth'},
  origins:[{level:'seun',slot:'principal'}]});
 assert.equal(selected(unrelated).spans.find(row=>row.startUtc===utc).origins.status,'same-period');
 assert.equal(read(selected(unrelated)),undefined,'a different role cannot lend its common period to the retained role');
});

test('retained roles can separate from a shared Ilun while both remain available',()=>{
 const v=compare({...birth,birthDate:'1994-03-18'},at('2027-02-03','01:00'),at('2027-02-05','18:00'),{direction:'reverse'});
 const r=v.occupiedLifeQuestions.find(x=>x.id==='shared-commitments');
 const pair=coexist(r,'shared-pace','pressure-or-boundaries');
 const utc='2027-02-03T15:00:00.000Z';
 const item=pair.retainedSourceTransitions.find(row=>row.utc===utc);
 assert.deepEqual([item.direction,item.level,item.focus.role.id,item.check.role.id],['separated','ilun','peer','seven-killings']);
 assert.deepEqual(item.focus.after,[{level:'daeun',slot:'principal'}]);
 assert.deepEqual(item.check.after,[{level:'wolun',slot:'principal'}]);
 assert.ok(pair.intervals.some(row=>row.startUtc<utc&&row.endExclusiveUtc>utc&&row.status==='together'));
});

test('both checked annual roles persist while a daily source joins and leaves without adding elapsed time',()=>{
 const from=at('2027-03-28','12:00'),to=at('2027-03-30','12:00');
 const known={...birth,dayRule:'midnight'};
 const v=compare(known,from,to,{direction:'reverse'});
 const r=v.occupiedLifeQuestions.find(x=>x.id==='career-transition');
 const read=report=>coexist(report,'transferable-output','resources-for-transition');
 const result=read(r),events=result.retainedSourceTransitions;
 const simplify=({utc,level,direction,retainedLevel,focus,check})=>({
  utc,level,direction,retainedLevel,
  focus:[focus.role.id,focus.before.map(o=>o.level+':'+o.slot),focus.after.map(o=>o.level+':'+o.slot)],
  check:[check.role.id,check.before.map(o=>o.level+':'+o.slot),check.after.map(o=>o.level+':'+o.slot)],
 });
 assert.deepEqual(events.map(simplify),[
  {utc:'2027-03-28T15:00:00.000Z',level:'ilun',direction:'daily-added',retainedLevel:'seun',
   focus:['hurting-officer',['seun:visible','ilun:principal'],['seun:visible','ilun:visible']],
   check:['direct-wealth',['seun:principal'],['seun:principal','ilun:principal']]},
  {utc:'2027-03-29T15:00:00.000Z',level:'ilun',direction:'daily-ended',retainedLevel:'seun',
   focus:['hurting-officer',['seun:visible','ilun:visible'],['seun:visible']],
   check:['direct-wealth',['seun:principal','ilun:principal'],['seun:principal']]},
 ]);
 assert.deepEqual(result.sourceIntervals.map(({commonPeriods,elapsedMs})=>[commonPeriods,elapsedMs/h]),
  [[['seun'],12],[['seun','ilun'],24],[['seun'],12]]);
 assert.equal(result.totals.together,48*h);
 assert.equal(result.intervals.length,1);
 const raw=structuredClone(v.jointPersonalPath);
 raw.spans[0].roles.ilun.principal=null;
 assert.deepEqual(read(recheck(raw,'career-transition')).retainedSourceTransitions.map(simplify),[simplify(events[1])]);
 const noShared=structuredClone(r);
 const middle=noShared.spans[1].evidence.find(x=>x.role.id==='direct-wealth');
 middle.origins=middle.origins.filter(o=>o.level!=='seun');
 assert.equal(read(noShared).retainedSourceTransitions.some(x=>x.direction.startsWith('daily-')),false);
});

test('annual to monthly source handoff preserves both exact Ten Gods and the same occupied time',()=>{
 const born={...birth,birthDate:'1994-03-18',dayRule:'midnight'};
 const v=compare(born,at('2025-02-03','10:00'),at('2025-02-05','18:00'),{direction:'reverse'});
 const input=v.occupiedLifeQuestions.find(row=>row.id==='career-transition');
 const evaluate=r=>coexist(r,'transferable-output','new-requirements');
 const cut='2025-02-03T14:10:29.634Z',result=evaluate(input);
 const atCut=r=>r.retainedSourceTransitions.find(row=>row.utc===cut);
 assert.deepEqual(atCut(result),{
  utc:cut,level:'wolun',priorLevel:'seun',direction:'shared-period-handoff',
  focus:{role:{dayStem:'Gye',stem:'Gap',id:'hurting-officer',label:'Hurting Officer'},
   before:[{level:'daeun',slot:'visible'},{level:'seun',slot:'visible'}],
   after:[{level:'daeun',slot:'visible'},{level:'wolun',slot:'principal'}]},
  check:{role:{dayStem:'Gye',stem:'Mu',id:'direct-officer',label:'Direct Officer'},
   before:[{level:'seun',slot:'principal'}],after:[{level:'wolun',slot:'visible'}]},
 });
 assert.deepEqual(result.sourceIntervals.slice(0,2).map(row=>row.commonPeriods),[['seun'],['wolun']]);
 assert.deepEqual(result.intervals.map(({status,elapsedMs})=>[status,elapsedMs]),[['together',56*h]]);
 const withheld=structuredClone(v.jointPersonalPath);
 withheld.spans.find(row=>row.startUtc===cut).roles.seun.visible=null;
 assert.equal(atCut(evaluate(recheck(withheld,'career-transition'))),undefined);
 const changed=structuredClone(input),span=changed.spans.find(row=>row.startUtc===cut);
 const other=span.evidence.find(row=>row.lane==='check'&&row.role.id==='direct-officer');
 other.role={dayStem:'Gye',stem:'Gi',id:'seven-killings',label:'Seven Killings'};
 const sameFactor=evaluate(changed);
 assert.deepEqual(sameFactor.sourceIntervals.slice(0,2).map(row=>row.commonPeriods),[['seun'],['wolun']]);
 assert.equal(atCut(sameFactor),undefined,'do not borrow a shared horizon from a different exact role');
 const reverse=compare(birth,at('2033-02-03','10:00'),at('2033-02-05','18:00'),{direction:'reverse'});
 const reversed=coexist(reverse.occupiedLifeQuestions.find(row=>row.id==='career-transition'),
  'preparation','resources-for-transition').retainedSourceTransitions.filter(row=>row.direction==='shared-period-handoff');
 assert.deepEqual(reversed.map(({utc,level,priorLevel,focus,check})=>[utc,priorLevel,level,focus.role.id,check.role.id]),
  [['2033-02-03T12:42:13.707Z','wolun','seun','direct-resource','direct-wealth']]);
});

test('monthly overlap can join or leave while the same annual pair continues',()=>{
 const born={...birth,dayRule:'midnight'};
 const examine=(from,to)=>compare(born,at(from,'00:00'),at(to,'12:00'),{direction:'reverse'});
 const read=r=>coexist(r,'transferable-output','resources-for-transition');
 const question=v=>v.occupiedLifeQuestions.find(row=>row.id==='career-transition');
 const checks=[
  ['2027-07-07','2027-07-08','2027-07-07T07:36:49.151Z','monthly-added'],
  ['2027-08-07','2027-08-08','2027-08-07T17:26:25.904Z','monthly-ended'],
 ];
 for(const [from,to,cut,direction] of checks){
  const result=examine(from,to),report=question(result),view=read(report);
  const atCut=data=>data.retainedSourceTransitions.find(row=>row.utc===cut);
  const row=atCut(view);
  assert.deepEqual([row.level,row.direction,row.retainedLevel,row.focus.role.id,row.check.role.id],
   ['wolun',direction,'seun','hurting-officer','direct-wealth']);
  const all=[row.focus,row.check],wide=direction==='monthly-added'?'after':'before',narrow=wide==='after'?'before':'after';
  assert.equal(all.filter(role=>role[wide].some(o=>o.level==='wolun')).length,2);
  assert.equal(all.filter(role=>role[narrow].some(o=>o.level==='wolun')).length,direction==='monthly-added'?1:0);
  assert.deepEqual(view.intervals.map(({status,elapsedMs})=>[status,elapsedMs]),[['together',36*h]]);
  assert.equal(view.totals.together,36*h);
  const missing=structuredClone(result.jointPersonalPath);
  missing.spans.find(span=>span.startUtc===cut).roles.wolun.visible=null;
  assert.equal(atCut(read(recheck(missing,'career-transition'))),undefined);
  const broken=structuredClone(report),span=broken.spans.find(s=>s.startUtc===cut);
  const other=span.evidence.find(e=>e.role.id==='direct-wealth');
  other.origins=other.origins.filter(o=>o.level!=='seun');
  assert.equal(read(broken).retainedSourceTransitions.some(o=>o.utc===cut&&o.direction===direction),false);
 }
});


test('Ilun can briefly join the same two exact roles already present in both Seun and Wolun',()=>{
 const v=compare({...birth,dayRule:'midnight'},at('2027-07-26','12:00'),at('2027-07-28','12:00'),{direction:'reverse'});
 const q=v.occupiedLifeQuestions.find(x=>x.id==='career-transition');
 const read=r=>coexist(r,'transferable-output','resources-for-transition');
 const a='2027-07-26T15:00:00.000Z',b='2027-07-27T15:00:00.000Z';
 const expected=[[a,'daily-added'],[b,'daily-ended']];
 assert.deepEqual(read(q).retainedSourceTransitions.map(({utc,direction,retainedLevels,focus,check})=>
  [utc,direction,retainedLevels,focus.role.id,check.role.id]),expected.map(([utc,direction])=>
   [utc,direction,['seun','wolun'],'hurting-officer','direct-wealth']));
 assert.equal(read(q).totals.together,48*h);
 assert.deepEqual(read(q).sourceIntervals.map(row=>[row.commonPeriods,row.elapsedMs/h]),[
  [['seun','wolun'],12],[['seun','wolun','ilun'],24],[['seun','wolun'],12]]);
 const unknown=structuredClone(v.jointPersonalPath);
 unknown.spans.find(x=>x.startUtc===a).roles.wolun.visible=null;
 const narrowed=read(recheck(unknown,'career-transition')).retainedSourceTransitions.find(x=>x.utc===a);
 assert.equal(narrowed?.retainedLevel,'seun');
 assert.equal(narrowed?.retainedLevels,undefined);
 const slotChanged=structuredClone(q);
 const role=slotChanged.spans.find(x=>x.startUtc===a).evidence.find(x=>x.role.id==='hurting-officer');
 role.origins.find(o=>o.level==='wolun').slot='principal';
 assert.ok(!read(slotChanged).retainedSourceTransitions.some(x=>x.utc===a));
});
