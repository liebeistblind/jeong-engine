// Known recorded minute: keep stable
// decade portions without asserting a precise birth second or nominal cutover.
import {chart,birthSolarMinuteBoundary,civilClockAt,dayPillarReferenceFor,natalBalanceRoutesFor,natalRootExposureFor} from './index.mjs';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
import {dateDaeunMinuteModel,checkedDateDaeunWindow} from './date-daeun-window.mjs';
import {extendedIlunCalendarWindow} from './extended-ilun-calendar-window.mjs';
import {timingBalanceContextFor} from './timing-balance-routes.mjs';
import {periodRootExposure} from './timing-root-exposure.mjs';
import {timedNamedRoleRoutes} from './timed-named-role-routes.mjs';
const levels=['daeun','seun','wolun','ilun'],withheld=reason=>({status:'withheld',reason});
const key=p=>p.status==='current'?JSON.stringify([p.order,p.pillar?.pillar]):null;
// The two endpoint models use the same term anchor and monotone period
// boundaries. Agreement on actual order and pillar is a stable observation;
// differing endpoints or unavailable coverage must never be guessed.
export function classifyRecordedMinuteDaeun(p,q){
 if(!p||!q)return 'unconfirmed';
 if(key(p)!==null&&key(p)===key(q))return 'stable';
 if(JSON.stringify([p.status,key(p)])!==JSON.stringify([q.status,key(q)]))return 'conditional-minute';
 if(p.status==='before-first')return 'before-first';
 if(p.status==='before-birth')return 'before-birth';
 if(p.status==='after-coverage')return 'outside-modeled-coverage';
 return 'unconfirmed';
}
const pillar=sign=>typeof sign==='string'?dayPillarReferenceFor(...sign.split(' ')):null;
const normalize=(rows,start,end,pick)=>{if(!Array.isArray(rows)||!rows.length)return null;let t=start;const out=[];for(const row of rows){const lo=Date.parse(row.startUtc),hi=Date.parse(row.endExclusiveUtc),value=pick(row);if(lo!==t||hi<=lo||hi-lo!==row.elapsedMs||value===undefined)return null;out.push({lo,hi,value});t=hi;}return t===end?out:null;};
export function prepareKnownMinuteMonthlyRoleBasis(birth,first,second,{direction=''}={}){
 if(!birth?.birthTime||birth.birthLongitude!=null&&birth.birthLongitude!==''||!['','forward','reverse','birth-rule'].includes(direction))return withheld('supported-recorded-civil-minute-required');
 let reading,compare;try{reading=chart({...birth,daeunDirection:direction==='birth-rule'?'':direction,daeunSex:direction==='birth-rule'?birth.daeunSex:''});compare=comparePersonalTimingObservations(birth,first,second,{direction});}catch{return withheld('birth-or-observation-unavailable');}
 const clock=reading.birthClock,startBirth=Date.parse(clock?.utc);if(clock.status!=='resolved'||!Number.isSafeInteger(startBirth)||!reading.pillars||birthSolarMinuteBoundary(clock))return withheld('natal-minute-boundary-unresolved');
 const last=civilClockAt(startBirth+59999,clock.zone);if(last.date!==clock.civilDate||last.time.slice(0,5)!==clock.civilTime||last.offsetSeconds!==clock.utcOffsetSeconds)return withheld('recorded-minute-offset-boundary');
 const start=Date.parse(compare.before?.utc),end=Date.parse(compare.after?.utc);if(compare.before?.timeMode!=='entered'||compare.after?.timeMode!=='entered'||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<=start||end-start>32*86400000)return withheld('exact-bounded-interval-required');
 const solar=compare.solarPathBetween?.status==='checked'?normalize(compare.solarPathBetween.spans,start,end,x=>{const seun=pillar(x.pillars.seun),wolun=pillar(x.pillars.wolun);return seun&&wolun?{seun,wolun}:undefined;}):null;
 const extended=extendedIlunCalendarWindow({zone:compare.before.zone,dayRule:compare.before.dayRule},start,end),daily=extended.status==='checked'?normalize(extended.segments,start,end,x=>pillar(x.pillar)??undefined):null;
 if(!solar||!daily)return withheld('solar-or-ilun-interval-unconfirmed');
 const model=direction?dateDaeunMinuteModel(reading.daeun,clock):null,earliest=model?checkedDateDaeunWindow(reading.daeun,clock,compare.before.utc,compare.after.utc):null,latest=model?checkedDateDaeunWindow(model.lateDaeun,model.lateClock,compare.before.utc,compare.after.utc):null;
 const a=earliest?normalize(earliest.spans,start,end,x=>x.period):null,b=latest?normalize(latest.spans,start,end,x=>x.period):null;
 const edges=[...new Set([start,end,...[solar,daily,a,b].filter(Boolean).flatMap(rows=>rows.flatMap(x=>[x.lo,x.hi]))])].sort((x,y)=>x-y);const at=(rows,t)=>rows?.find(x=>x.lo<=t&&t<x.hi)?.value??null;
 const physical=natalRootExposureFor(reading),balance=natalBalanceRoutesFor(reading),slices=[],coverage=Object.fromEntries(levels.map(l=>[l,0]));let uncertainDaeunMs=0,unresolvedDaeunMs=0,notActiveDaeunMs=0;const bound=p=>p?{status:'at-observation',pillar:p}:{status:'withheld',pillar:null};
 for(let i=0;i<edges.length-1;i++){const lo=edges[i],hi=edges[i+1],p=at(a,lo),q=at(b,lo),dc=classifyRecordedMinuteDaeun(p,q),stable=dc==='stable'?pillar(p.pillar.pillar):null;if(dc==='stable'&&!stable)return withheld('invalid-decade-pillar');
 if(dc==='conditional-minute')uncertainDaeunMs+=hi-lo;
 if(dc==='before-first')notActiveDaeunMs+=hi-lo;
 else if(dc!=='stable')unresolvedDaeunMs+=hi-lo;
 const checked={daeun:stable,...at(solar,lo),ilun:at(daily,lo)};if(levels.slice(1).some(l=>!checked[l]))return withheld('incomplete-interval');const ctx=timingBalanceContextFor(balance,Object.fromEntries(levels.slice(1).map(l=>[l,bound(checked[l])])),bound(stable)),v=timedNamedRoleRoutes({balanceContext:ctx,rootExposure:periodRootExposure(physical,ctx)});if(v.status!=='observed-timed-named-role-routes'||v.unknownNatal.length)return withheld('unconfirmed-natal-roster');for(const l of levels)if(checked[l])coverage[l]+=hi-lo;
 const pathKeys=v.mechanisms.flatMap(m=>m.pairs.filter(x=>x.scope!=='natal').map(x=>JSON.stringify([v.dayStem,m.id,x.key,x.fromSign,x.toSign,x.fromBranch,x.toBranch])));slices.push({startUtc:new Date(lo).toISOString(),endExclusiveUtc:new Date(hi).toISOString(),elapsedMs:hi-lo,checked:Object.fromEntries(levels.map(l=>[l,checked[l]?.pillar??null])),daeunStatus:dc,pathKeys:pathKeys.sort()});}
 const basis=['year','month','day','hour'].map(p=>reading.pillars[p]?.pillar).join('|');if(!basis||basis.split('|').some(p=>!p))return withheld('incomplete-natal-chart');
 return {status:'checked-known-minute-month',basis,dayStem:reading.pillars.day.stem,startUtc:compare.before.utc,endExclusiveUtc:compare.after.utc,elapsedMs:end-start,coverage,uncertainDaeunMs,unresolvedDaeunMs,notActiveDaeunMs,slices,birthSecondSelected:false,scope:'recorded-minute stable role-path evidence only'};
}
