// Private deterministic witness bridge for the future language-model IR.
// No raw date/time, no personal identifiers, no new chart claims.
// Model clauses describe a proposed direction, not a confirmed useful god.
const axes=['thermal','moisture','structure','disease-remedy','mediation'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const states=['supports','opposes','neutral','not-directional','withheld'];
const witnessMeta={countsAreProbabilities:false,actualUsefulGod:'not-established',historicalRulesVerified:false};
const reject=reason=>({status:'withheld',reason,...witnessMeta});
const state=xs=>xs.some(x=>x==='opposes'||x==='neutral')?'excluded':xs.every(x=>x==='supports')?'supported':'unresolved';
const sigKey=(p,i)=>'chart-'+(p+1)+'/profile-'+(i+1);
const onlyKeys=(o,keys)=>Object.keys(o).every(k=>keys.includes(k));
export function projectDirectionReasoningBundle(result){
 if(result?.status!=='conditional-multi-stem-direction'||!Array.isArray(result.conditions)||!result.conditions.length||result.conditions.length>6||!Array.isArray(result.rows)||!result.rows.length)return reject('checked-direction-result-required');
 const charts=[...new Set(result.rows.map(x=>x.signature))],profiles=[...new Set(result.rows.map(x=>x.profile))];
 if(charts.length!==result.candidateCount||profiles.length!==result.profileCount||result.rows.length!==charts.length*profiles.length||new Set(result.rows.map(r=>JSON.stringify([r.signature,r.profile]))).size!==result.rows.length)return reject('invalid-fixed-cell-domain');
 const constraints=result.conditions.map((x,i)=>({id:'condition-'+(i+1),stem:x.stem,axis:x.axis}));if(constraints.some(x=>!stems.includes(x.stem)||!axes.includes(x.axis))||new Set(constraints.map(x=>x.stem+'|'+x.axis)).size!==constraints.length)return reject('invalid-direction-conditions');
 const witnesses=[],cells=[];
 for(const row of result.rows){
  if(!Array.isArray(row.evidence)||row.evidence.length!==constraints.length)return reject('invalid-cell-evidence');
  const chart=charts.indexOf(row.signature),profile=profiles.indexOf(row.profile),cell=sigKey(chart,profile),ids=[],rowStates=[];
  for(const [i,rule] of constraints.entries()){
   const e=row.evidence[i];if(e.stem!==rule.stem||e.axis!==rule.axis||!states.includes(e.state)||e.evidence?.state!==e.state)return reject('inconsistent-cell-witness');
   if(['disease-remedy','mediation'].includes(e.axis)&&e.state!=='withheld')return reject('unverified-axis-not-withheld');
   const id=cell+'/'+rule.id;
   // No birth timestamps or exact personal inputs. Physical positions only
   // belong to the originating chart. A hypothetical test stem isn't
   // inserted into the chart and does not count as an observed placement.
   const physical=[];
   if(!Array.isArray(e.visible)||!Array.isArray(e.hidden))return reject('invalid-physical-evidence');
   for(const p of e.visible){if(typeof p.id!=='string'||!/^(?:natal\/)?(?:year|month|day|hour)\/stem$/.test(p.id))return reject('invalid-visible-witness');physical.push({id:p.id,kind:'visible-stem',stem:rule.stem,reference:!!p.dayReference});}
   for(const p of e.hidden){if(typeof p.id!=='string'||!/^(?:natal\/)?(?:year|month|day|hour)\/(?:hidden\/)?(?:carryover|intermediate|principal)$/.test(p.id)||!['carryover','intermediate','principal'].includes(p.role))return reject('invalid-hidden-witness');physical.push({id:p.id,kind:'hidden-stem',stem:rule.stem,role:p.role});}
   const test=e.evidence,detail={};
   for(const k of ['before','after','delta','numerator','denominator','middleBand','dayRole','grade','reason'])if(Object.hasOwn(test,k))detail[k]=test[k];
   witnesses.push({id,cell,condition:rule.id,state:e.state,kind:'proposed-axis-trial',stem:rule.stem,axis:rule.axis,physical,detail});ids.push(id);rowStates.push(e.state);
  }
  const conclusion=state(rowStates);if(conclusion!==row.status)return reject('inconsistent-joint-status');
  cells.push({id:cell,chart:'chart-'+(chart+1),profile:'profile-'+(profile+1),status:conclusion,witnessIds:ids});
 }
 return {status:'checked-direction-reasoning-projection',kind:'Jeong-direction-ir-v0',constraints,cells,witnesses,chartCount:charts.length,profileCount:profiles.length,...witnessMeta};
}
// Validate a structured claim before it is allowed to feed a deterministic
// text renderer. Never validate free text merely because it contains an ID.
export function validateDirectionClaim(bundle,claim){
 if(bundle?.status!=='checked-direction-reasoning-projection'||!claim||typeof claim!=='object'||!onlyKeys(claim,['kind','cell','condition','state','witnessIds']))return {status:'rejected',reason:'structured-claim-required'};
 const cell=bundle.cells.find(c=>c.id===claim.cell);if(!cell||!Array.isArray(claim.witnessIds)||new Set(claim.witnessIds).size!==claim.witnessIds.length)return {status:'rejected',reason:'unknown-evidence-cell'};
 if(claim.kind==='joint'){
  if(Object.hasOwn(claim,'condition')||claim.state!==cell.status||claim.witnessIds.length!==cell.witnessIds.length||cell.witnessIds.some(id=>!claim.witnessIds.includes(id)))return {status:'rejected',reason:'incomplete-or-mixed-joint-evidence'};
 }else if(claim.kind==='axis'){
  const w=bundle.witnesses.find(x=>x.cell===cell.id&&x.condition===claim.condition);if(!w||claim.state!==w.state||claim.witnessIds.length!==1||claim.witnessIds[0]!==w.id)return {status:'rejected',reason:'unsupported-axis-claim'};
 }else return {status:'rejected',reason:'unsupported-claim-type'};
 return {status:'accepted',kind:claim.kind,actualUsefulGod:'not-established'};
}
