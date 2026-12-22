import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
import {compareReadingRootBranchGroups,readingRootBranchGroups,readingSharedRootRouteSummaries as summarize} from './reading-root-branch-groups.mjs';

const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
const resource=(view)=>view.factors.find(x=>x.id==='resource-allocation').nearTerm.find(x=>x.slot==='visible');
const summer=(row)=>row.rootContext.branchGroups.groups.find(x=>x.rule.id==='seasonal-meeting'&&x.rule.signs.includes('Sa'));

test('the same day stem and natal root have a different verified branch group on two dates',()=>{
 const actual=comparePersonalTimingObservations(birth,at('2025-04-20'),at('2025-04-30')).questionReadings['resource-commitment'];
 const x=resource(actual.before),y=resource(actual.after);
 assert.equal(x.stem,y.stem); assert.equal(x.stem,'Gi');
 assert.equal(x.roleId,y.roleId); assert.equal(x.roleId,'direct-wealth');
 const a=summer(x);
 assert.deepEqual(a.anchors,[{position:'day',branch:'O',roles:['intermediate']}]);
 assert.equal(a.participation,'needed-in-checked-routes');
 assert.deepEqual(a.routes,[[{level:'ilun',sign:'Mi'}]]);
 assert.deepEqual(x.rootContext.branchGroups.uncheckedLevels,['daeun']);
 assert.equal(summer(y),undefined);
 assert.ok(y.rootContext.sources.some(part=>part.position==='day'&&part.branch==='O'));
 const summary=actual.changes.factors.find(f=>f.id==='resource-allocation').nearTerm;
 assert.equal(summary.rootGroupChanges.find(g=>g.rule.id==='seasonal-meeting'&&g.rule.signs.includes('Sa')).status,'ended-in-checked-scope');
 const hiddenCoverage={...x.rootContext.branchGroups,checkedLevels:['seun','ilun']};
 assert.equal(compareReadingRootBranchGroups(hiddenCoverage,y.rootContext.branchGroups).find(g=>g.rule.id==='seasonal-meeting').status,'scope-unconfirmed');

});

test('two active periods with the same sign give distinct alternatives rather than twice the evidence',()=>{
 const actual=comparePersonalTimingObservations(birth,at('2025-04-20'),at('2027-02-09')).questionReadings['resource-commitment'];
 const a=summer(resource(actual.after));
 assert.equal(a.participation,'alternative-in-checked-routes');
 assert.deepEqual(a.routes,[[{level:'seun',sign:'Mi'}],[{level:'ilun',sign:'Mi'}]]);
 const summary=actual.changes.factors.find(f=>f.id==='resource-allocation').nearTerm;
 const group=summary.rootGroupChanges.find(g=>g.rule.id==='seasonal-meeting'&&g.rule.signs.includes('Sa'));
 assert.equal(group.status,'route-basis-changed');
 const daily=[{level:'ilun',sign:'Mi'}],annual=[{level:'seun',sign:'Mi'}];
 assert.deepEqual(group.retainedRouteChange,{retained:[daily],gained:[annual],ended:[]});
 const before=resource(actual.before).rootContext.branchGroups,after=resource(actual.after).rootContext.branchGroups;
 const pick=rows=>rows.find(row=>row.rule.id==='seasonal-meeting'&&row.rule.signs.includes('Sa'));
 assert.deepEqual(pick(compareReadingRootBranchGroups(after,before)).retainedRouteChange,{retained:[daily],gained:[],ended:[annual]});
 assert.equal(pick(compareReadingRootBranchGroups({...before,checkedLevels:['ilun']},after)).retainedRouteChange,undefined);
 const otherAnchor=structuredClone(after);
 otherAnchor.groups.find(row=>row.rule.id==='seasonal-meeting').anchors[0].position='month';
 assert.equal(pick(compareReadingRootBranchGroups(before,otherAnchor)).retainedRouteChange,undefined);

});

test('an incomplete chart never makes an observed sign indispensable or uses a different anchor',()=>{
 const roots={sources:[{position:'day',branch:'O',roles:['intermediate']}]};
 const roster={positions:[{position:'year',branch:'Sul'},{position:'month',branch:'Myo'},{position:'day',branch:'O'},{position:'hour',branch:null}]};
 const look=(roster,level,observed)=>readingRootBranchGroups(roster,roots,level,observed).groups.find(x=>x.rule.id==='seasonal-meeting');
 const group=look(roster,'ilun',{seun:'Mi',ilun:'Sa'});
 assert.equal(group.participation,'natal-membership-unresolved');
 assert.deepEqual(group.routes,[[{level:'seun',sign:'Mi'},{level:'ilun',sign:'Sa'}]]);
 const allNatal={positions:[{position:'year',branch:'Sa'},{position:'month',branch:'Mi'},{position:'day',branch:'O'},{position:'hour',branch:'Jin'}]};
 assert.equal(look(allNatal,'ilun',{ilun:'Mi'}).participation,'not-needed-natal');
 assert.equal(look({positions:[...roster.positions.slice(0,3),{position:'hour',branch:'Sa'}]},'ilun',{seun:'Mi',ilun:'Yu'}).participation,'via-other-checked-periods');
});

const runSharedRoot=last=>comparePersonalTimingObservations(birth,at('2025-04-20'),at(last)).questionReadings['resource-commitment'];
const scope=x=>x.changes.factors.find(row=>row.id==='resource-allocation').nearTerm;
test('two agreeing slot witnesses render one route explanation without merging the other finding or changing evidence',()=>{
 const state=scope(runSharedRoot('2027-02-09')),before=structuredClone(state);
 const grouped=summarize(state),shared=grouped.find(x=>x.slots.length===2);
 assert.equal(grouped.length,3);
 assert.deepEqual(shared.slots,['visible','principal']);
 assert.deepEqual(shared.witness,{stem:'Gi',roleId:'direct-wealth'});
 assert.deepEqual(shared.sourceChanges,state.rootGroupChanges.filter(x=>x.rule.id==='seasonal-meeting'));
 assert.deepEqual(grouped.filter(x=>x.group.rule.id==='three-harmony').map(x=>x.slots),[['visible'],['principal']]);
 assert.deepEqual(shared.group.retainedRouteChange,{retained:[[{level:'ilun',sign:'Mi'}]],
  gained:[[{level:'seun',sign:'Mi'}]],ended:[]});
 assert.deepEqual(state,before);
});
test('matching prose still does not merge different sources, routes, before/after scopes or ambiguous slots',()=>{
 const state=scope(runSharedRoot('2027-02-09'));
 for(const change of [
  x=>{x.after.find(v=>v.slot==='principal').stem='Jeong'},
  x=>{x.before.find(v=>v.slot==='principal').roleId='indirect-resource'},
  x=>{x.after.find(v=>v.slot==='principal').rootContext.sources[0].position='month'},
  x=>{x.before.find(v=>v.slot==='principal').rootContext.branchGroups.checkedLevels.pop()},
  x=>{x.rootGroupChanges.find(v=>v.slot==='principal').retainedRouteChange.gained[0][0].level='wolun'},
  x=>{x.after.push(x.after.find(v=>v.slot==='principal'))},
 ]){const v=structuredClone(state);change(v);assert.equal(summarize(v).length,4);}
});
test('actual middle observation prevents interpreting endpoint evidence as continuous',()=>{
 const middle=scope(runSharedRoot('2025-04-30'));
 const ends=summarize(middle).find(x=>x.group.rule.id==='seasonal-meeting');
 assert.equal(ends.group.status,'ended-in-checked-scope');
 assert.equal(ends.group.after,null);
 assert.equal(ends.slots.length,1);
 assert.equal(middle.before.find(x=>x.slot==='visible').stem,middle.after.find(x=>x.slot==='visible').stem);
});
