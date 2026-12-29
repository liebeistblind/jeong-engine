import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {exactDaeunElapsedClock,exactDaeunOrderAt} from '../packages/pillars-core/daeun-windows.mjs';
const r=spawnSync('lean',[fileURLToPath(new URL('./ExactDaeunClock.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:1e6});assert.equal(r.status,0,r.stderr+'\n'+r.stdout);
const D=259200000n,Y=31556952000n,decade=Number(10n*Y);let checks=0,exact=0;
for(let i=0;i<256;i++){const t=Date.UTC(1901+i%199,i%12,1)+i*73,d=(i*239017)%2592000000,c=exactDaeunElapsedClock(t,t+(i%2?d:-d));assert.ok(c);
 for(let j=0;j<=10;j++){const a=c.firstStartMs+j*decade,n=(BigInt(d)+BigInt(j*10)*D)*Y;assert.ok(BigInt(a-t-1)*D<n);assert.ok(BigInt(a-t)*D>=n);assert.equal(exactDaeunOrderAt(c,a),j+1);assert.equal(exactDaeunOrderAt(c,a-1),a===t?-1:j);if(BigInt(a-t)*D===n)exact++;checks++;}
}
assert.equal(checks,2816);assert.ok(exact);console.log(JSON.stringify({theorems:5,checkedEdges:checks,exactEquality:exact}));
