import assert from 'node:assert/strict';import {performance} from 'node:perf_hooks';import {gzipSync} from 'node:zlib';
import {natalClockCoverageFor,dayPillarReferenceFor,hiddenStemsFor} from '../packages/pillars-core/index.mjs';
import {comparePersonalTimingObservations} from '../packages/pillars-core/timing-analysis.mjs';
import {prepareConditionalOccupiedRolePaths,prepareConditionalRoleDurationIndex,prepareConditionalRoleIndexDirect} from '../packages/pillars-core/timing-conditional-occupied-roles.mjs';
import {queryConditionalDurationConjunction} from '../packages/pillars-core/timing-conditional-duration-conjunction.mjs';
import {compactCandidatePathIndex,prepareCompactCandidateLookup} from '../packages/pillars-core/timing-compact-candidate-path-index.mjs';
const H=3600000,D=24*H,anchor=Date.UTC(2000,0,7),phases=['Wood','Fire','Earth','Metal','Water'],pos=['year','month','day','hour'],levels=['seun','wolun','ilun'];
const definitions=[['eating-god-controls-seven-killings',[2],[6]],['hurting-officer-controls-seven-killings',[3],[6]],['hurting-officer-resource',[8,9],[3]],['direct-officer-resource',[7],[8,9]],['seven-killings-resource',[6],[8,9]],['eating-god-generates-wealth',[2],[4,5]],['hurting-officer-generates-wealth',[3],[4,5]],['wealth-generates-authority',[4,5],[6,7]]];
const domainKey=c=>pos.map(p=>c[p].stem+' '+c[p].branch).join('|'),role=(d,h)=>2*((phases.indexOf(h.element)-phases.indexOf(d.stemElement)+5)%5)+Number(h.polarity!==d.stemPolarity);
const dates=[['Asia/Seoul','2024-02-01','2024-03-01'],['America/St_Johns','2010-10-23','2010-11-22'],['Australia/Lord_Howe','2024-03-24','2024-04-23']];
const stats={domains:0,charts:0,slices:0,paths:0,queries:0,matchingShort:0,rows:[]};
for(const [zone,date,endDate] of dates)for(const dayRule of ['midnight','late-rat']){
 const birth={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule},first={date,time:'12:00',zone},second={date:endDate,time:'12:00',zone};
 const short={date:new Date(Date.parse(date)+D).toISOString().slice(0,10),time:'12:00',zone};
 const small=prepareConditionalOccupiedRolePaths(birth,first,short);assert.equal(small.status,'conditional-occupied-named-role-paths');assert.equal(small.periodCoverage.ilun,small.elapsedMs);stats.matchingShort++;
 const t=performance.now(),raw=prepareConditionalOccupiedRolePaths(birth,first,second),createMs=performance.now()-t;assert.equal(raw.status,'conditional-occupied-named-role-paths');assert.equal(raw.periodCoverage.ilun,raw.elapsedMs);assert.equal(raw.periodCoverage.daeun,0);stats.domains++;
 const n=new Map(natalClockCoverageFor(birth).charts.map(c=>[domainKey(c),c])),comparison=comparePersonalTimingObservations(birth,first,second);
 const fmt=new Intl.DateTimeFormat('en-US',{timeZone:zone,calendar:'gregory',numberingSystem:'latn',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit'});
 const daily=ms=>{const p=Object.fromEntries(fmt.formatToParts(new Date(ms)).filter(x=>x.type!=='literal').map(x=>[x.type,Number(x.value)]));let i=Math.floor((Date.UTC(p.year,p.month-1,p.day)-anchor)/D)+(dayRule==='late-rat'&&p.hour===23?1:0);return dayPillarReferenceFor(['Gap','Eul','Byeong','Jeong','Mu','Gi','Gyeong','Sin','Im','Gye'][(i%10+10)%10],['Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae'][(i%12+12)%12]).pillar};
 const spanAt=t=>comparison.solarPathBetween.spans.find(s=>Date.parse(s.startUtc)<=t&&t<Date.parse(s.endExclusiveUtc));
 const models=[];
 for(const c of raw.cases){
  const natal=n.get(c.basis);assert.equal(c.dayStem,natal.day.stem);
  const base=pos.flatMap(p=>[...(p==='day'?[]:[{id:p+'/stem',stem:natal[p].stem,branch:null,element:natal[p].stemElement,polarity:natal[p].stemPolarity}]),...hiddenStemsFor(natal[p].branch).map(h=>({...h,id:p+'/hidden/'+h.role,branch:natal[p].branch}))]);
  const slices=[];for(const s of c.slices){const instant=Date.parse(s.startUtc),last=Date.parse(s.endExclusiveUtc)-1,solar=spanAt(instant);
   assert.equal(daily(instant),daily(last));assert.deepEqual(solar.pillars,spanAt(last).pillars);
   const signs={seun:solar.pillars.seun,wolun:solar.pillars.wolun,ilun:daily(instant)},roster=[...base];
   for(const level of levels){const p=dayPillarReferenceFor(...signs[level].split(' '));roster.push({id:level+'/stem/visible',stem:p.stem,element:p.stemElement,polarity:p.stemPolarity,branch:null});for(const h of hiddenStemsFor(p.branch))roster.push({...h,id:level+'/branch/'+h.role,branch:p.branch});}
   const paths=new Set();for(const [id,from,to] of definitions){const f=roster.filter(x=>from.includes(role(natal.day,x))),t=roster.filter(x=>to.includes(role(natal.day,x))),all=f.flatMap(a=>t.filter(b=>!pos.includes(a.id.split('/')[0])||!pos.includes(b.id.split('/')[0])).map(b=>JSON.stringify([c.dayStem,id,a.id+'>'+b.id,a.stem,b.stem,a.branch,b.branch])));
    assert.deepEqual(s.views.find(x=>x.id===id).paths.map(p=>p.identity).sort(),all.sort());stats.paths+=all.length;for(const k of all)paths.add(k);}
   slices.push({paths,ms:s.elapsedMs});stats.slices++;
  }models.push({basis:c.basis,slices});stats.charts++;
 }
 const idx=prepareConditionalRoleDurationIndex(raw);assert.equal(idx.status,'prepared-conditional-role-duration-index');const direct=prepareConditionalRoleIndexDirect(birth,first,second);assert.deepEqual(compactCandidatePathIndex(direct),compactCandidatePathIndex(idx));assert.deepEqual(direct.periodCoverage,raw.periodCoverage);const keys=[...new Set(models.flatMap(c=>c.slices.flatMap(s=>[...s.paths])))].sort(),queryLatencies=[],compactLatencies=[],compact=compactCandidatePathIndex(idx),lookup=prepareCompactCandidateLookup(compact);
 for(let j=0;j<40;j++){const choice=[...new Set(Array.from({length:4},(_,k)=>keys[(j*137+k*37)%keys.length]))];if(choice.length!==4)continue;const conditions=choice.map((path,k)=>({path,minimumMs:k%2?D:1}));const t=performance.now(),q=queryConditionalDurationConjunction(idx,conditions,H);queryLatencies.push(performance.now()-t);const ct=performance.now(),cq=lookup.query(conditions,H);compactLatencies.push(performance.now()-ct);assert.deepEqual(cq,q);
  assert.equal(q.rows.length,models.length);
  for(const [i,c] of models.entries()){const m=conditions.map(x=>c.slices.filter(s=>s.paths.has(x.path)).reduce((a,s)=>a+s.ms,0)),joint=c.slices.filter(s=>conditions.every(x=>s.paths.has(x.path))).reduce((a,s)=>a+s.ms,0);assert.deepEqual(q.rows[i].individualMs,m);assert.equal(q.rows[i].overlapMs,joint);assert.equal(q.rows[i].joint,m.every((x,k)=>x>=conditions[k].minimumMs)&&joint>=H);}
  stats.queries++;
 }
 queryLatencies.sort((a,b)=>a-b);compactLatencies.sort((a,b)=>a-b);const compactBuffer=Buffer.from(JSON.stringify(compact));const rawBytes=Buffer.byteLength(JSON.stringify(raw)),idxBuffer=Buffer.from(JSON.stringify(idx));stats.rows.push({zone,dayRule,candidates:models.length,slicesPerCandidate:models[0].slices.length,rawBytes,indexBytes:idxBuffer.length,indexGzipBytes:gzipSync(idxBuffer).length,compactBytes:compactBuffer.length,compactGzipBytes:gzipSync(compactBuffer).length,compactQueryP95Ms:compactLatencies[Math.ceil(compactLatencies.length*.95)-1],createMs,queryP95Ms:queryLatencies[Math.ceil(queryLatencies.length*.95)-1],elapsedDays:raw.elapsedMs/D,rssMiB:process.memoryUsage().rss/1048576});
}
console.log(JSON.stringify({...stats,scope:'Independent conditional monthly path oracle. Daily coverage extended to 32 days, same natal chart for every slice, Daeun withheld. Independent civil day and stem relation oracle, direct set intersections.'},null,2));
