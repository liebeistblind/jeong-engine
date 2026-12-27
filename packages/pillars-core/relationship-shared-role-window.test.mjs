import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRelationshipSharedRoleWindow as prepare,accumulateRelationshipRoleWindow as accumulate,conjunctRoleActivity} from './relationship-shared-role-window.mjs';
import {prepareTimingMonthPicker} from './timing-month-picker.mjs';
const zone='Asia/Seoul',a={birthDate:'1994-03-09',birthTime:'10:10',zone,dayRule:'midnight'},b={...a,birthDate:'1994-03-18'},start={date:'2015-03-25',time:'12:00',zone,dayRule:'midnight'},end={date:'2015-04-10',time:'12:00',zone,dayRule:'midnight'},opts={directionA:'reverse',directionB:'reverse'};
const pathA=JSON.stringify(["Gap","direct-officer-resource","year/hidden/carryover>ilun/branch/carryover","Sin","Im","Sul","Ja"]),different=JSON.stringify(["Gye","direct-officer-resource","hour/hidden/carryover>ilun/branch/intermediate","Mu","Sin","Sa","Chuk"]),shared=JSON.stringify(["Gye","eating-god-controls-seven-killings","day/hidden/principal>seun/branch/principal","Eul","Gi","Myo","Mi"]),moving=JSON.stringify(["Gap","hurting-officer-resource","daeun/branch/carryover>year/hidden/intermediate","Gye","Jeong","Chuk","Sul"]);
const req={pathA,pathB:different,minimumA:60000,minimumB:60000,minimumJoint:60000,minimumContinuous:60000};
test('real calendar paths can each persist for days while never occurring at the same physical instant',()=>{
 const v=prepare(a,b,start,end,opts),q=v.query(req);assert.equal(v.status,'prepared-relationship-shared-role-window');assert.equal(q.status,'individual-durations-but-insufficient-overlap');assert.equal(q.individualA.minMs,129600000);assert.equal(q.individualB.minMs,172800000);assert.deepEqual(q.shared,{minMs:0,maxMs:0,longestMinMs:0,longestMaxMs:0});
 assert.equal(q.temperatureAltered,false);assert.equal(q.birthSecondSelected,false);assert.equal(q.countsAreProbabilities,false);
 const r=v.query({...req,pathB:shared});assert.equal(r.status,'confirmed-shared-interval');assert.equal(r.shared.minMs,129600000);assert.equal(r.shared.longestMinMs,86400000);
 const cont=v.query({...req,pathB:shared,minimumContinuous:86400001});assert.equal(cont.status,'individual-durations-but-insufficient-overlap');
 const swap=prepare(b,a,start,end,{directionA:'reverse',directionB:'reverse'}).query({...req,pathA:shared,pathB:pathA});assert.deepEqual(swap.shared,r.shared);assert.deepEqual(swap.individualA,r.individualB);
 for(const person of v.people)assert.equal(prepareTimingMonthPicker(person).status,'prepared-timing-month-picker');
 assert.equal(prepareTimingMonthPicker({...v.people[0]}).status,'withheld');
});
test('uncertain personal Daeun produces upper bounds, not a claimed feasible instant or temperature',()=>{
 const v=prepare(a,b,start,end,opts);const q=v.query({...req,pathA:moving,pathB:shared,minimumJoint:1050000000});assert.equal(q.status,'shared-interval-unconfirmed');assert.equal(q.confirmed,false);assert.equal(q.excluded,false);assert.equal(q.shared.minMs,1047281317);assert.equal(q.shared.maxMs,1054646044);
 assert.equal(v.query({...req,pathA:moving,pathB:shared,minimumJoint:1054646045}).status,'individual-durations-but-insufficient-overlap');
 assert.equal(v.query({...req,pathA:moving,pathB:shared,minimumJoint:1047281317}).status,'confirmed-shared-interval');
 const pure=prepare(a,b,start,end,{}).query({...req,pathB:shared});assert.deepEqual(pure.shared,v.query({...req,pathB:shared}).shared);
});
test('malformed and insufficient birth/interval domains remain withheld',()=>{
 for(const bad of [{...a,birthTime:''},{...a,birthLongitude:127.5}])assert.equal(prepare(bad,b,start,end,opts).status,'withheld');
 assert.equal(prepare(a,b,end,start,opts).status,'withheld');
 assert.equal(prepare(a,b,start,{...end,date:'2015-07-01'},opts).status,'withheld');
 const v=prepare(a,b,start,end,opts);for(const q of [{pathA:'fake'}, {minimumA:0},{minimumContinuous:1.25},{minimumJoint:v.elapsedMs+1}])assert.equal(v.query({...req,...q}).status,'withheld');
 for(const r of [[],[null],[{lo:0,hi:2,a:true,b:false},{lo:3,hi:4,a:true,b:true}],[{lo:0,hi:2,a:1,b:false}]])assert.equal(accumulate(r),null);
});

const groupFixture={"a1":"[\"Gap\",\"direct-officer-resource\",\"year/hidden/carryover>ilun/branch/carryover\",\"Sin\",\"Im\",\"Sul\",\"Ja\"]","a2":"[\"Gap\",\"direct-officer-resource\",\"ilun/branch/intermediate>ilun/branch/carryover\",\"Sin\",\"Gye\",\"Chuk\",\"Chuk\"]","a3":"[\"Gap\",\"eating-god-controls-seven-killings\",\"day/hidden/carryover>ilun/stem/visible\",\"Byeong\",\"Gyeong\",\"O\",null]","b1":"[\"Gye\",\"direct-officer-resource\",\"hour/hidden/carryover>ilun/stem/visible\",\"Mu\",\"Gyeong\",\"Sa\",null]","b2":"[\"Gye\",\"direct-officer-resource\",\"hour/hidden/carryover>ilun/branch/carryover\",\"Mu\",\"Sin\",\"Sa\",\"Sul\"]","b3":"[\"Gye\",\"direct-officer-resource\",\"year/hidden/principal>ilun/stem/visible\",\"Mu\",\"Gyeong\",\"Sul\",null]"};

test('real distinct paths can individually exist without ever coexisting in person A',()=>{
 const v=prepare(a,b,start,end,opts),{a1,a2,b1}=groupFixture;
 const q=v.queryGroups({pathsA:[a1,a2],pathsB:[b1],minimumA:1,minimumB:1,minimumJoint:1,minimumContinuous:1});
 assert.equal(q.status,'duration-condition-excluded');assert.deepEqual(q.pathEvidenceA.map(x=>x.minMs),[129600000,172800000]);assert.equal(q.individualA.minMs,0);assert.equal(q.shared.maxMs,0);
});
test('compound groups in A and B can each persist while never coexisting across the two charts',()=>{
 const v=prepare(a,b,start,end,opts),{a1,a3,b1,b2,b3}=groupFixture,thresholds={minimumA:1,minimumB:1,minimumJoint:1,minimumContinuous:1};
 const q=v.queryGroups({...thresholds,pathsA:[a1,a3],pathsB:[b1,b2]});
 assert.equal(q.status,'individual-durations-but-insufficient-overlap');assert.equal(q.individualA.minMs,43200000);assert.equal(q.individualB.minMs,86400000);assert.equal(q.shared.maxMs,0);
 const r=v.queryGroups({...thresholds,pathsA:[a1,a3],pathsB:[b1,b3]});assert.equal(r.status,'confirmed-shared-interval');assert.equal(r.shared.minMs,43200000);assert.equal(r.shared.longestMinMs,43200000);
 assert.equal(v.queryGroups({...thresholds,pathsA:[a1,a3],pathsB:[b1,b3],minimumContinuous:43200001}).excluded,true);
 const rev=v.queryGroups({...thresholds,pathsA:[a3,a1],pathsB:[b3,b1]});assert.deepEqual([rev.individualA,rev.individualB,rev.shared],[r.individualA,r.individualB,r.shared]);
});
test('single-path group output preserves 0.637 semantics; invalid duplicates and unknowns fail closed',()=>{
 const v=prepare(a,b,start,end,opts);for(const pathB of [different,shared])for(const path of [pathA,moving]){
 const q=v.query({...req,pathA:path,pathB}),r=v.queryGroups({...req,pathsA:[path],pathsB:[pathB]});const {pathEvidenceA,pathEvidenceB,...legacy}=r;assert.deepEqual(legacy,q);assert.equal(pathEvidenceA.length,1);assert.equal(pathEvidenceB.length,1);
 }
 for(const pathsA of [[],[pathA,pathA],['invalid'],Array(1),[pathA,pathA,pathA,pathA]])assert.equal(v.queryGroups({...req,pathsA,pathsB:[shared]}).status,'withheld');
 assert.equal(conjunctRoleActivity([true,null]),null);assert.equal(conjunctRoleActivity([false,null]),false);assert.equal(conjunctRoleActivity([true,true,true]),true);assert.equal(conjunctRoleActivity([null,null,null]),null);assert.equal(conjunctRoleActivity(Array(2)),undefined);
});

test('a checked visible stem or hidden branch rules out a path even while personal Daeun is unresolved',()=>{
 const v=prepare(a,b,start,end,opts),thresholds={minimumA:1,minimumB:1,minimumJoint:1,minimumContinuous:1};
 const paths=[
 ['["Gap","seven-killings-resource","ilun/stem/visible>daeun/branch/carryover","Gyeong","Gye",null,"Chuk"]',129600000],
 ['["Gap","wealth-generates-authority","daeun/branch/principal>ilun/stem/visible","Gi","Gyeong","Chuk",null]',129600000],
 ['["Gap","direct-officer-resource","daeun/branch/intermediate>ilun/branch/carryover","Sin","Gye","Chuk","Chuk"]',86400000],
 ['["Gap","direct-officer-resource","ilun/branch/intermediate>daeun/branch/carryover","Sin","Gye","Chuk","Chuk"]',86400000],
 ];
 for(const [path,ms] of paths){
  const q=v.query({...thresholds,pathA:path,pathB:shared});
  assert.equal(q.individualA.minMs,ms,path);
  assert.equal(q.individualA.maxMs,ms,path);
  assert.equal(q.shared.maxMs,ms,path);
  assert.equal(v.query({...thresholds,pathA:path,pathB:shared,minimumJoint:ms+1}).excluded,true);
  const {pathEvidenceA,pathEvidenceB,...single}=v.queryGroups({...thresholds,pathsA:[path],pathsB:[shared]});
  assert.deepEqual(single,q);assert.equal(pathEvidenceA[0].maxMs,ms);
  const rev=prepare(b,a,start,end,opts).query({...thresholds,pathA:shared,pathB:path});
  assert.deepEqual(rev.shared,q.shared);
 }
});

test('contradictory enclosing decade branches cannot jointly hold, but distinct slots in one branch remain admissible',()=>{
 const v=prepare(a,b,start,end,opts),t={minimumA:1,minimumB:1,minimumJoint:1,minimumContinuous:1};
 const x='["Gap","direct-officer-resource","daeun/branch/intermediate>daeun/branch/carryover","Sin","Gye","Chuk","Chuk"]',y='["Gap","direct-officer-resource","year/hidden/carryover>daeun/branch/carryover","Sin","Im","Sul","Ja"]';
 const q=v.queryGroups({...t,pathsA:[x,y],pathsB:[shared]});
 assert.equal(q.status,'duration-condition-excluded');assert.deepEqual(q.conflictingDaeunGroups,['A']);
 assert.deepEqual(q.individualA,{minMs:0,maxMs:0,longestMinMs:0,longestMaxMs:0});assert.deepEqual(q.shared,q.individualA);
 assert.ok(q.pathEvidenceA.every(x=>x.maxMs>x.minMs));
 for(const [i,path] of [x,y].entries())assert.deepEqual(Object.fromEntries(Object.entries(q.pathEvidenceA[i]).filter(([k])=>k!=='path')),v.query({...t,pathA:path,pathB:shared}).individualA);
 const compatible='["Gap","direct-officer-resource","daeun/branch/intermediate>ilun/branch/carryover","Sin","Im","Chuk","Ja"]';
 const same=v.queryGroups({...t,pathsA:[x,compatible],pathsB:[shared]});
 assert.equal(same.conflictingDaeunGroups,undefined);assert.equal(same.individualA.minMs,96881317);assert.equal(same.individualA.maxMs,104246044);
 const swapped=prepare(b,a,start,end,opts).queryGroups({...t,pathsA:[shared],pathsB:[y,x]});
 assert.deepEqual(swapped.conflictingDaeunGroups,['B']);assert.deepEqual(swapped.shared,q.shared);assert.equal(swapped.temperatureAltered,false);
 const differentB='["Gye","direct-officer-resource","daeun/branch/carryover>daeun/branch/intermediate","Mu","Gyeong","Sa","Sa"]';
 const independent=prepare(a,b,start,end,{...opts,directionB:'forward'}).queryGroups({...t,pathsA:[x,compatible],pathsB:[differentB]});assert.equal(independent.conflictingDaeunGroups,undefined);assert.deepEqual(independent.shared,same.shared);

});
test('different visible decade stems and an invalid stem-branch pair cannot be combined even while Daeun is unresolved',()=>{
 const af={...a,birthTime:'02:15'},first={...start,date:'2023-04-13'},last={...end,date:'2023-04-18'},o={directionA:'forward',directionB:'reverse'},v=prepare(af,b,first,last,o),t={minimumA:1,minimumB:1,minimumJoint:1,minimumContinuous:1};
 const g='["Gap","eating-god-generates-wealth","daeun/branch/principal>daeun/stem/visible","Byeong","Gi","Sa",null]',k='["Gap","eating-god-controls-seven-killings","day/hidden/carryover>daeun/stem/visible","Byeong","Gyeong","O",null]',branch='["Gap","eating-god-controls-seven-killings","daeun/branch/principal>daeun/branch/intermediate","Byeong","Gyeong","Sa","Sa"]',B='["Gye","eating-god-generates-wealth","seun/branch/principal>hour/hidden/principal","Eul","Byeong","Myo","Sa"]';
 for(const pathsA of [[g,k],[branch,k]]){
  const q=v.queryGroups({...t,pathsA,pathsB:[B]});assert.equal(q.status,'duration-condition-excluded');assert.deepEqual(q.conflictingDaeunGroups,['A']);assert.equal(q.individualA.maxMs,0);assert.equal(q.shared.longestMaxMs,0);assert.ok(q.pathEvidenceA.every(x=>x.maxMs>0));assert.equal(q.birthSecondSelected,false);
 }
 const same='["Gap","eating-god-controls-seven-killings","day/hidden/carryover>daeun/branch/intermediate","Byeong","Gyeong","O","Sa"]';
 const legal=v.queryGroups({...t,pathsA:[branch,same],pathsB:[B]});assert.equal(legal.conflictingDaeunGroups,undefined);assert.equal(legal.shared.minMs,127685122);assert.equal(legal.shared.maxMs,134929851);
});
