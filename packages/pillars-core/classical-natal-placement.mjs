import {hiddenStemsFor,tenGodFor} from './index.mjs';
const positions=['year','month','day','hour'];
const edition=Object.freeze({id:'ziping-position-stem-contrast@1',catalog:'NLC416-11jh010455-35296',
 printedPage:38,pdfPage:47,chapter:'On the order of generation and restraint'});
const calibrated=[
 {stems:['Jeong','Gi','Gap','Mu'],hour:'Jin',status:'source-example-wealth-route',support:['jeong-generates-mu','mu-generates-sin'],check:['jeong-restrains-sin']},
 {stems:['Mu','Sin','Gap','Jeong'],day:'Jin',hour:'Myo',status:'source-example-later-pressure',support:['mu-generates-sin'],check:['jeong-restrains-sin']},
 {stems:['Sin','Jeong','Gap','Mu'],day:'O',hour:'Jin',status:'commentary-counterexample-adjacent-pressure',
  support:['jeong-generates-mu','mu-generates-sin'],check:['jeong-restrains-exposed-sin']},
 {stems:['Im','Gi','Gap','Jeong'],day:'Jin',hour:'Myo',status:'commentary-counterexample-other-stems',
  support:['im-combines-with-jeong','gi-generates-sin'],check:['jeong-restrains-sin']},
];
/** An edition-pinned comparison, not a general chart or timing classifier.
 * A commentarial route is a textual claim, not an established outcome.
 */
export function compareClassicalOfficerPlacement(reading){
 const sign=(position,axis)=>reading.pillars?.[position]?.[axis]??
  reading.candidateAgreement?.signs?.[position]?.[axis]?.value??null;
 const day=sign('day','stem'),month=sign('month','branch');
 if(day!=='Gap'||month!=='Yu'||!hiddenStemsFor(month).some(x=>x.stem==='Sin'))return null;
 const stems=positions.map(p=>sign(p,'stem')),branches={day:sign('day','branch'),hour:sign('hour','branch')};
 const exposures=stems.flatMap((stem,i)=>stem&&positions[i]!=='day'?
  [{position:positions[i],stem,role:tenGodFor(day,stem).id}]:[]);
 const unconfirmed=positions.filter((_,i)=>!stems[i]);
 const matches=calibrated.filter(x=>x.stems.every((stem,i)=>stems[i]===null||stems[i]===stem)&&
  Object.entries(branches).every(([p,v])=>!x[p]||!v||x[p]===v));
 const hit=matches.find(x=>!unconfirmed.length&&(!x.day||x.day===branches.day)&&x.hour===branches.hour);
 const namedBoth=['Jeong','Mu'].every(stem=>stems.includes(stem));
 if(!hit&&!matches.length&&!namedBoth)return null;
 return {edition,anchor:{day,month,monthOfficer:'Sin',role:tenGodFor(day,'Sin').id},
  emphasis:stems.indexOf('Jeong')>=0&&stems.indexOf('Mu')>=0?
   stems.indexOf('Jeong')<stems.indexOf('Mu')?'hurt-before-wealth':'wealth-before-hurt':null,
  exposures,status:hit?.status??(matches.length?'position-unconfirmed':'positions-observed-example-not-established'),
  route:hit?{support:hit.support,check:hit.check}:null,unconfirmed};
}
