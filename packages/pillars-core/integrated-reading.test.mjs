import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers,comparePersonalTimingObservations} from './timing-analysis.mjs';
import {integratedQuestionReading,compareIntegratedQuestionReadings} from './integrated-reading.mjs';

const zone='Asia/Seoul';
const birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const at=(date,time='12:00')=>({date,time,zone});
const pick=(r,id)=>r.factors.find(row=>row.id===id);
const assertions=(report)=>{
 assert.ok(!report.natal.roles.some(x=>x.position==='day'&&x.slot==='visible'));
 assert.equal(report.natal.coverage.length,7);
 assert.ok(report.factors.every(f=>f.background.every(x=>x.level!=='ilun')&&f.nearTerm.every(x=>x.level==='ilun')));
};

test('the observed Daeun and calendar evidence qualify a work reading without substituting the chosen reference decade',()=>{
 const one=analyzeTimingLayers(birth,at('2025-04-05'),{direction:'reverse',order:9});
 const two=analyzeTimingLayers(birth,at('2025-04-05'),{direction:'reverse',order:2});
 const r=one.careerReading;assertions(r);
 assert.notEqual(one.layers.daeun.pillar.pillar,two.layers.daeun.pillar.pillar);
 assert.deepEqual(r,two.careerReading);
 assert.equal(r.coverage.find(x=>x.level==='daeun').pillar,'Gap Ja');
 assert.ok(r.natal.questionAnchor.branch);
 const work=pick(r,'new-requirements');
 assert.ok(work.background.some(x=>x.level==='wolun'&&x.slot==='visible'));
 assert.ok(pick(r,'resources-for-transition').background.some(x=>x.level==='wolun'&&x.slot==='principal'));
 assert.ok(r.interpretation.background.cautions.includes('new-requirements'));
 assert.ok(r.interpretation.background.cautions.includes('resources-for-transition'));
 const none=analyzeTimingLayers(birth,at('2025-04-05')).careerReading;
 assert.equal(none.coverage[0].reason,'not-selected');
 assert.equal(none.interpretation.background.complete,false);
 assert.deepEqual(none.natal,r.natal);
});

test('one clock change can add a caveat to the same confirmed natal basis without turning it into a person verdict',()=>{
 const comparison=comparePersonalTimingObservations(birth,at('2025-04-03'),at('2025-04-05'),{direction:'reverse'});
 const {before,after,changes}=comparison.careerReading;
 assert.deepEqual(before.natal,after.natal);assert.equal(changes.status,'comparable');
 const x=pick(changes,'new-requirements');
 assert.ok(!x.background.before.some(c=>c.level==='wolun'));
 assert.ok(x.background.after.some(c=>c.level==='wolun'));
 assert.ok(['newly-seen','changed-sources'].includes(x.background.status));
 const untimed=analyzeTimingLayers({...birth,birthTime:''},at('2025-04-05'),{direction:'reverse'}).careerReading;
 assert.equal(untimed.natal.coverage.filter(x=>x.position==='hour'&&x.status==='unconfirmed').length,2);
 assert.equal(untimed.interpretation.background.complete,false);
 assert.equal(compareIntegratedQuestionReadings(before,untimed).status,'natal-basis-changed');
});

test('an unavailable longer period cannot make a new timing source an established appearance',()=>{
 const record={tenGods:{anchor:{stem:'Gye'},byPillar:{
  year:{visible:{id:'indirect-resource',target:{stem:'Sin'},relation:'target-generates-day'}},
  month:{visible:{id:'direct-resource',target:{stem:'Gyeong'},relation:'target-generates-day'}},
 }}};
 const role={slot:'visible',factor:'preparation',roleId:'direct-resource',stem:'Gyeong'};
 const row=(level,leads=[])=>({level,pillar:'Gyeong Sin',dayStem:'Gye',checkedSlots:['visible','principal'],leads,checks:[]});
 const first=integratedQuestionReading(record,{id:'career-transition',byLevel:[row('seun'),row('wolun'),row('ilun')]},{status:'not-selected'});
 const later=integratedQuestionReading(record,{id:'career-transition',byLevel:[row('seun'),row('wolun',[role]),row('ilun')]},{status:'not-selected'});
 const factor=pick(later,'preparation');
 assert.deepEqual(factor.background[0].natalSources.map(x=>x.position),['month']);
 assert.equal(factor.background[0].natalConnection,'exact-role-in-natal');
 const partial=pick(compareIntegratedQuestionReadings(first,later),'preparation').background;
 assert.equal(partial.status,'before-unconfirmed');
 assert.deepEqual(partial.slotChanges,[{level:'wolun',slot:'visible',status:'appeared'}]);
 const earlierUnchecked=integratedQuestionReading(record,{id:'career-transition',byLevel:[row('seun'),
  {...row('wolun'),checkedSlots:['principal']},row('ilun')]},{status:'not-selected'});
 assert.deepEqual(pick(compareIntegratedQuestionReadings(earlierUnchecked,later),'preparation').background.slotChanges,
  [{level:'wolun',slot:'visible',status:'earlier-unchecked'}]);
 assert.deepEqual(pick(compareIntegratedQuestionReadings(later,earlierUnchecked),'preparation').background.slotChanges,
  [{level:'wolun',slot:'visible',status:'later-unchecked'}]);
 assert.deepEqual(pick(compareIntegratedQuestionReadings(later,first),'preparation').background.slotChanges,
  [{level:'wolun',slot:'visible',status:'ended'}]);
 assert.deepEqual(pick({factors:later.threads},'preparation'),{id:'preparation',lane:'lead',reach:'background',
  natalBasis:'exact-role-echo',longerLevels:['wolun']});
 const instant=integratedQuestionReading(record,{id:'career-transition',byLevel:[row('seun'),row('wolun'),row('ilun',[role])]},{status:'not-selected'});
 assert.equal(instant.threads.find(x=>x.id==='preparation').reach,'day-with-background-unconfirmed');
 const canonicalDay=integratedQuestionReading(record,{id:'career-transition',byLevel:[row('daeun'),row('seun'),row('wolun'),row('ilun',[role])]},{status:'at-observation'});
 assert.equal(canonicalDay.threads.find(x=>x.id==='preparation').reach,'observed-only-today');
 const mixed=integratedQuestionReading(record,{id:'career-transition',byLevel:[row('seun'),{
  ...row('wolun',[role]),checks:[{slot:'principal',factor:'new-requirements',roleId:'direct-officer',stem:'Mu'}],
 },row('ilun')]},{status:'not-selected'});
 assert.deepEqual(mixed.concurrentCautions,[{level:'wolun',support:['preparation'],caution:['new-requirements']}]);
});

test('the same calendar birthday with a different birth hour changes natal witnesses, not the observation clock',()=>{
 const atSameTime=at('2025-04-05');
 const earlier=analyzeTimingLayers({...birth,birthTime:'03:10'},atSameTime,{direction:'reverse'}).careerReading;
 const later=analyzeTimingLayers(birth,atSameTime,{direction:'reverse'}).careerReading;
 assert.equal(earlier.natal.dayStem,later.natal.dayStem);
 assert.deepEqual(earlier.natal.questionAnchor,later.natal.questionAnchor);
 const only=(report,isHour)=>report.natal.roles.filter(row=>(row.position==='hour')===isHour);
 assert.deepEqual(only(earlier,false),only(later,false));
 assert.notDeepEqual(only(earlier,true),only(later,true));
 assert.deepEqual(earlier.coverage.slice(1).map(x=>x.pillar),later.coverage.slice(1).map(x=>x.pillar));
 assert.equal(compareIntegratedQuestionReadings(earlier,later).status,'natal-basis-changed');
});

test('monthly work requirements can newly appear at the checked stem even with no Daeun selected',()=>{
 const {careerReading:c}=comparePersonalTimingObservations(birth,at('2025-04-03'),at('2025-04-05'));
 const relevant=pick(c.changes,'new-requirements').background;
 assert.equal(c.before.coverage[0].reason,'not-selected');
 assert.equal(relevant.status,'before-unconfirmed');
 assert.deepEqual(relevant.slotChanges,[{level:'wolun',slot:'visible',status:'appeared'}]);
 assert.equal(relevant.after.find(x=>x.level==='wolun'&&x.slot==='visible').rootContext.status,'root-confirmed');
});
