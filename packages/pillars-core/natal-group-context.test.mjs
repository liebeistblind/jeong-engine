import test from 'node:test';
import assert from 'node:assert/strict';
import {natalGroupedInteractionsFromPhysical,seasonalMeetingObserved,harmonyPrerequisites} from './natal-group-context.mjs';
import {chart,natalRootExposureFor,natalGroupedInteractionsFor} from './index.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';
const groupedNatalInteraction=input=>natalGroupedInteractionsFor(chart(input));
const b=(birthDate,birthTime)=>({birthDate,birthTime,zone:'Asia/Seoul'});
test('full three-harmony and two seasonal meeting signs share one physical branch but not a verdict',()=>{
 const a=groupedNatalInteraction(b('1994-01-07','00:10')),o=a.overlaps.find(x=>x.threeHarmony==='Metal'&&x.seasonalMeeting==='Water');
 assert.deepEqual(o.completeStates,['observed','checked-absent']);assert.deepEqual(o.sharedPositions,['month']);
 assert.equal(a.meeting[0].observedDistinctSigns,2);assert.equal(a.meeting[0].transformation,'not-determined');
 const z=groupedNatalInteraction(b('1994-01-10','20:10')),q=z.overlaps.find(x=>x.threeHarmony==='Metal'&&x.seasonalMeeting==='Metal');
 assert.deepEqual(q.completeStates,['checked-absent','observed']);assert.deepEqual(q.sharedPositions,['year']);
 assert.notEqual(q.threeHarmonyOnly[0],q.meetingOnly[0]);assert.equal(z.meeting[0].season.role,'outside-group');
});
test('a full seasonal meeting with visible physical roots preserves a coexisting clash and punishment on the same pair',()=>{
 const m=groupedNatalInteraction(b('1994-02-04','16:10')).meeting.find(x=>x.phase==='Metal');
 assert.equal(m.complete,'observed');assert.equal(m.exposure.state,'observed');
 assert.deepEqual(m.contacts.find(c=>c.positions.join('/')==='month/hour').rules.map(r=>r.id),['six-clash','punishment-pair']);
 assert.ok(m.exposure.witnesses.some(w=>w.support['exact-stem-root'].participant.includes('day/hidden/principal')));
 assert.equal(m.transformation,'not-determined');
 assert.equal(new Set(m.contacts.map(x=>x.positions.join('/'))).size,m.contacts.length);
});
test('recorded solar term uncertainty withholds nominal Month season and missing opening sign, not existing two participants',()=>{
 const x=groupedNatalInteraction(b('1994-04-05','09:31')).meeting.find(x=>x.phase==='Metal');
 assert.equal(x.complete,'withheld');assert.deepEqual(x.present,['center','turning']);assert.equal(x.season.status,'withheld');
 assert.equal(x.exposure.witnesses[0].contacts.find(w=>w.position==='month').hidden,null);
 assert.ok(x.exposure.witnesses[0].support['exact-stem-root'].participant.length>0);
});
test('all 28,561 four-position known/unknown branch tuples cannot contain both a complete three-harmony and a complete seasonal meeting',()=>{
 const signs=[null,'Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae'],positions=['year','month','day','hour'];let count=0;
 for(const a of signs)for(const b of signs)for(const c of signs)for(const d of signs){
  const branches=Object.fromEntries(positions.map((p,i)=>[p,[a,b,c,d][i]])),meet=seasonalMeetingObserved(branches),harm=harmonyPrerequisites({},branches);
  assert.ok(!meet.some(x=>x.complete==='observed')||!harm.some(x=>x.full==='observed'));count++;
  for(const group of meet){
   const linked=Object.values(group.participants).flat();assert.equal(new Set(linked).size,linked.length);
   assert.equal(group.observedDistinctSigns,Object.keys(group.participants).filter(p=>group.participants[p].length).length);
   assert.equal(group.complete==='observed',group.observedDistinctSigns===3);
  }
 }
 assert.equal(count,28561);
});
test('one physical basis preserves exact native complete group events and root witnesses across 240 synthetic charts',()=>{
 for(let d=0;d<60;d++)for(const t of ['00:10','06:10','12:10','18:10']){
  const inp=b(new Date(Date.UTC(1994,0,d+1)).toISOString().slice(0,10),t),reading=chart(inp),physical=natalRootExposureFor(reading),view=natalGroupedInteractionsFromPhysical(physical);
  assert.deepEqual(view,natalGroupedInteractionsFor(reading));
  assert.deepEqual(view.physicalWitnesses,physical.witnesses);
  if(['year','month','day','hour'].every(p=>physical.witnesses[p+'/branch'])){
   const native=reading.natalInteractions.events.filter(e=>['three-harmony','seasonal-meeting'].includes(e.id));
   const exact=[...view.harmony.filter(g=>g.full==='observed'),...view.meeting.filter(g=>g.complete==='observed')];
   assert.deepEqual(new Set(exact.map(g=>g.id+'/'+g.phase)),new Set(native.map(g=>g.id+'/'+g.associatedPhase)));
  }
  for(const g of [...view.harmony,...view.meeting])for(const pair of g.contacts){
   assert.deepEqual(pair.rules,natalInteractionRulesFor('branch',...pair.signs).map(r=>({id:r.id,category:r.category})));
  }
  for(const g of view.meeting)for(const w of g.exposure.witnesses)for(const [k,s] of Object.entries(w.support)){
   for(const [scope,ids] of [['participant',s.participant],['outside-group',s.outside]])for(const id of ids)
    assert.ok(w.contacts.some(c=>c.scope===scope&&c.hidden?.some(h=>h.id===id&&h.kind===k)));
  }
 }
});

test('two identical branches never substitute for a distinct missing group role; unconfirmed positions never create a compound verdict',()=>{
 const m=seasonalMeetingObserved({year:'Sin',month:'Yu',day:'Yu',hour:null}).find(g=>g.phase==='Metal');
 assert.deepEqual(m.present,['opening','center']);assert.equal(m.observedDistinctSigns,2);assert.equal(m.complete,'withheld');
 assert.deepEqual(m.participants.center,['month','day']);assert.deepEqual(m.participants.turning,[]);
 const h=harmonyPrerequisites({}, {year:'In',month:'Sul',day:'Sul',hour:'Ja'}).find(g=>g.phase==='Fire');
 assert.equal(h.king,'checked-absent');assert.equal(h.half,'checked-absent');assert.equal(h.full,'checked-absent');
});
