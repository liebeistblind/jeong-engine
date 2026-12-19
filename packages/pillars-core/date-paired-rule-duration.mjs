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

/** Compare exact matched shares within the same feasible birth case, never
 * across unrelated branches or under incomplete date-window observations. */
export function pairedRuleWindowShares(rows,firstWindowMs,secondWindowMs){
 const whole=[firstWindowMs,secondWindowMs];
 if(!whole.every(ms=>Number.isSafeInteger(ms)&&ms>0)||!Array.isArray(rows)||!rows.length)return null;
 const cases=[],seen=new Set(),totals={first:0,equal:0,second:0};
 const branchCounts={first:0,equalMatched:0,second:0,neither:0};
 for(const row of rows){
  if(!row||typeof row.natalBranch!=='string'||!row.natalBranch||seen.has(row.natalBranch))return null;
  const matched=[row.firstMs,row.secondMs];
  if(!matched.every((ms,i)=>Number.isSafeInteger(ms)&&ms>=0&&ms<=whole[i]))return null;
  seen.add(row.natalBranch);
  const cross=BigInt(row.firstMs)*BigInt(secondWindowMs)-BigInt(row.secondMs)*BigInt(firstWindowMs);
  const order=cross>0n?'first':cross<0n?'second':'equal';
  totals[order]++;
  // A zero on both fully checked windows is not a matched tie.
  const kind=order==='equal'?(row.firstMs||row.secondMs?'equalMatched':'neither'):order;
  branchCounts[kind]++;
  cases.push({natalBranch:row.natalBranch,firstMs:row.firstMs,secondMs:row.secondMs,order});
 }
 const status=totals.first&&totals.second?'depends-on-possible-branch':
  totals.first?(totals.equal?'first-larger-or-equal':'first-always-larger'):
  totals.second?(totals.equal?'second-larger-or-equal':'second-always-larger'):'always-equal';
 return {status,firstWindowMs,secondWindowMs,totals,branchCounts,cases};
}
