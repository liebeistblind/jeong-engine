/** Pair elapsed time by the same feasible natal case, never row order.
 * Only accept complete observations; null time is not a zero-length match. */
export function pairedRuleDuration(first,second){
 if(!(first instanceof Map)||!(second instanceof Map)||!first.size||first.size!==second.size)return null;
 const differences=[];
 for(const [key,a] of first){
  const b=second.get(key);
  if(typeof key!=='string'||!key||![a,b].every(ms=>Number.isSafeInteger(ms)&&ms>=0))return null;
  differences.push(a-b);
 }
 const minMs=Math.min(...differences),maxMs=Math.max(...differences);
 const status=minMs>0?'first-always-longer':maxMs<0?'second-always-longer':
  minMs===0&&maxMs===0?'always-equal':minMs===0?'first-longer-or-equal':
  maxMs===0?'second-longer-or-equal':'depends-on-possible-branch';
 return {status,minMs,maxMs};
}
