import {readingRoleRecurrence} from './reading-role-recurrence.mjs';
import {LIFE_QUESTIONS} from './timing-life-questions.mjs';

export const CAREER_READING_TIMELINE_PROFILE='jeong-career-timeline@1';
export const QUESTION_READING_TIMELINE_PROFILE='jeong-question-timeline@1';

const longer=['daeun','seun','wolun'];
const daily=['ilun'];
const moments=[
 ['background-support-day-caution','relevant',longer,'check',daily],
 ['day-support-background-caution','relevant',daily,'check',longer],
];

function assess(span,lane,scope,natal){
 const sources=span.evidence.filter(row=>row.lane===lane).flatMap(row=>{
  const origins=row.origins.filter(origin=>scope.includes(origin.level));
  if(!origins.length)return [];
  const natalMatches=natal.filter(x=>x.factor===row.id&&x.lane===(lane==='relevant'?'lead':'caution')&&
   x.roleId===row.role.id&&x.stem===row.role.stem).map(({position,slot})=>({position,slot}));
  return [{factor:row.id,roleId:row.role.id,stem:row.role.stem,origins,natalMatches}];
 });
 const unresolved=span.unknown.filter(x=>scope.includes(x.level));
 return {state:sources.length?'observed':unresolved.length?'unresolved':'not-observed',sources,unresolved};
}

function evidenceSignature(reading){
 return JSON.stringify(reading.map(({state,sources,unresolved})=>[state,sources,unresolved]));
}

function together(a,b){
 return a==='not-observed'||b==='not-observed'?'ruled-out':
  a==='observed'&&b==='observed'?'observed':'unresolved';
}

function decisionFor(rows,natal,[id,supportLane,supportScope,cautionLane,cautionScope]){
 const totals={observedMs:0,ruledOutMs:0,unresolvedMs:0},intervals=[];
 for(const row of rows){
  const support=assess(row,supportLane,supportScope,natal),caution=assess(row,cautionLane,cautionScope,natal);
  const state=together(support.state,caution.state);
  totals[state==='ruled-out'?'ruledOutMs':state+'Ms']+=row.elapsedMs;
  const prior=intervals.at(-1);
  if(prior?.endExclusiveUtc===row.startUtc&&evidenceSignature([prior.support,prior.caution])===evidenceSignature([support,caution])){
   prior.endExclusiveUtc=row.endExclusiveUtc;prior.elapsedMs+=row.elapsedMs;
  }else intervals.push({startUtc:row.startUtc,endExclusiveUtc:row.endExclusiveUtc,elapsedMs:row.elapsedMs,state,support,caution});
 }
 return {id,totals,intervals};
}

/** Read qualifying evidence across real elapsed time, not scores or interpolated
 * endpoints. Keep the two directions independent; each partitions the same time. */
export function integratedCareerTimeline(report,reading){
 return report?.id==='career-transition'?integratedQuestionTimeline(report,reading):null;
}

export function integratedQuestionTimeline(report,reading,periodSpans=null){
 if(!Object.hasOwn(LIFE_QUESTIONS,report?.id)||reading?.id!==report.id)return null;
 const base={profile:report.id==='career-transition'?CAREER_READING_TIMELINE_PROFILE:QUESTION_READING_TIMELINE_PROFILE,id:report.id};
 if(!Array.isArray(report.spans)||!report.spans.length)return {...base,status:'path-unavailable',reason:'continuous-timing-not-checked'};
 if(['solar-only','without-ilun'].includes(report.scope))return {...base,status:'path-unavailable',reason:'daily-layer-not-checked'};
 let elapsedMs=0,previous=null;
 const uncheckedDurationMs=Object.fromEntries([...longer,...daily].map(level=>[level,0]));
 for(const row of report.spans){
  if(!Number.isSafeInteger(row.elapsedMs)||row.elapsedMs<=0||
    Date.parse(row.endExclusiveUtc)-Date.parse(row.startUtc)!==row.elapsedMs||previous!==null&&row.startUtc!==previous)
   return {...base,status:'path-unavailable',reason:'elapsed-path-discontinuous'};
  elapsedMs+=row.elapsedMs;previous=row.endExclusiveUtc;
  for(const level of new Set(row.unknown.map(item=>item.level)))
   if(Object.hasOwn(uncheckedDurationMs,level))uncheckedDurationMs[level]+=row.elapsedMs;
 }
 const natal=reading.natal.roles;
 return {...base,status:'checked-evidence',startUtc:report.spans[0].startUtc,endExclusiveUtc:previous,elapsedMs,
  uncheckedDurationMs,directions:moments.map(spec=>decisionFor(report.spans,natal,spec)),
  roleRecurrence:readingRoleRecurrence(report.spans,LIFE_QUESTIONS[report.id],reading.natal.rootRoster,periodSpans)};
}
