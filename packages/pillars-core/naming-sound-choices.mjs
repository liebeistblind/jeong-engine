/** Familiar examples make a sound selectable without requiring phonetic notation.
 * Only reviewNamingParts decides whether any sound has a phase.
 */
export const namingSoundChoices=[
 {label:'Mapped by this experiment',options:[
 ['b','B as in bat'],['d','D as in dog'],['f','F as in fan'],['g','G as in go'],['h','H as in hat'],
 ['k','K as in kite'],['l','L as in leaf'],['m','M as in map'],['n','N as in net'],
 ['p','P as in pen'],['s','S as in sun'],['ʃ','SH as in ship'],['t','T as in top'],['v','V as in van'],['z','Z as in zoo'],['ʒ','ZH as in genre'],
 ]},
 {label:'Available to record, not yet mapped',options:[
 ['ɹ','R as in red'],['w','W as in wet'],
 ['j','Y as in yes'],['tʃ','CH as in chin'],['dʒ','J as in jam'],
 ['θ','TH as in thin'],['ð','TH as in then'],['other','Another sound'],
 ]},
 {label:'Vowel or unsure',options:[
 ['\u2205','Starts with a vowel, like apple'],['?','I am not sure'],
 ]},
];

const soundGroupCopy={
 ko:['이 실험에서 오행과 연결하는 소리','선택할 수 있지만 오행과 아직 연결하지 않는 소리','모음으로 시작하거나 발음을 모를 때'],
 ja:['この試験で五行に対応づける音','記録できるが五行には未対応の音','母音で始まる場合・不明な場合'],
};
const soundChoiceCopy={
 ko:{blank:'첫소리를 선택하세요',vowel:'apple처럼 모음으로 시작',other:'목록에 없는 소리',unknown:'발음을 잘 모르겠어요'},
 ja:{blank:'最初の音を選択',vowel:'apple のように母音で始まる',other:'一覧にない音',unknown:'発音が分からない'},
};
export function namingSoundGroupLabel(index,lang){
 return soundGroupCopy[lang]?.[index]??namingSoundChoices[index]?.label;
}
export function namingSoundOptionLabel(value,lang){
 const copy=soundChoiceCopy[lang];
 const label=namingSoundChoices.flatMap(group=>group.options).find(row=>row[0]===value)?.[1];
 if(!copy)return label??(value===''?'Choose a first sound':undefined);
 const special={'':'blank','∅':'vowel',other:'other','?':'unknown'};
 if(Object.hasOwn(special,value))return copy[special[value]];
 const example=label?.match(/ as in ([a-z]+)$/u)?.[1];
 return example?(lang==='ko'?example+'의 첫소리 /'+value+'/':example+' の最初の音 /'+value+'/'):undefined;
}
