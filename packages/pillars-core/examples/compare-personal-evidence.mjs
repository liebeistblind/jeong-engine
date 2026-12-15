import {comparePersonalTimingObservations} from '../timing-analysis.mjs';
import {compareRelationshipTimingObservations} from '../relationship-analysis.mjs';
import {compareReviewedDateEvidence,reviewCandidateDates} from '../date-review.mjs';

// All dates and charts in this example are synthetic. The script makes
// no network calls and separates model evidence from practical scheduling.
const chart=birthDate=>({birthDate,birthTime:'10:10',zone:'Asia/Seoul'});
const clock=date=>({date,zone:'Asia/Seoul'});
const personal=chart('1994-03-18');

const timing=comparePersonalTimingObservations(personal,clock('2024-06-18'),clock('2024-06-21'),{direction:'forward'});
const pair=timing.contextualRoleChanges.ilun.delta.find(row=>row.position==='year'&&row.slot==='principal');
if(!pair?.before||!pair.after)throw new Error('The worked comparison requires both paired daily readings.');
const seasons=comparePersonalTimingObservations(personal,clock('2024-07-05'),clock('2024-07-07'),{direction:'forward'})
 .branchGroupChanges.comparisons.decadeAndMonth.groups;

const counterpart=compareRelationshipTimingObservations(chart('1994-03-09'),chart('1994-03-25'),{
 aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination',
 first:clock('2024-07-09'),second:clock('2024-07-15'),
});

const candidates=['2024-07-05','2024-07-07'];
const schedule=reviewCandidateDates(personal,{
 start:candidates[0],end:candidates[1],position:'year',zone:'Asia/Seoul',
});

const firstDecade=comparePersonalTimingObservations({...personal,daeunSex:'male'},
 clock('1994-03-19'),clock('2024-07-05'),{direction:'birth-rule'}).layers.daeun;
const edge=['1901-02-04','1901-02-05'];
const edgeReview=reviewCandidateDates(personal,{start:edge[0],end:edge[1],position:'year',zone:'Asia/Seoul'});
const edgeEvidence=compareReviewedDateEvidence(edgeReview,...edge);

const summarizePair=reading=>({
 tenGod:reading.role.observed,
 natalSign:reading.signs.natal,periodSign:reading.signs.observed,
 rules:reading.structural.map(rule=>rule.id),
});

console.log(JSON.stringify({
 profile:'jeong-example-comparison-evidence@1',
 timing:{
  dates:[timing.before.date,timing.after.date],natalPosition:pair.position,basisChange:pair.status,
  before:summarizePair(pair.before),after:summarizePair(pair.after),
  firstDecadeCoverage:firstDecade.periodCoverage,
  addedSeasonalGroups:seasons.filter(group=>group.status==='later-only').map(group=>({
   rule:group.id,signs:group.signs,periodsThatSupplySigns:group.later.addedBy,
  })),
 },
 relationship:{
  chart:'A',
  signRuleBefore:counterpart.layers.ilun.a.before.status,signRuleAfter:counterpart.layers.ilun.a.after.status,
  roleBefore:counterpart.cueRoleTiming.before.ilun.a.observedRole,roleAfter:counterpart.cueRoleTiming.after.ilun.a.observedRole,
  roleChange:counterpart.layers.ilun.roleChanges.a.status,
 },
 dateSeasonalEdge:{
  dates:edge,coverage:edgeEvidence.layers.seun.branch.status,
  uncheckedReason:edgeEvidence.first.reason,
  checkedLaterRules:edgeEvidence.layers.seun.branch.second.matches.map(rule=>rule.id),
 },
 dateSelection:schedule.rows.filter(row=>candidates.includes(row.date)).map(row=>({
  date:row.date,practicalFit:row.fit.status,
  natalPosition:schedule.position,
  monthlyEvidence:row.layers?.wolun?.contextualRoles?.map(summarizePair)??null,
 })),
},null,2));
