import {spawn} from 'node:child_process';
import {readFile,lstat} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
const packageName=/^(?:@[a-z0-9_.-]+\/)?[a-z0-9_.-]+$/iu;
const json=async p=>JSON.parse(await readFile(p,'utf8'));
export function runRenderSetup(command,args,{cwd,env}){
 return new Promise((resolve,reject)=>{
  let child;try{child=spawn(command,args,{cwd,env,stdio:'inherit',shell:false});}catch(error){reject(error);return;}
  child.once('error',reject);
  child.once('close',(code,signal)=>code===0&&!signal?resolve():reject(Error('Render runtime command failed: '+command+' ('+(signal??code)+')')));
 });
}
async function checkLockedDependencies(core,manifest,lock){
 const dependencies=manifest.dependencies??{},root=lock.packages?.[''];
 if(lock.lockfileVersion!==3||!root||root.name!==manifest.name||root.version!==manifest.version||JSON.stringify(Object.entries(root.dependencies??{}).sort())!==JSON.stringify(Object.entries(dependencies).sort()))throw Error('Render runtime lockfile does not match engine manifest');
 const missing=[];
 for(const [name,requested] of Object.entries(dependencies)){
  if(!packageName.test(name))throw Error('Invalid engine dependency name');
  const expected=lock.packages['node_modules/'+name]?.version;
  if(typeof expected!=='string'||!expected||requested!==expected)throw Error('Engine production dependency not exactly locked: '+name);
  try{const installed=await json(resolve(core,'node_modules',name,'package.json'));if(installed.name!==name||installed.version!==expected)missing.push(name);}
  catch(error){if(error.code!=='ENOENT')throw error;missing.push(name);}
 }
 return missing;
}
/** The GitHub render workflow installs only verification dependencies. Browser
 * assertions also import the actual calendar engine as an independent oracle.
 * Prepare that locked runtime once in the parent, before either child starts.
 * Never hide a failed install, import, or child test. */
export async function preparePagesRenderRuntime(file,{env=process.env,run=runRenderSetup,report=console.log}={}){
 if(typeof file!=='string'||!file)throw TypeError('Render suite path required');
 const core=resolve(dirname(file),'../packages/pillars-core');
 const manifest=await json(resolve(core,'package.json')),lock=await json(resolve(core,'package-lock.json'));
 let missing=await checkLockedDependencies(core,manifest,lock);
 if(missing.length){
  if(env.GITHUB_ACTIONS!=='true')throw Error('Locked render runtime dependencies missing; install packages/pillars-core before running: '+missing.join(', '));
  // Never replace a shared or linked working dependency tree on local recovery.
  let existing;try{existing=await lstat(resolve(core,'node_modules'));}catch(e){if(e.code!=='ENOENT')throw e;}
  if(existing?.isSymbolicLink())throw Error('Refusing to replace linked render runtime dependencies');
  if(process.platform!=='linux')throw Error('Automatic clean CI dependency setup expects the Linux runner');
  report('Installing locked engine runtime dependencies for browser oracle.');
  await run('npm',['ci','--omit=dev','--ignore-scripts','--no-audit','--no-fund','--prefix',core],{cwd:core,env});
  missing=await checkLockedDependencies(core,manifest,lock);
  if(missing.length)throw Error('Render runtime dependencies remain missing after locked install: '+missing.join(', '));
 }
 // Resolve/import in a fresh process rooted at the actual engine source,
 // not the sibling verification directory or a possibly cached failed import.
 await run(process.execPath,['--input-type=module','-e','await import('+JSON.stringify(pathToFileURL(resolve(core,'index.mjs')).href)+');'],{cwd:core,env});
 report('Locked engine runtime import verified before browser verification.');
}
