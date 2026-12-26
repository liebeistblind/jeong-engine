import assert from 'node:assert/strict';
import {chart} from '../packages/pillars-core/index.mjs';
import {currentDaeun} from '../packages/pillars-core/current-calendar-periods.mjs';
import {dateDaeunMinuteModel,checkedDateDaeunWindow} from '../packages/pillars-core/date-daeun-window.mjs';
import {prepareKnownMinuteMonthlyRoleBasis} from '../packages/pillars-core/timing-known-minute-role-basis.mjs';
const birth={birthDate:'1994-03-09',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'},r=chart({...birth,daeunDirection:'reverse'}),clock=r.birthClock,m=dateDaeunMinuteModel(r.daeun,clock),base=Date.parse(clock.utc),term=Date.parse(m.termUtc);
const fixtures=[{kind:'first-active',first:'1995-04-05',last:'1995-04-08',before:'before-first',after:'current'},{kind:'finite-coverage-end',first:'2095-04-04',last:'2095-04-07',before:'current',after:'after-coverage'}],report={domains:0,alternatives:0,edgeChecks:0,examples:[]};
function candidate(off){const t=base+off,age=Math.abs(term-t)/86400000/3;return [{...r.daeun,firstAgeYears:age,periods:r.daeun.periods.map((x,i)=>({...x,startsAtAgeYears:age+10*i}))},{...clock,utc:new Date(t).toISOString()}];}
for(const f of fixtures){
 const a={date:f.first,time:'12:00',zone:birth.zone,dayRule:birth.dayRule},b={date:f.last,time:'12:00',zone:birth.zone,dayRule:birth.dayRule},v=prepareKnownMinuteMonthlyRoleBasis(birth,a,b,{direction:'reverse'});
 assert.equal(v.status,'checked-known-minute-month');const start=Date.parse(v.startUtc),end=Date.parse(v.endExclusiveUtc),uncertain=v.slices.filter(s=>s.daeunStatus==='conditional-minute');
 assert.ok(uncertain.length>=1);const low=Date.parse(uncertain[0].startUtc),high=Date.parse(uncertain.at(-1).endExclusiveUtc);
 const edges=[];for(let off=0;off<60000;off++){const c=candidate(off);const selected=currentDaeun(...c,f.kind==='first-active'?end:start),edge=Date.parse(f.kind==='first-active'?selected.startUtc:selected.endExclusiveUtc);
 assert.ok(edge>=low&&edge<=high&&(off===0||edge>=edges.at(-1)));edges.push(edge);
 if(off%1000===0||off===59999){assert.equal(currentDaeun(...c,edge-1).status,f.before);assert.equal(currentDaeun(...c,edge).status,f.after);report.edgeChecks++;}
 }
 assert.equal(edges[0],low);assert.equal(edges.at(-1),high);assert.equal(v.uncertainDaeunMs,high-low);if(f.kind==='first-active'){assert.ok(v.notActiveDaeunMs>0);assert.equal(v.unresolvedDaeunMs,v.uncertainDaeunMs);}else{assert.equal(v.notActiveDaeunMs,0);assert.ok(v.unresolvedDaeunMs>v.uncertainDaeunMs);}
 for(const s of v.slices.filter(s=>s.daeunStatus!=='stable'))assert.ok(s.pathKeys.every(k=>!JSON.parse(k)[2].includes('daeun/')));
 report.domains++;report.alternatives+=edges.length;report.examples.push({kind:f.kind,before:f.before,after:f.after,min:new Date(low).toISOString(),max:new Date(high).toISOString(),unknownMs:high-low,calendarCoverage:v.coverage,stableWithDaeunMs:v.coverage.daeun});
}
const missing=prepareKnownMinuteMonthlyRoleBasis(birth,{date:'2024-02-01',time:'12:00',zone:birth.zone},{date:'2024-03-01',time:'12:00',zone:birth.zone},{direction:''});
assert.equal(missing.status,'checked-known-minute-month');assert.equal(missing.coverage.daeun,0);assert.equal(missing.uncertainDaeunMs,0);assert.equal(missing.unresolvedDaeunMs,missing.elapsedMs);assert.ok(missing.slices.every(s=>s.pathKeys.every(k=>!JSON.parse(k)[2].includes('daeun/'))));
console.log(JSON.stringify({...report,omittedDirectionCalendarMs:missing.elapsedMs,scope:'First-active vs end of finite modeled Daeun coverage distinct. Unknown or omitted direction and beyond modeled coverage must not be called checked absence of actual life or fortune. No birth instant selected.'},null,2));
