export const CLASH_LENS_LABELS=Object.freeze({
 general:'General reflection',
 work:'Shared work',
 close:'Close relationships',
});

const prompts=Object.freeze({
 work:Object.freeze({
  'repeat-and-connection-share-an-endpoint':'In the same project meeting where a dispute repeats, which shared practice still helps you reach a decision?',
  'repeat-and-connection-sit-on-separate-endpoints':'Does coordination work in one team but disagreement recur in another? What is different about who makes the decision?',
  'same-branch-pair-repeats-without-a-detected-connection':'Across repeated handoffs, what could you change in the roles or instructions before attributing the difficulty to a person?',
  'clash-and-connection-coexist':'On a shared project, which responsibilities already work and which ones actually need renegotiating?',
  'no-repeat-or-connection-detected-in-this-profile':'What about this task or deadline might be specific to this one disagreement?',
 }),
 close:Object.freeze({
  'repeat-and-connection-share-an-endpoint':'What small act of care still works in the same situation where a disagreement repeats?',
  'repeat-and-connection-sit-on-separate-endpoints':'Can trust in one part of the relationship coexist with an unmet need in another? Which concern should you discuss on its own?',
  'same-branch-pair-repeats-without-a-detected-connection':'When a disagreement returns, can you name the request each person heard before assuming their intention?',
  'clash-and-connection-coexist':'Which shared habit keeps contact possible across this disagreement, and what boundary or agreement is needed next?',
  'no-repeat-or-connection-detected-in-this-profile':'If this is a single disagreement, what would help you avoid reading it as a judgment about the whole relationship?',
 }),
});
export function readClashLens(search){
 const lens=new URLSearchParams(search).get('lens');
 return Object.hasOwn(CLASH_LENS_LABELS,lens)?lens:'general';
}
export function reflectionForClash(result,lens='general'){
 if(!Object.hasOwn(CLASH_LENS_LABELS,lens))throw new RangeError('Unknown reflection lens.');
 if(!result?.question)return null;
 return {lens,text:lens==='general'?result.question:prompts[lens][result.reason]??result.question};
}
