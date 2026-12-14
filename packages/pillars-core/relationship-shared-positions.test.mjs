import {test} from 'node:test';
import assert from 'node:assert/strict';
import {crossPairSharedPositions} from './relationship-shared-positions.mjs';

const lane=(...positions)=>positions.map(([a,b])=>({positions:[{a,b}]}));

test('Different position pairs can share a chart position without sharing both',()=>{
 const warmth=lane(['day','year'],['hour','day'],['day','year']);
 const adjustment=lane(['month','hour'],['day','hour']);
 assert.deepEqual(crossPairSharedPositions({warmth,adjustment}),[
  {chart:'a',position:'day',warmth:['year'],adjustment:['hour']}
 ]);
 const reverse=xs=>xs.map(x=>({positions:x.positions.map(({a,b})=>({a:b,b:a}))}));
 assert.deepEqual(crossPairSharedPositions({warmth:reverse(warmth),adjustment:reverse(adjustment)}),[
  {chart:'b',position:'day',warmth:['year'],adjustment:['hour']}
 ]);
});

test('A match confined to one pair is not evidence of a shared position across distinct pairs',()=>{
 assert.deepEqual(crossPairSharedPositions({warmth:lane(['year','month']),adjustment:lane(['year','month'])}),[]);
 assert.deepEqual(crossPairSharedPositions({warmth:lane(['day','year']),adjustment:lane(['year','day'])}),[]);
 assert.deepEqual(crossPairSharedPositions({warmth:lane(['day','year']),adjustment:[]}),[]);
 assert.deepEqual(crossPairSharedPositions({warmth:lane(['year','month']),adjustment:lane(['year','month'],['year','day'])}),[
  {chart:'a',position:'year',warmth:['month'],adjustment:['day']}
 ]);
});

test('Shared pillar trace matches direct edge-pair enumeration across every two-by-two pattern',()=>{
 const edges=[{a:'year',b:'year'},{a:'year',b:'day'},{a:'month',b:'year'},{a:'month',b:'day'}];
 const canonical=['year','month','day','hour'];
 for(let state=0;state<256;state++){
  const warm=[],adjust=[];
  for(const [i,edge] of edges.entries()){
   const value=(state>>(2*i))&3;
   if(value&1)warm.push(edge);
   if(value&2)adjust.push(edge);
  }
  const oracle=new Map();
  for(const one of warm)for(const two of adjust){
   for(const [chart,other] of [['a','b'],['b','a']]){
    if(one[chart]!==two[chart]||one[other]===two[other])continue;
    const position=one[chart],key=chart+'/'+position;
    const current=oracle.get(key)??{chart,position,warmth:new Set(),adjustment:new Set()};
    current.warmth.add(one[other]);current.adjustment.add(two[other]);oracle.set(key,current);
   }
  }
  const order=canonical.flatMap(p=>['a/'+p,'b/'+p]);
  const expected=[...oracle.entries()].sort(([a],[b])=>a[0].localeCompare(b[0])||order.indexOf(a)-order.indexOf(b))
   .map(([,x])=>({...x,warmth:canonical.filter(p=>x.warmth.has(p)),adjustment:canonical.filter(p=>x.adjustment.has(p))}));
  const cues={warmth:[{positions:warm}],adjustment:[{positions:adjust}]};
  assert.deepEqual(crossPairSharedPositions(cues),expected,'edge pattern '+state);
 }
});
