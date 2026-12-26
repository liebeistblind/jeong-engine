import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRelationshipSharedRoleWindow as prepare,accumulateRelationshipRoleWindow as accumulate} from './relationship-shared-role-window.mjs';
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
