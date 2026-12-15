/** Summarize the explicit birth-rule direction without choosing an unknown birth clock. */
export function requireDaeunBirthRuleSex(value){
 if(!['male','female'].includes(value))throw RangeError('The birth-rule direction needs an explicit traditional Daeun sex choice.');
 return value;
}

export function daeunBirthRuleBasis(reading,sexRule){
 const direction=reading.daeun?.direction??null;
 return {
  mode:'birth-rule',status:direction?'resolved':'unresolved',sexRule,direction,
  yearStem:reading.pillars?.year?.stem??reading.candidateAgreement?.signs.year.stem.value??null,
  yearStemPolarity:reading.pillars?.year?.stemPolarity??reading.candidateAgreement?.pillars.year?.stemPolarity??null,
  cutover:reading.daeun?.cutover??null,
  alternatives:reading.daeun?.conditionalSequences?.map(({condition,direction,yearStem,yearStemPolarity})=>
   ({condition,direction,yearStem,yearStemPolarity}))??[],
 };
}
