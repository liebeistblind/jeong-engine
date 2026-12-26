import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareTimingKnownMinuteMonthStudy} from './index.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone,dayRule:'midnight'},a={date:'2015-03-25',time:'12:00',zone},b={date:'2015-04-10',time:'12:00',zone};
const paths=[["Gap","hurting-officer-resource","daeun/branch/carryover>year/hidden/intermediate","Gye","Jeong","Chuk","Sul"],["Gap","hurting-officer-resource","daeun/branch/carryover>year/hidden/intermediate","Im","Jeong","Ja","Sul"]].map(x=>JSON.stringify(x));
const other=[["Gap","direct-officer-resource","daeun/branch/intermediate>daeun/branch/carryover","Sin","Gye","Chuk","Chuk"],["Gap","direct-officer-resource","daeun/branch/intermediate>ilun/branch/carryover","Sin","Im","Chuk","Ja"]].map(x=>JSON.stringify(x));
const req=(keys,minimumMs=1)=>keys.map(path=>({path,minimumMs}));
test('variable recorded-minute edge disambiguates separately confirmed paths with zero possible joint time',()=>{
 const v=prepareTimingKnownMinuteMonthStudy(birth,a,b,{direction:'reverse'}),q=v.queryModeled(req(paths,60000),60000);
 assert.equal(v.modeledEdgeScope,'single-active-daeun-edge-including-clipped-window');
 assert.deepEqual(v.modeledEdgeRange,['2015-04-06T05:54:41.317Z','2015-04-06T07:57:26.044Z']);
 assert.equal(v.query(req(paths,60000),60000).status,'known-minute-duration-unconfirmed');
 assert.equal(q.status,'no-modeled-birth-instant-meets-all');assert.deepEqual(q.sharedBounds,{minMs:0,maxMs:0});
 assert.deepEqual(q.individualBounds,[{minMs:1047281317,maxMs:1054646044},{minMs:327753956,maxMs:335118683}]);
 assert.equal(q.selectedBirthClock,null);assert.equal(q.countsAreProbabilities,false);
});
test('modeled duration extrema distinguish every, some, and no realizable instant at the exact millisecond threshold',()=>{
 const v=prepareTimingKnownMinuteMonthStudy(birth,a,b,{direction:'reverse'}),q=v.queryModeled(req(other),1);
 assert.deepEqual(q.sharedBounds,{minMs:96881317,maxMs:104246044});
 assert.equal(v.queryModeled(req(other),96881317).every,true);
 assert.equal(v.queryModeled(req(other),96881318).status,'some-modeled-birth-instants-meet-all');
 assert.equal(v.queryModeled(req(other),104246044).possible,true);
 assert.equal(v.queryModeled(req(other),104246045).possible,false);
 assert.equal(v.queryModeled(req([other[0],other[0]]),1).status,'withheld');
});
test('first active edge is eligible; direction and finite coverage uncertainty remain unconfirmed',()=>{
 const v=prepareTimingKnownMinuteMonthStudy(birth,{date:'1995-04-05',time:'12:00',zone},{date:'1995-04-08',time:'12:00',zone},{direction:'reverse'});
 assert.equal(v.modeledEdgeScope,'first-modeled-daeun-edge');assert.ok(v.modeledEdgeRange);
 const clipped=prepareTimingKnownMinuteMonthStudy(birth,{date:'2015-04-06',time:'15:20',zone},{date:'2015-04-06',time:'16:20',zone},{direction:'reverse'});assert.equal(clipped.modeledEdgeScope,'single-active-daeun-edge-including-clipped-window');
 const after=prepareTimingKnownMinuteMonthStudy(birth,{date:'2095-04-04',time:'12:00',zone},{date:'2095-04-07',time:'12:00',zone},{direction:'reverse'});
 for(const x of [after,prepareTimingKnownMinuteMonthStudy(birth,a,b,{direction:''})]){assert.equal(x.modeledEdgeScope,null);assert.equal(x.queryModeled(req(paths),1).status,'withheld');}
});
