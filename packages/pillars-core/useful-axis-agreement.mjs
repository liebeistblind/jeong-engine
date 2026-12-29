// Private P3 directional agreement, not selection of a Yongshin or a score.
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
const axes=['thermal','moisture','structure','disease-remedy','mediation'];
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const meta={actualUsefulGod:'not-established',historicalRulesVerified:false,countsAreProbabilities:false,ranking:null,selectedBirthSecond:null};
const reject=reason=>({status:'withheld',reason,...meta});
const classify=states=>states.includes('opposes')?'opposed':states.every(s=>s==='supports')?'supported':states.includes('neutral')?'checked-no-joint-support':states.some(s=>s==='withheld'||s==='not-directional')?'unresolved':'checked-no-joint-support';
export function prepareUsefulAxisAgreement(birth){
 const input=structuredClone(birth),basis=input?.birthTime?'recorded-minute':'standard';
 const m=prepareMultiAxisProfileSensitivity(input,{basis});
 if(m.status!=='prepared-multi-axis-profile-matrix')return reject(m.reason);
 const v=m.overview(),cells=v.rows.flatMap(r=>r.cells.map(c=>({signature:r.signature,profile:c.profile,stems:c.stems})));
 if(cells.some(c=>c.stems.length!==stems.length||!stems.every(s=>c.stems.some(x=>x.stem===s))))return reject('complete-checked-stem-domain-required');
 function compare(c,selected){
  const states=c.stems.map(s=>({stem:s.stem,states:selected.map(a=>s.axes[a].state),visible:s.visible,hidden:s.hidden}));
  const rows=states.map(s=>({...s,state:classify(s.states)}));
  const individual=selected.map((axis,i)=>({axis,supports:rows.filter(s=>s.states[i]==='supports').map(s=>s.stem),opposes:rows.filter(s=>s.states[i]==='opposes').map(s=>s.stem),unresolved:rows.filter(s=>['withheld','not-directional'].includes(s.states[i])).map(s=>s.stem),neutral:rows.filter(s=>s.states[i]==='neutral').map(s=>s.stem)}));
  const joint=rows.filter(r=>r.state==='supported'),unresolved=rows.filter(r=>r.state==='unresolved');
  const conflict=rows.filter(r=>r.states.includes('supports')&&r.states.includes('opposes')).map(r=>r.stem);
  const disposition=joint.length?'joint-support-available':unresolved.length?'withheld-or-nondirectional':individual.every(a=>a.supports.length)?'separate-axis-support-no-common-stem':'no-support-on-one-or-more-axes';
  return {signature:c.signature,profile:c.profile,individual,joint:joint.map(x=>x.stem),jointPhysicallyPresent:joint.filter(x=>x.visible.some(y=>!y.dayReference)||x.hidden.length).map(x=>x.stem),conflict,unresolved:unresolved.map(x=>x.stem),disposition,rows};
 }
 return Object.freeze({status:'prepared-useful-axis-agreement',...meta,query({profile,axes:selected}={}){
  if(!v.profiles.includes(profile)||!Array.isArray(selected)||selected.length<2||selected.length>axes.length||Array.from(selected).some(a=>!axes.includes(a))||new Set(selected).size!==selected.length)return reject('fixed-profile-and-distinct-axes-required');
  const result=cells.filter(c=>c.profile===profile).map(c=>compare(c,selected));
  return structuredClone({status:'checked-useful-axis-agreement',profile,axes:selected,basis:basis==='recorded-minute'?basis:'unknown-clock-candidate-grid',chartCount:result.length,rows:result,counts:Object.fromEntries(['joint-support-available','withheld-or-nondirectional','separate-axis-support-no-common-stem','no-support-on-one-or-more-axes'].map(s=>[s,result.filter(r=>r.disposition===s).length])),...meta});
 }});
}
