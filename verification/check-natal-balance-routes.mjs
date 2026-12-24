import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chart,natalBalanceRoutesFor,routeEvidenceState,NATAL_BALANCE_ROUTE_PROFILE} from '../packages/pillars-core/index.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url));
const oracle=spawnSync('lean',['--run','NatalBalanceRoutes.lean'],{cwd,encoding:'utf8'});
if(oracle.error)throw oracle.error;assert.equal(oracle.status,0,oracle.stderr||oracle.stdout);
const codes=['checked-absent','withheld','confirmed'],expected=[];
for(let a=0;a<3;a++)for(let b=0;b<3;b++){
 expected.push([2,a,b,codes.indexOf(routeEvidenceState([codes[a],codes[b]]))].join(','));
 for(let c=0;c<3;c++)expected.push([3,a,b,c,codes.indexOf(routeEvidenceState([codes[a],codes[b],codes[c]]))].join(','));
}
const phaseNames=['Wood','Fire','Earth','Metal','Water'],actualPhase=new Map();
for(let i=0;i<60;i++){
 const birthDate=new Date(Date.UTC(2000,7,i+1)).toISOString().slice(0,10),x=natalBalanceRoutesFor(chart({birthDate,birthTime:'10:10',zone:'Asia/Seoul'}));
 assert.equal(x.profile,NATAL_BALANCE_ROUTE_PROFILE);
 const d=phaseNames.indexOf(x.anchor.phase);
 const phases=Object.fromEntries(['resource','output','wealth','authority'].map(f=>[f,new Set(x.roles[f].witnessIds.map(id=>phaseNames.indexOf(x.witnesses[id].phase)))]));
 for(const [f,set] of Object.entries(phases))if(set.size){assert.equal(set.size,1);let v=actualPhase.get(d)??{};const p=[...set][0];if(f in v)assert.equal(v[f],p);v[f]=p;actualPhase.set(d,v);}
}
for(let d=0;d<5;d++){const x=actualPhase.get(d);assert.ok(x);for(const f of ['resource','output','wealth','authority'])assert.ok(f in x);expected.push(['phase',d,x.resource,x.output,x.wealth,x.authority].join(','));}
assert.deepEqual(oracle.stdout.trim().split(/\r?\n/),expected);
console.log('Lean and Pillars Core agree on 36 conditional evidence combinations and all five directed elemental route families.');
