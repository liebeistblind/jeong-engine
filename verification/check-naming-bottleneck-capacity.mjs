import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {namingPhaseBottleneck,namingOccurrenceRange} from '../packages/pillars-core/naming-distinct-occurrences.mjs';
const run=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./NamingBottleneckCapacity.lean',import.meta.url))],{encoding:'utf8',maxBuffer:3*1024*1024});
assert.equal(run.status,0,String(run.error??run.stderr??'')+String(run.stdout??'').slice(0,2000));
let total=0,two=0,three=0,certificates=0;
for(const line of run.stdout.trim().split('\n')){
 const [n,...v]=line.split(' ').map(Number),needs=v.slice(0,n),masks=v.slice(n,n*2),[lo,hi]=v.slice(n*2),range=namingOccurrenceRange(needs,masks),q=namingPhaseBottleneck(needs,masks);
 assert.equal(q.deficit,n-hi,line);assert.equal(namingPhaseBottleneck(needs,range.minimumAssignment).deficit,n-lo,line);
 // Independent physical-subset enumeration confirms all minimal phase sets.
 const groups=new Set();let max=0;
 for(let s=1;s<(1<<n);s++){
  let m=0,count=0;for(let i=0;i<n;i++)if(s&(1<<i)){m|=needs[i];count++}
  const difference=count-masks.filter(v=>v&m).length;
  if(difference<=0)continue;
  if(difference>max){max=difference;groups.clear()}if(difference===max)groups.add(m);
 }
 const minimal=[...groups].filter(p=>![...groups].some(q=>q!==p&&(q&p)===q)).sort((a,b)=>a-b);
 assert.deepEqual(q.bottlenecks.map(x=>x.phaseMask).sort((a,b)=>a-b),minimal,line);
 for(const g of q.bottlenecks){
  assert.deepEqual(g.witnesses,needs.flatMap((v,i)=>v&g.phaseMask?[i]:[]));
  assert.deepEqual(g.occurrences,masks.flatMap((v,i)=>v&g.phaseMask?[i]:[]));
  assert.equal(g.needed-g.available,q.deficit);certificates++;
 }
 total++;if(n===2)two++;else three++;
}
assert.equal(two,25600);assert.equal(three,13824);assert.equal(total,39424);
console.log('Naming bottleneck capacity: '+total+' independent Lean assignment bounds, '+total+' fixed-minimum bounds, '+total+' physical subset certificates and '+certificates+' minimal limiting sets.');
