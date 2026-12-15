/** Familiar examples make a sound selectable without requiring phonetic notation.
 * Only reviewNamingParts decides whether any sound has a phase.
 */
export const namingSoundChoices=[
 {label:'Mapped by this experiment',options:[
 ['b','B as in bat'],['d','D as in dog'],['g','G as in go'],['h','H as in hat'],
 ['k','K as in kite'],['l','L as in leaf'],['m','M as in map'],['n','N as in net'],
 ['p','P as in pen'],['s','S as in sun'],['t','T as in top'],['z','Z as in zoo'],
 ]},
 {label:'Available to record, not yet mapped',options:[
 ['f','F as in fan'],['v','V as in van'],['ɹ','R as in red'],['w','W as in wet'],
 ['j','Y as in yes'],['ʃ','SH as in ship'],['tʃ','CH as in chin'],['dʒ','J as in jam'],
 ['θ','TH as in thin'],['ð','TH as in then'],['other','Another sound'],
 ]},
 {label:'Vowel or unsure',options:[
 ['\u2205','Starts with a vowel, like apple'],['?','I am not sure'],
 ]},
];
