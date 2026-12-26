import assert from 'node:assert/strict';import {prepareConditionalOccupiedRolePaths,prepareConditionalRoleDurationIndex} from '../packages/pillars-core/timing-conditional-occupied-roles.mjs';import {compactCandidatePathIndex,prepareCompactCandidateLookup} from '../packages/pillars-core/timing-compact-candidate-path-index.mjs';import {prepareConditionalRoleIndexDirect} from '../packages/pillars-core/timing-conditional-occupied-roles.mjs';
const dates=[['Asia/Seoul','2024-02-01','2024-03-01'],['America/St_Johns','2010-10-23','2010-11-22'],['Australia/Lord_Howe','2024-03-24','2024-04-23']];
const stats={domains:0,candidates:0,pathMasks:0,queries:0,withheld:0};
for(const birthDate of ['1978-06-30','1988-07-01','1994-01-01','2000-01-07'])for(const dayRule of ['midnight','late-rat'])for(const [zone,date,end] of dates){
 const b={birthDate,birthTime:'',dayRule,zone:'Asia/Seoul'},a={date,time:'12:00',zone},z={date:end,time:'12:00',zone};
 const old=prepareConditionalOccupiedRolePaths(b,a,z),fresh=prepareConditionalRoleIndexDirect(b,a,z);
 if(old.status!=='conditional-occupied-named-role-paths'){assert.equal(fresh.status,'withheld');assert.equal(fresh.reason,old.reason);stats.withheld++;continue;}
 const ca=compactCandidatePathIndex(prepareConditionalRoleDurationIndex(old)),cb=compactCandidatePathIndex(fresh);assert.deepEqual(ca,cb);assert.deepEqual(old.periodCoverage,fresh.periodCoverage);stats.domains++;stats.candidates+=cb.cases.length;stats.pathMasks+=cb.cases.reduce((n,x)=>n+x.pathIds.length,0);
 const l=prepareCompactCandidateLookup(ca),r=prepareCompactCandidateLookup(cb),keys=ca.keys;
 for(let i=0;i<40;i++){const count=2+i%5,req=[...new Set(Array.from({length:count},(_,j)=>keys[(i*71+j*31)%keys.length]))].map(path=>({path,minimumMs:60000}));if(req.length<2)continue;assert.deepEqual(l.query(req,60000),r.query(req,60000));stats.queries++;}
}
for(const b of [{birthDate:'1994-03-18',birthTime:'10:00',zone:'Asia/Seoul'},{birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',birthLongitude:127}]){
 const a={date:'2024-02-01',time:'12:00',zone:'Asia/Seoul'},z={date:'2024-03-01',time:'12:00',zone:'Asia/Seoul'};assert.equal(prepareConditionalRoleIndexDirect(b,a,z).reason,prepareConditionalOccupiedRolePaths(b,a,z).reason);stats.withheld++;}
console.log(JSON.stringify({...stats,scope:'Independent exact checked result parity across varied natal charts, historical repeated clocks, both day boundaries; canonical checked roster direct accumulator.'},null,2));
