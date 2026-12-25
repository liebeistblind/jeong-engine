import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {summarizeCheckedPatterns} from '../packages/pillars-core/timing-conditional-group-coverage.mjs';
const path=fileURLToPath(new URL('./PatternRequirement.lean',import.meta.url));
const r=spawnSync(process.env.LEAN??'lean',['--run',path],{encoding:'utf8'});
assert.equal(r.status,0,r.stderr+r.stdout);
const lines=r.stdout.trim().split('\n');assert.equal(lines.length,256);
const seen=new Set(),levels=['daeun','seun'];
for(const row of lines){
 const [a,b,...flags]=row.split(' '),n=[Number(a),Number(b)];
 assert.ok(n.every(v=>v>=0&&v<16));
 const ps=n.map((mask,index)=>{
  const checkedRoutes=Array.from({length:4},(_,v)=>v).filter(v=>mask&(1<<v)).map(v=>levels.filter((_,i)=>v&(1<<i)));
  return {index,status:checkedRoutes.some(x=>x.length===0)?'already-natal':checkedRoutes.length?'checked-timing-route':'not-established-by-checked-levels',checkedRoutes,withheldRouteCount:0};
 });
 const v=summarizeCheckedPatterns(ps);
 const req=(field,k)=>!!v[field]?.includes(levels[k]);
 const actual=[v.status!=='no-checked-pattern-covered',v.status==='all-patterns-covered',req('requiredWhenCoveredAmongChecked',0),req('requiredWhenCoveredAmongChecked',1),req('universallyRequiredAmongChecked',0),req('universallyRequiredAmongChecked',1)];
 assert.deepEqual(actual,flags.map(x=>x==='true'));
 assert.equal(v.alreadyNatalPossible,ps.some(p=>p.status==='already-natal'));
 seen.add(n.join('/'));
}
assert.equal(seen.size,256);
console.log('Five Lean theorems and all 256 two-pattern coverage/requirement cases match actual JavaScript.');
