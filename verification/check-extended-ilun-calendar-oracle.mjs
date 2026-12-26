import assert from 'node:assert/strict';import {performance} from 'node:perf_hooks';import {extendedIlunCalendarWindow} from '../packages/pillars-core/extended-ilun-calendar-window.mjs';
const D=86400000,H=3600000,M=60000,anchor=Date.UTC(2000,0,7),stems=['Gap','Eul','Byeong','Jeong','Mu','Gi','Gyeong','Sin','Im','Gye'],branches=['Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae'];
const windows=[['America/St_Johns','2010-10-23'],['America/St_Johns','2004-10-16'],['America/New_York','2024-03-01'],['America/New_York','2024-10-18'],['Australia/Lord_Howe','2024-03-24'],['Australia/Lord_Howe','2024-09-21'],['America/Sao_Paulo','2018-10-21'],['America/Sao_Paulo','2019-02-02'],['Asia/Seoul','1988-06-19'],['Asia/Seoul','1954-03-07'],['Asia/Kathmandu','1985-12-15'],['Asia/Singapore','1981-12-15'],['Pacific/Chatham','2024-03-23']];
const stats={windows:0,segments:0,events:0,gridChecks:0,chunkParity:0,elapsedMs:0,clockChangeEvents:[],durationExamples:[],ms:0};
for(const [zone,date] of windows){const fmt=new Intl.DateTimeFormat('en-US',{timeZone:zone,calendar:'gregory',numberingSystem:'latn',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit'});
 for(const dayRule of ['midnight','late-rat']){
  const clock={zone,dayRule},start=Date.parse(date+'T12:17:00Z'),end=start+31*D+3*H;
  const oracle=ms=>{const p=Object.fromEntries(fmt.formatToParts(new Date(ms)).filter(x=>x.type!=='literal').map(x=>[x.type,Number(x.value)]));let i=Math.floor((Date.UTC(p.year,p.month-1,p.day)-anchor)/D)+(dayRule==='late-rat'&&p.hour===23?1:0);i=(i%60+60)%60;return stems[i%10]+' '+branches[i%12];};
  const t=performance.now(),v=extendedIlunCalendarWindow(clock,start,end);stats.ms+=performance.now()-t;assert.equal(v.status,'checked');for(const size of [24,35,72]){assert.deepEqual(extendedIlunCalendarWindow(clock,start,end,size),v);stats.chunkParity++}
  let k=0,previous=oracle(start),previousAt=start;const witnessed=[];
  for(let ms=start+M;ms<=end;ms=Math.min(ms+M,end)){const current=oracle(ms);if(current!==previous){let lo=previousAt,hi=ms;while(hi-lo>1){const mid=lo+Math.floor((hi-lo)/2);if(oracle(mid)===previous)lo=mid;else hi=mid;}witnessed.push([new Date(hi).toISOString(),previous,current]);}previous=current;previousAt=ms;
   while(k+1<v.segments.length&&ms>=Date.parse(v.segments[k].endExclusiveUtc))k++;
   assert.equal(ms===end?v.endPillar:v.segments[k].pillar,current,zone+dayRule+new Date(ms).toISOString());stats.gridChecks++;if(ms===end)break;
  }
  assert.deepEqual(v.events.map(x=>[x.utc,x.before,x.after]),witnessed,zone+dayRule);for(const x of v.events){const ms=Date.parse(x.utc);assert.equal(oracle(ms-1),x.before);assert.equal(oracle(ms),x.after);if(x.kind==='clock-change')stats.clockChangeEvents.push({zone,dayRule,utc:x.utc,before:x.before,after:x.after});}
  for(const s of v.segments.slice(1,-1))if(s.elapsedMs!==D)stats.durationExamples.push({zone,dayRule,start:s.startUtc,minutes:s.elapsedMs/M});
  assert.equal(v.segments.reduce((a,b)=>a+b.elapsedMs,0),end-start);stats.windows++;stats.segments+=v.segments.length;stats.events+=v.events.length;stats.elapsedMs+=v.elapsedMs;
 }
}
assert.equal(extendedIlunCalendarWindow({zone:'UTC',dayRule:'midnight'},Date.UTC(2024,0,1),Date.UTC(2024,2,1)).status,'withheld');
console.log(JSON.stringify({...stats,scope:'Independent calendar verification: independent Intl wall-day calculation and stated sexagenary anchor, every actual minute over 31-day+3h intervals, bisection on observed changes, exact millisecond before/after each engine event; four chunk sizes. Not a complete time-zone authority audit or a change to 72h product bound.'},null,2));
