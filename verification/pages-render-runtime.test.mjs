import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,symlink,cp} from 'node:fs/promises';
import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';
import {preparePagesRenderRuntime,runRenderSetup} from './pages-render-runtime.mjs';
async function fixture(){
 const root=await mkdtemp(join(tmpdir(),'render-runtime-')),core=join(root,'packages/pillars-core'),verify=join(root,'verification');await mkdir(core,{recursive:true});await mkdir(verify,{recursive:true});
 const manifest={name:'sample-engine',version:'1.0.0',dependencies:{'astronomy-engine':'2.1.19'}},lock={lockfileVersion:3,packages:{'':manifest,'node_modules/astronomy-engine':{version:'2.1.19'}}};
 await writeFile(join(core,'package.json'),JSON.stringify(manifest));await writeFile(join(core,'package-lock.json'),JSON.stringify(lock));await writeFile(join(core,'index.mjs'),"import 'astronomy-engine';\n");
 const install=async(version='2.1.19')=>{const dep=join(core,'node_modules/astronomy-engine');await mkdir(dep,{recursive:true});await writeFile(join(dep,'package.json'),JSON.stringify({name:'astronomy-engine',version}));};
 return {root,core,file:join(verify,'check-pages-browser.mjs'),manifest,lock,install,cleanup:()=>rm(root,{recursive:true,force:true})};
}
test('native clean setup installs locked production dependencies exactly once before fresh import probe',async()=>{const f=await fixture();try{
 const calls=[],report=[];await preparePagesRenderRuntime(f.file,{env:{GITHUB_ACTIONS:'true'},run:async(command,args,opts)=>{calls.push({command,args,opts});if(command==='npm')await f.install();},report:s=>report.push(s)});
 assert.equal(calls.length,2);assert.deepEqual(calls[0].args,['ci','--omit=dev','--ignore-scripts','--no-audit','--no-fund','--prefix',f.core]);assert.equal(calls[0].opts.cwd,f.core);assert.equal(calls[1].command,process.execPath);assert.match(calls[1].args[2],/packages\/pillars-core\/index\.mjs/);assert.match(report.at(-1),/import verified/);
 }finally{await f.cleanup();}});
test('already installed exact dependency does not reinstall; imports in a fresh process',async()=>{const f=await fixture();try{await f.install();const calls=[];await preparePagesRenderRuntime(f.file,{env:{},run:async(...a)=>calls.push(a),report:()=>{}});assert.equal(calls.length,1);assert.equal(calls[0][0],process.execPath);}finally{await f.cleanup();}});
test('non-native missing dependency, failed install or incomplete install never starts a browser or reports success',async()=>{const f=await fixture();try{
 let calls=0;await assert.rejects(preparePagesRenderRuntime(f.file,{env:{},run:async()=>{calls++;},report:()=>{}}),/missing/);assert.equal(calls,0);
 await assert.rejects(preparePagesRenderRuntime(f.file,{env:{GITHUB_ACTIONS:'true'},run:async()=>{calls++;throw Error('fixture install failed');},report:()=>{}}),/fixture install failed/);assert.equal(calls,1);
 await assert.rejects(preparePagesRenderRuntime(f.file,{env:{GITHUB_ACTIONS:'true'},run:async()=>{calls++;},report:()=>{}}),/remain missing/);assert.equal(calls,2);
 }finally{await f.cleanup();}});
test('lock mismatch, linked dependency directory and failed import fail closed',async()=>{const f=await fixture();try{
 await writeFile(join(f.core,'package-lock.json'),JSON.stringify({...f.lock,packages:{...f.lock.packages,'':{...f.manifest,version:'9.0.0'}}}));await assert.rejects(preparePagesRenderRuntime(f.file,{env:{GITHUB_ACTIONS:'true'},run:async()=>assert.fail('must not run')}),/lockfile/);
 await writeFile(join(f.core,'package-lock.json'),JSON.stringify(f.lock));const target=join(f.root,'linked');await mkdir(target);await symlink(target,join(f.core,'node_modules'),'dir');await assert.rejects(preparePagesRenderRuntime(f.file,{env:{GITHUB_ACTIONS:'true'},run:async()=>assert.fail('must not run')}),/linked/);await rm(join(f.core,'node_modules'));await f.install();
 let done=false;await assert.rejects(preparePagesRenderRuntime(f.file,{env:{},run:async()=>{throw Error('fixture import failed');},report:()=>{done=true;}}),/fixture import failed/);assert.equal(done,false);
 }finally{await f.cleanup();}});
test('actual subprocess failure is propagated',async()=>{await runRenderSetup(process.execPath,['-e','process.exit(0)'],{cwd:process.cwd(),env:process.env});await assert.rejects(runRenderSetup(process.execPath,['-e','process.exit(7)'],{cwd:process.cwd(),env:process.env}),/\(7\)/);});
