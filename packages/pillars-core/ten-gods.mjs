export const TEN_GODS_PROFILE = 'ziping-phase-polarity@1';
const PHASES = ['Wood','Fire','Earth','Metal','Water'];
const TABLE = Object.freeze([
 [{"id":"peer","label":"Peer","characters":"比肩"},{"id":"rival","label":"Rival","characters":"劫財"}],
 [{"id":"eating-god","label":"Eating God","characters":"食神"},{"id":"hurting-officer","label":"Hurting Officer","characters":"傷官"}],
 [{"id":"indirect-wealth","label":"Indirect Wealth","characters":"偏財"},{"id":"direct-wealth","label":"Direct Wealth","characters":"正財"}],
 [{"id":"seven-killings","label":"Seven Killings","characters":"七殺"},{"id":"direct-officer","label":"Direct Officer","characters":"正官"}],
 [{"id":"indirect-resource","label":"Indirect Resource","characters":"偏印"},{"id":"direct-resource","label":"Direct Resource","characters":"正印"}]
]);
const RELATIONS = ['same-phase','day-generates-target','day-restrains-target','target-restrains-day','target-generates-day'];

export function classifyTenGod(day,target){
 const d=PHASES.indexOf(day.element),t=PHASES.indexOf(target.element);
 if(d<0||t<0||!['Yin','Yang'].includes(day.polarity)||!['Yin','Yang'].includes(target.polarity)) throw TypeError('A valid phase and polarity are required for both stems.');
 const index=(t-d+5)%5;
 const same=day.polarity===target.polarity;
 const relation=RELATIONS[index];
 return { ...TABLE[index][same?0:1], relation, samePolarity:same, day, target };
}


// Keep visible and principal counts separate. A principal entry is already
// in the hidden evidence and must never be counted a second time in it.
const familyByRelation=new Map(RELATIONS.map((relation,i)=>[relation,['Peer','Output','Wealth','Authority','Resource'][i]]));
export function countTenGodFamilies(byPillar){
 const column=()=>({Peer:0,Output:0,Wealth:0,Authority:0,Resource:0});
 const visible=column(),principal=column(),unknownPositions=[];
 for(const [position,pillar] of Object.entries(byPillar)){
  if(!pillar){unknownPositions.push(position);continue;}
  if(position!=='day'&&pillar.visible)visible[familyByRelation.get(pillar.visible.relation)]++;
  if(pillar.principal?.role)principal[familyByRelation.get(pillar.principal.role.relation)]++;
 }
 return {visible,principal,unknownPositions};
}
