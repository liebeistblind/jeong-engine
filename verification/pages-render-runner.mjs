import {spawn} from 'node:child_process';
const shards=['A','B'];
/** The workflow's no-argument invocation remains the complete suite. Child
 * selection is an internal execution mode, never a success condition for the
 * parent. Explicit serial mode is kept for local diagnosis. */
export function renderExecutionMode(args,environment=process.env){
 if(!Array.isArray(args))throw new TypeError('argument list required');
 if(!args.length)return environment.GITHUB_ACTIONS==='true'?'parallel':'serial';
 if(args.length===1&&args[0]==='--parallel')return 'parallel';
 if(args.length===1&&args[0]==='--serial')return 'serial';
 if(args.length===1&&/^--internal-render-shard=[AB]$/.test(args[0]))return args[0].slice(-1);
 throw Error('Unexpected render test arguments');
}
export async function runRenderShards(file,{env=process.env,spawnProcess=spawn,report=console.log}={}){
 if(typeof file!=='string'||!file)throw new TypeError('render suite file required');
 const children=[];let interrupted=false;
 const term=()=>{for(const child of children){try{child.kill('SIGTERM');}catch{}}};
 const onTerm=()=>{interrupted=true;term();};
 // The parent waits for every child and fails if either did not exit cleanly.
 // GitHub also tears down the job's process group when it is cancelled.
 process.once('SIGTERM',onTerm);process.once('SIGINT',onTerm);
 try{
  const results=await Promise.all(shards.map(shard=>new Promise(resolve=>{
   report('Render shard '+shard+' started.');
   let child,done=false;
   const finish=(code,signal,error)=>{if(done)return;done=true;resolve({shard,code,signal,error});};
   try{child=spawnProcess(process.execPath,[file,'--internal-render-shard='+shard],{env,stdio:'inherit',shell:false});children.push(child);
    child.once('error',error=>finish(null,null,error instanceof Error?error.message:String(error)));
    child.once('close',(code,signal)=>finish(code,signal,null));
   }catch(error){finish(null,null,error instanceof Error?error.message:String(error));}
  })));
  const failed=results.filter(x=>x.code!==0||x.signal||x.error);
  for(const r of results)report('Render shard '+r.shard+': '+(r.code===0&&!r.signal&&!r.error?'passed':'failed')+(r.signal?' ('+r.signal+')':'')+(r.error?' - '+r.error:''));
  if(interrupted||failed.length)throw Error('Full render did not pass: '+JSON.stringify(failed));
  report('All two render shards passed; complete source suite verified.');
  return results;
 }finally{process.removeListener('SIGTERM',onTerm);process.removeListener('SIGINT',onTerm);}
}
