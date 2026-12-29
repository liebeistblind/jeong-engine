// Exact half-open partition for a resolved civil minute with fixed offset.
// No birth second is inferred. Duration measures the modeled time domain only.
const MIN=60000,HOUR=3600000,DAY=86400000;
const mod=(x,n)=>((x%n)+n)%n;
const next=(x,step,shift)=>x+step-mod(x+shift,step);
const withheld=reason=>({status:'withheld',reason,selectedBirthSecond:null,countsAreProbabilities:false});
export function partitionRecordedMinute({start,pillarWall,dayRule,solarEdges=[]}={}){
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(pillarWall)||!Number.isSafeInteger(start+MIN)||!Number.isSafeInteger(pillarWall+MIN)||!['midnight','late-rat'].includes(dayRule)||!Array.isArray(solarEdges)||solarEdges.some(x=>!Number.isSafeInteger(x)))return withheld('complete-minute-and-checked-boundaries-required');
 const end=start+MIN,edges=new Map([[start,[]],[end,[]]]);
 const add=(at,kind)=>{if(at<=start||at>=end)return;if(!edges.has(at))edges.set(at,[]);if(!edges.get(at).includes(kind))edges.get(at).push(kind);};
 for(const edge of solarEdges)add(edge,'solar-term');
 add(start+next(pillarWall,DAY,dayRule==='late-rat'?HOUR:0)-pillarWall,'day-rollover');
 add(start+next(pillarWall,2*HOUR,HOUR)-pillarWall,'hour-rollover');
 const ts=[...edges.keys()].sort((a,b)=>a-b),rows=ts.slice(0,-1).map((at,i)=>({start:at,endExclusive:ts[i+1],elapsedMs:ts[i+1]-at,startCauses:[...edges.get(at)].sort()}));
 if(rows.some(r=>r.elapsedMs<=0)||rows.reduce((n,r)=>n+r.elapsedMs,0)!==MIN)return withheld('complete-partition-required');
 return {status:'checked-recorded-minute-partition',start,endExclusive:end,elapsedMs:MIN,rows,selectedBirthSecond:null,countsAreProbabilities:false};
}
