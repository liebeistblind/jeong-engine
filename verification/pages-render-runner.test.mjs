import test from 'node:test';import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {renderExecutionMode,runRenderShards} from './pages-render-runner.mjs';
test('no-argument native invocation requires both shards, explicit modes validate',()=>{
 assert.equal(renderExecutionMode([],{GITHUB_ACTIONS:'true'}),'parallel');
 assert.equal(renderExecutionMode([],{}),'serial');assert.equal(renderExecutionMode(['--parallel'],{}),'parallel');assert.equal(renderExecutionMode(['--serial'],{}),'serial');
 assert.equal(renderExecutionMode(['--internal-render-shard=A'],{}),'A');assert.equal(renderExecutionMode(['--internal-render-shard=B'],{}),'B');
 for(const args of [['--internal-render-shard=C'],['--parallel','--internal-render-shard=A'],['--skip'],['A']])assert.throws(()=>renderExecutionMode(args,{}),/Unexpected/);
});
function simulate(outcomes){const calls=[],logs=[],spawnProcess=(command,args,opts)=>{const i=calls.length;calls.push({command,args,opts});const result=new EventEmitter();result.kill=()=>{};queueMicrotask(()=>{const o=outcomes[i];if(o instanceof Error)result.emit('error',o);else result.emit('close',o[0],o[1]);});return result;};return {calls,logs,spawnProcess,report:s=>logs.push(s)};}
test('full success requires both clean child exits and exact arguments',async()=>{
 const fake=simulate([[0,null],[0,null]]),res=await runRenderShards('/tmp/suite.mjs',fake);
 assert.deepEqual(res.map(x=>x.shard),['A','B']);assert.equal(fake.calls.length,2);assert.deepEqual(fake.calls.map(x=>x.args),[['/tmp/suite.mjs','--internal-render-shard=A'],['/tmp/suite.mjs','--internal-render-shard=B']]);assert.ok(fake.calls.every(x=>x.opts.shell===false));assert.match(fake.logs.at(-1),/All two render shards passed/);
});
test('nonzero, cancellation and spawn error never produce complete proof',async()=>{
 for(const spec of [[[1,null],[0,null]],[[0,null],[null,'SIGTERM']],[[0,null],new Error('spawn failed')]]){
  const fake=simulate(spec);await assert.rejects(()=>runRenderShards('/tmp/suite.mjs',fake),/Full render did not pass/);assert.equal(fake.calls.length,2);assert.ok(!fake.logs.some(s=>s.includes('complete source suite verified')));
 }
});

test('actual child processes only succeed as a complete pair',async()=>{
 const {mkdtemp,writeFile,rm}=await import('node:fs/promises'),{tmpdir}=await import('node:os'),{join}=await import('node:path');
 const d=await mkdtemp(join(tmpdir(),'jeong-render-runner-')),file=join(d,'fixture.mjs');
 try{
  await writeFile(file,"const x=process.argv[2];if(!['--internal-render-shard=A','--internal-render-shard=B'].includes(x))process.exit(5);if(process.env.FAIL_SHARD&&x.endsWith(process.env.FAIL_SHARD))process.exit(3);");
  assert.deepEqual((await runRenderShards(file,{report:()=>{}})).map(x=>x.code),[0,0]);
  await assert.rejects(runRenderShards(file,{env:{...process.env,FAIL_SHARD:'B'},report:()=>{}}),/Full render did not pass/);
 }finally{await rm(d,{recursive:true,force:true});}
});
