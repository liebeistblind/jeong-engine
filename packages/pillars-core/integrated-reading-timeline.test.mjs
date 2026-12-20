import test from 'node:test';
import assert from 'node:assert/strict';
import {integratedCareerTimeline} from './integrated-reading-timeline.mjs';
import {analyzeTimingLayers,comparePersonalTimingObservations} from './timing-analysis.mjs';

const natal={id:'career-transition',natal:{roles:[{position:'month',slot:'principal',lane:'lead',factor:'preparation',roleId:'direct-resource',stem:'Gyeong'}]}};
const time=h=>'2025-04-03T'+String(h).padStart(2,'0')+':00:00.000Z';
const slot=(level,slot='visible')=>({level,slot});
const support=origins=>({id:'preparation',lane:'relevant',role:{id:'direct-resource',stem:'Gyeong'},origins});
const check=origins=>({id:'new-requirements',lane:'check',role:{id:'direct-officer',stem:'Sin'},origins});
const row=(h,evidence=[],unknown=[])=>({startUtc:time(h),endExclusiveUtc:time(h+1),elapsedMs:3600000,evidence,unknown});

test('a sustained source, a daily caveat, missing coverage and checked non-matches remain separate',()=>{
 const report={id:natal.id,spans:[
  row(0,[support([slot('seun'),slot('wolun')]),check([slot('ilun')])],[slot('daeun')]),
  row(1,[support([slot('seun'),slot('wolun')]),check([slot('ilun')])],[slot('daeun')]),
  row(2,[support([slot('seun')]),check([slot('ilun')])],[slot('daeun')]),
  row(3,[check([slot('ilun')])],[slot('daeun')]),
  row(4,[support([slot('ilun')]),check([slot('wolun')])]),
 ]};
 const r=integratedCareerTimeline(report,natal);
 const [x,y]=r.directions;
 assert.equal(r.elapsedMs,18000000);
 assert.deepEqual(x.totals,{observedMs:10800000,ruledOutMs:3600000,unresolvedMs:3600000});
 assert.deepEqual(y.totals,{observedMs:3600000,ruledOutMs:14400000,unresolvedMs:0});
 assert.deepEqual(x.intervals.map(i=>i.elapsedMs),[7200000,3600000,3600000,3600000]);
 assert.deepEqual(x.intervals[0].support.sources[0].natalMatches,[{position:'month',slot:'principal'}]);
 assert.equal(x.intervals[3].caution.state,'not-observed');
 assert.equal(y.intervals.at(-1).support.sources[0].origins[0].level,'ilun');
});

test('an endpoint or a year-and-month-only path does not establish the day-versus-background movement',()=>{
 assert.equal(integratedCareerTimeline({id:natal.id,spans:[]},natal).reason,'continuous-timing-not-checked');
 assert.equal(integratedCareerTimeline({id:natal.id,scope:'solar-only',spans:[row(0)]},natal).reason,'daily-layer-not-checked');
 assert.equal(integratedCareerTimeline({id:natal.id,spans:[row(0),row(2)]},natal).reason,'elapsed-path-discontinuous');
 assert.equal(integratedCareerTimeline({id:'another-question',spans:[row(0)]},natal),null);
});

test('real Apr 3–5 work reading agrees with direct known-time observations at interval midpoints',()=>{
 const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
 const at=(date,time='12:00')=>({date,time,zone});
 const opts={direction:'reverse'};
 const result=comparePersonalTimingObservations(birth,at('2025-04-03'),at('2025-04-05'),opts);
 const timeline=result.careerReading.timeline;
 assert.equal(timeline.status,'checked-evidence');
 assert.equal(timeline.startUtc,result.before.utc);
 assert.equal(timeline.endExclusiveUtc,result.after.utc);
 assert.equal(timeline.elapsedMs,172800000);
 assert.ok(timeline.directions.some(d=>d.totals.observedMs>0));
 const decision=(support,check)=>support==='not-observed'||check==='not-observed'?'ruled-out':
  support==='observed'&&check==='observed'?'observed':'unresolved';
 for(const {id,totals,intervals} of timeline.directions){
  assert.equal(Object.values(totals).reduce((a,b)=>a+b,0),timeline.elapsedMs);
  const first=id==='background-support-day-caution';
  for(const interval of intervals){
   const middle=Date.parse(interval.startUtc)+Math.floor(interval.elapsedMs/2);
   const local=new Date(middle+9*3600000).toISOString();
   const actual=analyzeTimingLayers(birth,at(local.slice(0,10),local.slice(11,16)),opts).careerReading.interpretation;
   const support=first?actual.background:actual.nearTerm;
   const check=first?actual.nearTerm:actual.background;
   const status=(source,kind)=>source[kind].length?'observed':source.complete?'not-observed':'unresolved';
   assert.equal(interval.state,decision(status(support,'supporting'),status(check,'cautions')),id+' '+interval.startUtc);
  }
 }
});
