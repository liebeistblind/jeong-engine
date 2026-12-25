import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {sourceNecessity} from '../packages/pillars-core/source-necessity.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url)),run=spawnSync('lean',['--run','AlternativeSufficiency.lean'],{cwd,encoding:'utf8',maxBuffer:1024*1024});
if(run.error)throw run.error;assert.equal(run.status,0,run.stderr||run.stdout);
const lines=run.stdout.trim().split(/\r?\n/);assert.equal(lines.length,12);
for(const line of lines){
 const v=line.split(' ');assert.ok(v.every(x=>x==='true'||x==='false'));const a=v[0]==='true',b=v[1]==='true',c=v.length===4&&v[2]==='true';
 const n=v.length===3?{year:'Hae',month:'Myo',day:'In',hour:'Jin'}:{year:'Myo',month:'Ja',day:'In',hour:'Jin'};
 // O, Sa and Yu are checked nonmatching alternatives; no withheld source.
 const available={daeun:a?'Mi':'O',seun:b?'Mi':'Sa',wolun:'Yu',ilun:c?'Hae':'O'};
 const r=sourceNecessity(['Hae','Myo','Mi'],n,available);
 assert.equal(r.status==='timing-completion',v.at(-1)==='true');
}
console.log('Four Lean theorems and all twelve Boolean source masks agree with the minimal route classifier.');
