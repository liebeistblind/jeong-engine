import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates,compareReviewedDateEvidence} from './date-review.mjs';
import {chart} from './index.mjs';
const zone='Asia/Seoul';
const birth={birthDate:'1994-03-18',birthTime:'',zone,dayRule:'late-rat'};
const run=(start,end,person=birth)=>{
 const review=reviewCandidateDates(person,{start,end,time:'12:00',zone,position:'day'});
 return {review,pair:compareReviewedDateEvidence(review,start,end)};
};
test('a late-Rat day split can explain two separate clash possibilities without confirming either',()=>{
 const {review,pair}=run('2024-07-08','2024-07-09');
 assert.deepEqual(review.dayBranches,{status:'conditional',branches:['Myo','Jin']});
 assert.equal(pair.layers.ilun.branch.status,'unconfirmed-birth-sign');
 assert.equal(pair.possibleHourBranchRules,null);
 assert.deepEqual(pair.possibleDayBranchRules.rules.find(r=>r.id==='six-clash'),
  {id:'six-clash',label:'Six clash',first:['Myo'],second:['Jin'],shared:[],status:'different-day-branches'});
 const ranked=reviewCandidateDates(null,{start:'2024-07-08',end:'2024-07-09',time:'12:00',zone,position:'day'});
 assert.deepEqual(review.shortlist,ranked.shortlist);
});
test('an aligned possibility may be shared; a fully checked absence differs from a confirmed birth Day',()=>{
 const a=run('2024-07-06','2024-07-10').pair.possibleDayBranchRules;
 assert.deepEqual(a.rules.find(r=>r.id==='half-combination').shared,['Myo']);
 const b=run('2024-07-01','2024-07-04').pair.possibleDayBranchRules;
 assert.deepEqual(b.rules,[]);
 assert.equal(run('2024-07-08','2024-07-09',{...birth,dayRule:'midnight'}).pair.possibleDayBranchRules,undefined);
 assert.equal(run('2024-07-08','2024-07-09',{...birth,birthTime:'23:12'}).pair.possibleDayBranchRules,undefined);
});

test('An entered longitude can leave Day branches conditional without replacing confirmed civil Day signs',()=>{
 const explicit={birthDate:'1996-03-20',birthTime:'',zone,birthLongitude:127};
 const dayAt=(dayRule,birthTime)=>chart({...explicit,dayRule,birthTime}).pillars.day.pillar;
 assert.deepEqual([dayAt('midnight','00:31'),dayAt('midnight','00:32')],['Eul Myo','Byeong Jin']);
 assert.deepEqual([dayAt('late-rat','23:31'),dayAt('late-rat','23:32')],['Byeong Jin','Jeong Sa']);
 const [start,end]=['2024-02-01','2024-02-04'];
 const late=run(start,end,{...explicit,dayRule:'late-rat'});
 assert.deepEqual(late.review.dayBranches,{status:'conditional',branches:['Jin','Sa'],clockBasis:'mean-solar'});
 assert.equal(late.pair.layers.ilun.branch.status,'unconfirmed-birth-sign');
 assert.deepEqual(late.pair.possibleDayBranchRules.rules.find(x=>x.id==='six-clash'),
  {id:'six-clash',label:'Six clash',first:[],second:['Jin'],shared:[],status:'possible-second-only'});
 const midnight=run(start,end,{...explicit,dayRule:'midnight'});
 assert.equal(midnight.pair.possibleDayBranchRules,undefined);
 const schedule=reviewCandidateDates(null,{start,end,time:'12:00',zone,position:'day'}).shortlist;
 assert.deepEqual(late.review.shortlist,schedule);
 assert.deepEqual(midnight.review.shortlist,schedule);
});
