// Private readout for one shared climate/strength direction matrix.
// Whole-chart/profile selection is a view filter, not a new birth-time
// determination or choice of a doctrinal school.
const supported=['supports','opposes','neutral','not-directional','withheld'];
const status=states=>states.some(x=>x==='neutral'||x==='opposes')?'excluded':states.every(x=>x==='supports')?'supported':'unresolved';
const totals=states=>({supported:states.filter(x=>x==='supported').length,excluded:states.filter(x=>x==='excluded').length,unresolved:states.filter(x=>x==='unresolved').length});
const meta={countsAreProbabilities:false,actualUsefulGod:'not-established',rankingAltered:false};
const reject=reason=>({status:'withheld',reason,...meta});
function conflicts(rows,conditions){
 const m=[];for(let mask=1;mask<2**conditions.length;mask++){
  if(m.some(x=>(x&mask)===x))continue;
  const idx=conditions.map((_,i)=>i).filter(i=>mask>>i&1);
  if(rows.every(r=>status(idx.map(i=>r.states[i]))==='excluded'))m.push(mask);
 }
 return m.map(mask=>conditions.map((_,i)=>i+1).filter(i=>mask>>(i-1)&1));
}
export function multiStemDirectionReadout(result,{signature=null,profile=null}={}){
 if(result?.status!=='conditional-multi-stem-direction'||!Array.isArray(result.rows)||!result.rows.length||!Array.isArray(result.conditions)||!result.conditions.length||result.conditions.length>6)return reject('checked-direction-result-required');
 const charts=[...new Set(result.rows.map(x=>x.signature))],profiles=[...new Set(result.rows.map(x=>x.profile))];
 if(charts.length!==result.candidateCount||profiles.length!==result.profileCount||result.rows.length!==charts.length*profiles.length||new Set(result.rows.map(x=>JSON.stringify([x.signature,x.profile]))).size!==result.rows.length||result.rows.some(r=>r.states?.length!==result.conditions.length||r.states.some(s=>!supported.includes(s))||r.status!==status(r.states)||r.evidence?.length!==result.conditions.length||r.evidence.some((e,i)=>e.stem!==result.conditions[i].stem||e.axis!==result.conditions[i].axis||e.state!==r.states[i])))return reject('invalid-fixed-matrix');
 if(signature!=null&&!charts.includes(signature)||profile!=null&&!profiles.includes(profile))return reject('incompatible-selection');
 const rows=result.rows.filter(r=>(signature==null||r.signature===signature)&&(profile==null||r.profile===profile));
 const chartRows=charts.filter(c=>rows.some(r=>r.signature===c)).map(c=>({signature:c,...totals(rows.filter(r=>r.signature===c).map(r=>r.status))}));
 const profileRows=profiles.filter(p=>rows.some(r=>r.profile===p)).map(p=>({profile:p,...totals(rows.filter(r=>r.profile===p).map(r=>r.status))}));
 const joint=totals(rows.map(r=>r.status)),individual=result.conditions.map((c,i)=>({condition:c,...totals(rows.map(r=>status([r.states[i]])))}));
 const excluded=joint.excluded===rows.length;
 return structuredClone({status:'compared-direction',signature,profile,charts,profiles,selectedCharts:chartRows.length,selectedProfiles:profileRows.length,cellCount:rows.length,wholeCellCount:result.rows.length,joint,individual,checkedJointChartCount:chartRows.filter(x=>x.supported>0).length,possibleJointChartCount:chartRows.filter(x=>x.supported+x.unresolved>0).length,wholeChartAllSelectedProfilesCount:chartRows.filter(x=>x.supported===profileRows.length).length,commonProfiles:profileRows.filter(x=>x.supported===chartRows.length).map(x=>x.profile),minimalConflicts:excluded?conflicts(rows,result.conditions):[],selectedCell:signature!=null&&profile!=null?rows[0]:null,...meta});
}
