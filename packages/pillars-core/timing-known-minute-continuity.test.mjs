import test from 'node:test';import assert from 'node:assert/strict';
import {prepareTimingKnownMinuteMonthStudy} from './index.mjs';
import {edgeContinuityProfiles,continuousEdgeRange,longestAtModeledEdge} from './timing-known-minute-continuity.mjs';
import {exactEdgeFeasibleRanges} from './timing-known-minute-edge-thresholds.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone,dayRule:'midnight'},a={date:'2015-03-25',time:'12:00',zone},b={date:'2015-04-10',time:'12:00',zone};
const paths=[["Gap","direct-officer-resource","daeun/branch/intermediate>daeun/branch/carryover","Sin","Gye","Chuk","Chuk"],["Gap","direct-officer-resource","daeun/branch/intermediate>ilun/branch/carryover","Sin","Im","Chuk","Ja"]].map(x=>({path:JSON.stringify(x),minimumMs:1}));
test('accumulated joint time does not fill actual gaps, and both constraints use the same modeled edge',()=>{
 const v=prepareTimingKnownMinuteMonthStudy(birth,a,b,{direction:'reverse'}),q=v.queryModeled(paths,1);
 assert.deepEqual(q.sharedBounds,{minMs:96881317,maxMs:104246044});assert.deepEqual(q.sharedContinuousBounds,{minMs:53681317,maxMs:61046044});
 assert.deepEqual(q.individualContinuousBounds,[{minMs:1047281317,maxMs:1054646044},{minMs:53681317,maxMs:61046044}]);
 assert.equal(v.queryModeled(paths,1,53681317).every,true);
 assert.equal(v.queryModeled(paths,1,53681318).status,'some-modeled-birth-instants-meet-all');
 assert.equal(v.queryModeled(paths,1,61046044).possible,true);assert.equal(v.queryModeled(paths,1,61046045).possible,false);
 assert.equal(v.queryModeled(paths,90000000,70000000).possible,false);
 assert.equal(v.queryModeled(paths,1,-1).status,'withheld');assert.equal(q.countsAreProbabilities,false);assert.equal(q.selectedBirthClock,null);
});
test('touching old and incoming intervals join, but disjoint intervals remain separate',()=>{
 const s=[{lo:0,hi:3,before:new Set(['a','b']),after:new Set(['a','b'])},{lo:3,hi:6,before:new Set(['a','b']),after:new Set(['a','b'])},{lo:6,hi:8,before:new Set(),after:new Set()},{lo:8,hi:12,before:new Set(['a','b']),after:new Set(['a','b'])}];
 const p=edgeContinuityProfiles(s,['a','b']);for(let e=0;e<=12;e++)assert.equal(longestAtModeledEdge(s,p,e),6);
 assert.deepEqual(exactEdgeFeasibleRanges(s,[{path:'a',minimumMs:1},{path:'b',minimumMs:1}],10,6),[{lo:0,hi:12}]);
 assert.deepEqual(exactEdgeFeasibleRanges(s,[{path:'a',minimumMs:1},{path:'b',minimumMs:1}],10,7),[]);
 assert.equal(longestAtModeledEdge(s,p,-1),6);assert.equal(longestAtModeledEdge(s,p,13),6);
 assert.deepEqual(continuousEdgeRange(0,3,{old:true,incoming:false,duration:3,left:2,right:0,baseline:2},5),[3,3]);
});
test('exact calendar cutover can remove a zero-length inactive gap, but adjacent instants cannot',()=>{
 const yes=new Set(['a','b']),no=new Set(),s=[{lo:0,hi:3,before:yes,after:no},{lo:3,hi:7,before:no,after:yes}];
 const p=edgeContinuityProfiles(s,['a','b']);assert.equal(longestAtModeledEdge(s,p,2),4);assert.equal(longestAtModeledEdge(s,p,3),7);assert.equal(longestAtModeledEdge(s,p,4),3);
 assert.deepEqual(exactEdgeFeasibleRanges(s,[{path:'a',minimumMs:1},{path:'b',minimumMs:1}],1,7),[{lo:3,hi:3}]);
});
