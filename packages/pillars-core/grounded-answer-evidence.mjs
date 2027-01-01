// A bounded answer-evidence contract, not a model or a proof of an
// explanation's origin. Only accepts internally consistent rule evidence
// supplied by the calling engine; no events, certainty or birth guess.
const F=['timing','naming','booking','relationship'],S=['supported','excluded','unresolved'],SCHEMA='jeong-grounded-answer-evidence@1';
const LIMIT=60000,meta={schema:SCHEMA,unit:'birth-millisecond',predictionAccuracy:'not-established',actualEventEffect:'not-established',trainedModel:false,countsAreProbabilities:false,selectedBirthSecond:null};
const fail=reason=>({status:'withheld',reason,...meta}),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),and=a=>a.includes('excluded')?'excluded':a.every(s=>s==='supported')?'supported':'unresolved',tally=()=>Object.fromEntries(S.map(s=>[s,0]));
const validMs=n=>Number.isSafeInteger(n)&&n>=0&&n<=LIMIT;
const tallyValid=x=>x&&Object.keys(x).length===3&&S.every(s=>validMs(x[s]))&&S.reduce((n,s)=>n+x[s],0)===LIMIT;
const assert=x=>{if(!x)throw Error('inconsistent-evidence')};
const denseIds=a=>Array.isArray(a)&&Object.keys(a).length===a.length&&Array.from({length:a.length},(_,i)=>Object.hasOwn(a,i)&&typeof a[i]==='string').every(Boolean);
export function prepareGroundedAnswerEvidence(explanation){
 try{
  const e=structuredClone(explanation);
  assert(e?.status==='checked-four-feature-explanation'&&e.schema==='jeong-four-feature-explanation@1'&&e.completeCoverage===true&&e.ruleEvidenceOnly===true&&e.elapsedMs===LIMIT&&e.unit===meta.unit&&e.countsAreProbabilities===false&&e.selectedBirthSecond===null&&e.predictionAccuracy===meta.predictionAccuracy&&e.actualEventEffect===meta.actualEventEffect);
  assert(typeof e.profile==='string'&&e.profile&&['A','B'].includes(e.relationship?.owner)&&e.relationship?.counterpart===(e.relationship.owner==='A'?'B':'A')&&e.relationship.quantifier==='all-counterpart-charts');
  assert(Array.isArray(e.segments)&&e.segments.length>=1&&e.segments.length<=LIMIT&&tallyValid(e.joint)&&F.every(f=>tallyValid(e.individual?.[f])));
  const joint=tally(),individual=Object.fromEntries(F.map(f=>[f,tally()])),claims=[],groups=new Map(),support=[],unresolved=[];let start=null,offset=0;
  const push=(id,kind,data,refs=[],required=false)=>claims.push({id,kind,data,refs,required});
  for(const [i,s] of e.segments.entries()){
   const sid='segment-'+(i+1),a=Date.parse(s.interval?.startUtc),b=Date.parse(s.interval?.endExclusiveUtc),d=s.interval?.elapsedMs;
   assert(s.id===sid&&typeof s.signature==='string'&&s.signature&&s.interval.kind==='birth-time'&&Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&validMs(d)&&d>0&&b-a===d);
   if(start===null)start=a;assert(a===start+offset&&offset+d<=LIMIT);
   assert(Array.isArray(s.records)&&s.records.length===4&&s.records.every((r,j)=>r.feature===F[j]&&r.id===sid+'/'+F[j]&&S.includes(r.state)&&r.detail&&typeof r.detail==='object'));
   const states=s.records.map(r=>r.state),supported=F.filter((_,j)=>states[j]==='supported'),excluded=F.filter((_,j)=>states[j]==='excluded'),withheld=F.filter((_,j)=>states[j]==='unresolved');
   assert(eq(s.confirmed,supported)&&eq(s.blocking,excluded)&&eq(s.withheld,withheld)&&and(states)===s.state);
   joint[s.state]+=d;s.records.forEach(r=>individual[r.feature][r.state]+=d);
   if(s.state==='supported')support.push(sid);if(s.state==='unresolved')unresolved.push(sid);
   const key=JSON.stringify([excluded,withheld]),g=groups.get(key)??{blocking:excluded,withheld,segmentIds:[],elapsedMs:0,state:s.state};g.segmentIds.push(sid);g.elapsedMs+=d;groups.set(key,g);
   push('range/'+sid,'joint-range',{startOffsetMs:offset,endExclusiveOffsetMs:offset+d,state:s.state,confirmed:supported,blocking:excluded,withheld},s.records.map(r=>r.id));
   for(const r of s.records)push('factor/'+r.id,'factor-range',{feature:r.feature,state:r.state,startOffsetMs:offset,endExclusiveOffsetMs:offset+d},[r.id]);
   offset+=d;
  }
  assert(offset===LIMIT&&eq(joint,e.joint)&&F.every(f=>eq(individual[f],e.individual[f]))&&eq(support,e.supportedSegments)&&eq(unresolved,e.unresolvedSegments));
  assert(eq([...groups.values()],e.explanationGroups));
  // State is the existence of a verified joint interval, not a lucky/unlucky
  // verdict. Even when some support exists, exclusions and unresolved
  // intervals must remain visible.
  const status=joint.supported>0?'supported':joint.unresolved>0?'unresolved':'excluded';
  assert(e.state===status);
  push('summary/joint','joint-coverage',{state:status,coverage:joint},e.segments.map(s=>s.id),true);
  for(const f of F)push('summary/'+f,'feature-coverage',{feature:f,coverage:individual[f]},e.segments.map(s=>s.id+'/'+f),true);
  for(const [i,g] of [...groups.values()].entries())push('condition/group-'+(i+1),'condition-group',g,g.segmentIds,true);
  const requiredIds=claims.filter(c=>c.required).map(c=>c.id);
  return structuredClone({status:'checked-grounded-answer-evidence',...meta,sourceKind:'caller-supplied-consistency-only',profile:e.profile,relationshipOwner:e.relationship.owner,scope:{elapsedMs:LIMIT,relationshipQuantifier:e.relationship.quantifier},requiredIds,claims});
 }catch{return fail('complete-consistent-canonical-rule-evidence-required');}
}
// A generator can choose only actual evidence records, with mandatory
// summary, counter-evidence and uncertainty groups. No free-form claims
// are accepted as verified, and caller should render selected records.
export function selectGroundedAnswerEvidence(explanation,selection){
 const p=prepareGroundedAnswerEvidence(explanation);if(p.status!=='checked-grounded-answer-evidence')return p;
 try{
  assert(selection&&Object.getPrototypeOf(selection)===Object.prototype&&Object.keys(selection).length===1&&Object.hasOwn(selection,'claimIds')&&Array.isArray(selection.claimIds)&&selection.claimIds.length<=p.claims.length&&denseIds(selection.claimIds));
  const ids=new Set(selection.claimIds),table=new Map(p.claims.map(c=>[c.id,c]));assert(ids.size===selection.claimIds.length&&selection.claimIds.every(x=>typeof x==='string'&&table.has(x))&&p.requiredIds.every(x=>ids.has(x)));
  return structuredClone({status:'checked-grounded-answer-selection',...meta,sourceKind:'caller-supplied-consistency-only',profile:p.profile,relationshipOwner:p.relationshipOwner,scope:p.scope,claims:selection.claimIds.map(x=>table.get(x)),freeFormTextVerified:false});
 }catch{return fail('all-required-and-only-known-evidence-claims-required');}
}

// The following API builds evidence directly from the canonical prepared
// engine. Its captured result is private and cannot be replaced by a reader
// or a generator. The public consistency-only API above makes no source
// authenticity claim; this wrapper explicitly labels its own provenance.
import {prepareCommonInferenceSession} from './common-inference-session.mjs';
const sourceKind='canonical-session-query';
const copy=structuredClone;
function withWitnesses(explanation){
 const p=prepareGroundedAnswerEvidence(explanation);if(p.status!=='checked-grounded-answer-evidence')return p;
 const witnesses=[];
 for(const s of explanation.segments){
  for(const r of s.records){
   // These are compact *actual engine record fields*, not input-provided
   // narrative. No synthesis can replace a physical stem with naming
   // symbolism, omit unresolved alternatives, or alter a counterpart's role.
   witnesses.push({id:'witness/'+r.id,kind:'canonical-'+r.feature+'-witness',data:{feature:r.feature,state:r.state,detail:r.detail},refs:[r.id],required:false});
  }
 }
 return copy({...p,sourceKind,claims:[...p.claims,...witnesses]});
}
export function prepareGroundedCommonAnswerSession(input){
 const prepared=prepareCommonInferenceSession(input);
 if(prepared.status!=='prepared-common-inference-session')return fail(prepared.reason);
 return Object.freeze({status:'prepared-grounded-common-answer-session',...meta,sourceKind,profiles:prepared.profiles,relationshipOwner:prepared.relationshipOwner,
  issue(request){
   const result=prepared.query(request);
   if(result.status!=='checked-common-inference-session-query')return fail(result.reason);
   const evidence=withWitnesses(result.explanation);
   if(evidence.status!=='checked-grounded-answer-evidence')return evidence;
   const byId=new Map(evidence.claims.map(c=>[c.id,c]));
   return Object.freeze({status:'issued-grounded-common-answer',...meta,sourceKind,profile:evidence.profile,relationshipOwner:evidence.relationshipOwner,
    evidence(){return copy(evidence);},
    select(selection){
     try{
      assert(selection&&Object.getPrototypeOf(selection)===Object.prototype&&Object.keys(selection).length===1&&Object.hasOwn(selection,'claimIds')&&Array.isArray(selection.claimIds)&&selection.claimIds.length<=byId.size&&denseIds(selection.claimIds));
      const ids=copy(selection.claimIds),chosen=new Set(ids);assert(ids.length<=byId.size&&chosen.size===ids.length&&ids.every(x=>typeof x==='string'&&byId.has(x))&&evidence.requiredIds.every(x=>chosen.has(x)));
      return copy({status:'checked-grounded-answer-selection',...meta,sourceKind,profile:evidence.profile,relationshipOwner:evidence.relationshipOwner,scope:evidence.scope,claims:ids.map(x=>byId.get(x)),freeFormTextVerified:false});
     }catch{return fail('all-required-and-only-known-evidence-claims-required');}
    }});
  }});
}
