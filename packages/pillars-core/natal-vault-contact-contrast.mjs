import {natalVaultContactEvidence} from './natal-vault-contact-evidence.mjs';
import {natalRootExposureFor,hiddenStemsFor,seasonalPhaseFor} from './index.mjs';
import {structuralStrength} from './natal-structural-strength.mjs';
const positions=['year','month','day','hour'];
/** Return two different evidence bases: already-observed visibility of the
 * stored hidden phase, and the consequence of a single explicit branch
 * omission hypothesis on the existing structural model. Neither hypothesis
 * establishes that the vault was opened or its roots were destroyed. */
export function natalVaultContactContrast(pillars){
 const observed=natalVaultContactEvidence(pillars),known=positions.filter(p=>pillars[p]?.stem&&pillars[p]?.branch),partial=Object.fromEntries(known.map(p=>[p,pillars[p]]));
 const roots=natalRootExposureFor({pillars:partial,hiddenStems:{byPillar:Object.fromEntries(known.map(p=>[p,hiddenStemsFor(partial[p].branch)]))}}),season=known.includes('month')&&known.includes('day')?seasonalPhaseFor(partial.day.stem,partial.month.branch):null,baseline=structuralStrength({},roots,season);
 const result=observed.candidates.map(candidate=>{
  const visibility=candidate.stored.map(stored=>{
   const e=roots.exposures.find(x=>x.position===candidate.position)?.rows?.find(x=>x.id===stored.id);
   const select=kind=>e?.visible.filter(x=>x.kind===kind).map(x=>x.id)??[];
   return {hiddenId:stored.id,visibleExact:select('exact-stem-exposure'),visibleSamePhase:select('same-phase-exposure'),dayContact:e?.dayContact??null,nonDayExactExposure:e?.nonDayExactExposure??'withheld',nonDaySamePhaseExposure:e?.nonDaySamePhaseExposure??'withheld',newExposure:'not-inferred'};
  });
  let structural=null;
  if(candidate.contacts.length&&baseline.result){const a=structuralStrength({},roots,season,{excludedBranches:[candidate.id]});
   if(a.result&&a.result.denominator===baseline.result.denominator&&JSON.stringify(a.season)===JSON.stringify(baseline.season)){
    const branchRows=baseline.branches.map((b,i)=>({id:b.witness,before:b.contribution,after:a.branches[i].contribution}));
    const stemRows=baseline.stems.map((b,i)=>({id:b.witness,before:b.contribution,after:a.stems[i].contribution,beforeTier:b.rootTier,afterTier:a.stems[i].rootTier}));
    const difference=a.result.numerator-baseline.result.numerator;
    if([...branchRows,...stemRows].reduce((n,b)=>n+b.after-b.before,0)!==difference)throw Error('Vault structural contrast did not reconcile');
    structural={status:'counterfactual-only',baseline:{...baseline.result},after:{...a.result},difference,season:{...baseline.season},branchRows,stemRows,hypothesis:'only-this-physical-branch-omitted'};
   }
  }
  const rootAlternatives=candidate.rootDependence.map(r=>({stem:r.stem,exact:r.exactAtTarget.length?(r.exactOutsideTarget.length?'retained-exact':r.unknownPositions.length?'withheld':'no-retained-exact-under-hypothesis'):'no-exact-at-target',samePhase:r.samePhaseAtTarget.length?(r.samePhaseOutsideTarget.length?'retained-same-phase':r.unknownPositions.length?'withheld':'no-retained-same-phase-under-hypothesis'):'no-same-phase-at-target'}));
  const ids=new Set([...candidate.rootDependence.flatMap(x=>[x.stem,...x.exactAtTarget,...x.samePhaseAtTarget,...x.exactOutsideTarget,...x.samePhaseOutsideTarget]),...visibility.flatMap(v=>[v.hiddenId,...v.visibleExact,...v.visibleSamePhase])]);const rootWitnesses=Object.fromEntries([...ids].flatMap(id=>roots.witnesses[id]?[[id,{...roots.witnesses[id]}]]:[]));
  return {...candidate,visibility,rootAlternatives,rootWitnesses,structural,structuralStatus:structural?'counterfactual-only':candidate.contacts.length?'withheld-incomplete-chart':'no-checked-contact'};
 });
 return {...observed,candidates:result,scope:'checked visibility and a separate counterfactual structural contrast',actualOpening:'not-established',actualRootDamage:'not-established'};
}
