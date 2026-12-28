import {classifyVector,proposedClimateVector} from './natal-climate-vector.mjs';
import {climateSignMembership} from './natal-climate-observation.mjs';
const positions=['year','month','day','hour'],axes=['stem','branch'];
const plus=(a,b)=>({T:a.T+b.T,M:a.M+b.M});
const minus=(a,b)=>({T:a.T-b.T,M:a.M-b.M});
/** A paired sensitivity calculation, never a factual removal of a branch.
 * Preserve the month-derived season term even when that position is omitted
 * from the separate eight-sign contribution model. Do not alter signs, season,
 * the chart's roots or the underlying evidence. */
export function natalVoidClimateSensitivity(pillars,omitted){
 if(!Array.isArray(omitted)||omitted.some(p=>!positions.includes(p)))throw TypeError('valid branch positions required');
 const known=new Set(omitted),slots=positions.flatMap(position=>axes.map(axis=>{
  const sign=pillars?.[position]?.[axis],membership=climateSignMembership(axis,sign);
  return {position,axis,status:membership?'checked':'withheld',sign:membership?sign:null,...(membership??{thermal:null,moisture:null})};
 }));
 const modeled=proposedClimateVector({slots});
 if(!modeled.result||!modeled.baseline.vector)return {status:'withheld',profile:modeled.profile,withheld:[...modeled.withheld],actualClimateEffect:'not-established'};
 const rows=modeled.contributions.map(r=>{
  const [position,axis]=r.id.split('/');
  const removed=axis==='branch'&&known.has(position);
  const baseline={...r.vector},after=removed?{T:0,M:0}:{...baseline};
  return {id:r.id,sign:r.sign,removed,baseline,after,difference:minus(after,baseline)};
 });
 const baseSeason={...modeled.baseline.vector};
 const current=rows.reduce((a,r)=>plus(a,r.after),baseSeason);
 const baseline={...modeled.result},after=classifyVector(current.T,current.M);
 const difference={...minus(after,baseline),distance:after.distance-baseline.distance};
 const sum=rows.reduce((a,r)=>plus(a,r.difference),{T:0,M:0});
 if(sum.T!==difference.T||sum.M!==difference.M)throw Error('Climate sensitivity contributions did not reconcile');
 return {status:'counterfactual-only',profile:modeled.profile,season:{id:modelledSeasonId(modeled),vector:baseSeason,unchanged:true},baseline,after,difference,rows,actualClimateEffect:'not-established'};
}
function modelledSeasonId(m){return m.baseline.id;}
/** Envelope over real whole-chart records that jointly met the conditions.
 * Never subtract independently selected extrema or mix climate and structure
 * from incompatible candidates. */
export function pairedClimateStructuralEnvelope(rows){
 const matches=rows.filter(r=>r.joint);
 const modeled=matches.filter(r=>r.climate?.status==='counterfactual-only'&&r.structural?.status==='counterfactual-only');
 const range=values=>values.length?{min:Math.min(...values),max:Math.max(...values)}:null;
 const cells=new Map(),direction=x=>x>0?'increase':x<0?'decrease':'unchanged';
 for(const r of modeled){
  const key=[direction(r.climate.difference.distance),direction(r.structural.difference)].join('/');
  const cell=cells.get(key)??{climateDistance:direction(r.climate.difference.distance),structuralUnits:direction(r.structural.difference),signatures:[]};
  cell.signatures.push(r.signature);cells.set(key,cell);
 }
 return {matchedCandidateCount:matches.length,modeledCandidateCount:modeled.length,withheldCandidateCount:matches.length-modeled.length,temperatureDifference:range(modeled.map(r=>r.climate.difference.T)),moistureDifference:range(modeled.map(r=>r.climate.difference.M)),distanceDifference:range(modeled.map(r=>r.climate.difference.distance)),structuralDifference:range(modeled.map(r=>r.structural.difference)),jointDirections:[...cells.values()],countsAreProbabilities:false,mode:'counterfactual-only'};
}
