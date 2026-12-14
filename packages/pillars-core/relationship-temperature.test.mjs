import test from 'node:test';
import assert from 'node:assert/strict';
import {relationshipTemperature} from './relationship-temperature.mjs';
import {analyzeRelationship} from './relationship-analysis.mjs';
const pair=(aPosition,bPosition,branch)=>{
 const {status='matched',left,right,structural=[]}=branch;
 return {aPosition,bPosition,stem:{status:'no-supported-match',structural:[]},
  branch:{status,left,right,structural,symbolic:[{id:'wonjin',label:'Wonjin'}]}};
};
const match=(id,label)=>({id,label});

test('Harmony and break from the same signs stay visible without cancelling or gaining weight when repeated',()=>{
 const branch={left:'In',right:'Hae',structural:[match('six-harmony','Six harmony'),match('six-break','Six break')]};
 const r=relationshipTemperature([pair('year','month',branch),pair('day','hour',branch)]);
 assert.equal(r.tone,'mixed');
 assert.equal(r.cues.warmth.length,1);
 assert.equal(r.cues.adjustment.length,1);
 assert.deepEqual(r.cues.warmth[0].positions,[{a:'year',b:'month'},{a:'day',b:'hour'}]);
});
test('Partial or symbolic-only evidence does not get turned into a warm or cold judgment',()=>{
 const branch={left:'Sin',right:'Myo',structural:[]};
 const quiet=relationshipTemperature([pair('month','year',branch)]);
 assert.equal(quiet.tone,'quiet');
 assert.deepEqual(quiet.cues,{warmth:[],adjustment:[]});
 const partial=relationshipTemperature([pair('month','year',branch),pair('hour','day',{status:'withheld'})]);
 assert.equal(partial.tone,'unresolved');
 assert.equal(partial.known,3);
});
test('Two real synthetic charts give the same temperature in reverse order, independent of the conversation lens',()=>{
 const a={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const b={...a,birthDate:'1994-03-25'};
 const r=analyzeRelationship(a,b),s=analyzeRelationship(b,a,'care');
 assert.equal(r.temperature.tone,s.temperature.tone);
 const keys=t=>Object.values(t.cues).flat().map(x=>x.id+':'+x.signs.join('/')).sort();
 assert.deepEqual(keys(r.temperature),keys(s.temperature));
 assert.equal(r.temperature.known,32);
 assert.equal(analyzeRelationship(a,{...b,birthTime:''}).temperature.complete,false);
});
