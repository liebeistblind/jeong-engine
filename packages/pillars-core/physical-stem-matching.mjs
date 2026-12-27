const bit=i=>1<<i;
/** Physical capacity model. Each accepted contact consumes exactly two slots.
 * All equally maximal allocations are retained, never a selected winner. */
export function maximumDisjointPhysicalAssignments(nodes,edges,roster){
 if(!Array.isArray(roster)||roster.length>8||new Set(roster).size!==roster.length||roster.some(p=>typeof p!=='string'||!p)||!Array.isArray(edges)||!Array.isArray(nodes)||nodes.length>8||new Set(nodes).size!==nodes.length||nodes.some(p=>!roster.includes(p)))throw RangeError('Invalid physical positions');
 const idx=new Map(nodes.map((p,i)=>[p,i])),incident=nodes.map(()=>[]),ids=new Set(),pairs=new Set();
 for(const e of edges){
  if(!Array.isArray(e?.positions)||e.positions.length!==2)throw RangeError('Invalid physical contact');
  const [p,q]=e.positions,i=idx.get(p),j=idx.get(q),pair=[i,j].sort((a,b)=>a-b).join('/');
  if(!Array.isArray(e?.positions)||e.positions.length!==2||i===undefined||j===undefined||i===j||typeof e.id!=='string'||ids.has(e.id)||pairs.has(pair))throw RangeError('Invalid physical contact');
  ids.add(e.id);pairs.add(pair);incident[i].push([j,e.id]);incident[j].push([i,e.id]);
 }
 const memo=new Map([[0,{size:0,assignments:[[]]}]]);
 function solve(mask){
  if(memo.has(mask))return memo.get(mask);
  const i=31-Math.clz32(mask&-mask),reduced=mask&~bit(i),skip=solve(reduced);
  let size=skip.size,assignments=skip.assignments.slice();
  for(const [j,id] of incident[i]){
   if(!(reduced&bit(j)))continue;
   const next=solve(reduced&~bit(j)),value=next.size+1;
   if(value<size)continue;
   if(value>size){size=value;assignments=[];}
   assignments.push(...next.assignments.map(row=>[id,...row].sort()));
  }
  assignments.sort((a,b)=>a.join('|').localeCompare(b.join('|')));
  const result={size,assignments};memo.set(mask,result);return result;
 }
 return solve((1<<nodes.length)-1);
}
