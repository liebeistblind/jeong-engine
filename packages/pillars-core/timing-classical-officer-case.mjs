import {hiddenStemsFor,tenGodFor} from './index.mjs';

const positions=['year','month','day','hour'];
const source=Object.freeze({
 id:'ziping-jeong-jin-mu-gap@1',
 catalog:'NLC416-11jh010455-35296',printedPage:50,pdfPage:59,
 chapter:'On cycles completing or changing a pattern',
 reading:'arriving-stem-mu',
});

/** One edition-specific pattern example for the actual observation decade.
 * Gap is the named counterweight, not a universal substitute for all Resource.
 * Presence is a symbolic check, not an assessment of the person's outcomes. */
export function observedClassicalOfficerCase(reading,observationPeriod){
 if(observationPeriod?.status!=='active'||observationPeriod.pillar?.stem!=='Mu')return null;
 const selected=(p,axis)=>reading.pillars?.[p]?.[axis]??reading.candidateAgreement?.signs?.[p]?.[axis]?.value??null;
 const dayStem=selected('day','stem'),monthBranch=selected('month','branch');
 if(dayStem!=='Jeong'||monthBranch!=='Jin'||!hiddenStemsFor(monthBranch).some(row=>row.stem==='Mu'))return null;
 const stems=Object.fromEntries(positions.map(p=>[p,selected(p,'stem')]));
 // This chapter's described Officer must actually be exposed.
 const officerPositions=positions.filter(p=>stems[p]==='Im');
 if(!officerPositions.length)return null;
 const counterweightPositions=positions.filter(p=>stems[p]==='Gap');
 const uncheckedPositions=positions.filter(p=>stems[p]===null);
 return {source,anchor:{dayStem,monthBranch,rootStem:'Mu'},
  arriving:{period:'daeun',order:observationPeriod.order,pillar:observationPeriod.pillar.pillar,
   stem:'Mu',role:tenGodFor(dayStem,'Mu').id},
  officer:{stem:'Im',role:tenGodFor(dayStem,'Im').id,positions:officerPositions},
  counterweight:{stem:'Gap',role:tenGodFor(dayStem,'Gap').id,positions:counterweightPositions,
   uncheckedPositions,state:counterweightPositions.length?'exposed-gap-observed':
    uncheckedPositions.length?'unresolved':'no-exposed-gap-observed'}};
}
