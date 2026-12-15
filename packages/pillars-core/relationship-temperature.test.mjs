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

test('Mixed temperature distinguishes one branch pair, different axes, and separate positions',()=>{
 const a={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const run=birthDate=>analyzeRelationship(a,{...a,birthDate}).temperature;
 const same=run('1994-05-10');
 assert.equal(same.tone,'mixed');
 assert.equal(same.mixedLocations.status,'co-located');
 assert.deepEqual(same.mixedLocations.atSameAxis.map(x=>[x.aPosition,x.bPosition,x.axis]),[['hour','day','branch']]);
 assert.deepEqual(same.mixedLocations.atSameAxis[0].warmth.map(x=>x.id),['six-harmony']);
 assert.deepEqual(same.mixedLocations.atSameAxis[0].adjustment.map(x=>x.id),['six-break','punishment-pair']);
 assert.deepEqual(same.mixedLocations.acrossAxes,[]);
 const cross=run('1994-01-01');
 assert.equal(cross.tone,'mixed');
 assert.deepEqual(cross.mixedLocations.atSameAxis,[]);
 assert.deepEqual(cross.mixedLocations.acrossAxes.map(x=>[x.aPosition,x.bPosition]),[['day','day'],['hour','year']]);
 const apart=run('1994-02-10');
 assert.equal(apart.tone,'mixed');
 assert.deepEqual(apart.mixedLocations,{status:'different-position-pairs',atSameAxis:[],acrossAxes:[]});
 const both=run('1994-01-10');
 assert.equal(both.mixedLocations.atSameAxis.length,1);
 assert.equal(both.mixedLocations.acrossAxes.length,1);
 const missing=analyzeRelationship(a,{...a,birthDate:'1994-05-10',birthTime:''}).temperature;
 assert.equal(missing.complete,false);
 const reversed=analyzeRelationship({...a,birthDate:'1994-05-10'},a).temperature;
 const pair=reverse=>reverse.mixedLocations.atSameAxis.map(x=>[x.bPosition,x.aPosition,x.signB,x.signA]);
 assert.deepEqual(pair(reversed),same.mixedLocations.atSameAxis.map(x=>[x.aPosition,x.bPosition,x.signA,x.signB]));
});

test('Different-pair evidence reports a common pillar on the correct chart without changing temperature',()=>{
 const a={birthDate:'1994-03-18',birthTime:'00:10',zone:'Asia/Seoul'};
 const b={...a,birthDate:'1998-02-06'};
 const direct=analyzeRelationship(a,b).temperature;
 const reverse=analyzeRelationship(b,a,'collaboration').temperature;
 assert.equal(direct.tone,'mixed');assert.equal(reverse.tone,'mixed');
 assert.equal(direct.mixedLocations.status,'different-position-pairs');
 assert.deepEqual(direct.crossPairAnchors,[{chart:'a',position:'day',warmth:['year'],adjustment:['hour']}]);
 assert.deepEqual(reverse.crossPairAnchors,[{chart:'b',position:'day',warmth:['year'],adjustment:['hour']}]);
 const onlyB=analyzeRelationship(a,{...b,birthDate:'1998-02-02',birthTime:'08:10'}).temperature;
 assert.deepEqual(onlyB.crossPairAnchors.map(({chart,position})=>[chart,position]),
  [['b','year'],['b','month'],['b','day'],['b','hour']]);
 const both=analyzeRelationship(a,{...b,birthDate:'1998-02-01'}).temperature;
 assert.deepEqual([...new Set(both.crossPairAnchors.map(x=>x.chart))],['a','b']);
});

test('Partial checked evidence preserves a confirmed shared pillar and distinguishes no trace from a disjoint trace',()=>{
 const a={birthDate:'1994-03-18',birthTime:'00:10',zone:'Asia/Seoul'};
 const b={...a,birthDate:'1998-02-06'};
 const missingA=analyzeRelationship({...a,birthTime:''},b).temperature;
 assert.equal(missingA.complete,false);
 assert.deepEqual(missingA.crossPairAnchors,[{chart:'a',position:'day',warmth:['year'],adjustment:['hour']}]);
 const missingB=analyzeRelationship(a,{...b,birthTime:''}).temperature;
 assert.equal(missingB.tone,'unresolved');assert.equal(missingB.crossPairAnchors,null);
 const apart=analyzeRelationship(a,{...b,birthDate:'1998-02-12',birthTime:'04:10'}).temperature;
 assert.equal(apart.mixedLocations.status,'different-position-pairs');
 assert.deepEqual(apart.crossPairAnchors,[]);
 const same=analyzeRelationship({...a,birthTime:'10:10'},{...b,birthDate:'1994-05-10',birthTime:'10:10'}).temperature;
 assert.equal(same.mixedLocations.status,'co-located');assert.equal(same.crossPairAnchors,null);
});

test('Cue coverage counts each axis once per lane and leaves unresolved contribution as a bound',()=>{
 const branch={left:'In',right:'Hae',structural:[match('six-harmony','Six harmony'),match('six-break','Six break'),match('six-break','Six break')]};
 const r=relationshipTemperature([pair('year','month',branch),pair('hour','day',{status:'withheld'})]);
 assert.deepEqual(r.cueCoverage,{
  profile:'jeong-pair-axis-cue-coverage@1',known:3,total:4,withheld:1,
  warmth:{confirmed:1,min:1,max:2},adjustment:{confirmed:1,min:1,max:2},bothConfirmed:1,
 });
 assert.equal(r.tone,'mixed');
 assert.deepEqual(relationshipTemperature([pair('day','day',{left:'Myo',right:'Sin',structural:[]})]).cueCoverage.warmth,{confirmed:0,min:0,max:0});
});

test('Cue coverage is invariant under swapping charts and the bounds include sampled timed completions',()=>{
 const a={birthDate:'2000-01-07',birthTime:'12:00',zone:'UTC',dayRule:'midnight'};
 const b={...a,birthDate:'2000-01-17',birthTime:''};
 const partial=analyzeRelationship(a,b).temperature.cueCoverage;
 assert.deepEqual(partial,analyzeRelationship(b,a,'care').temperature.cueCoverage);
 assert.deepEqual([partial.known,partial.withheld,partial.total],[24,8,32]);
 for(const time of ['00:00','05:15','12:00','17:45','23:59']){
  const known=analyzeRelationship(a,{...b,birthTime:time}).temperature.cueCoverage;
  assert.equal(known.withheld,0);
  for(const key of ['warmth','adjustment'])assert.ok(partial[key].min<=known[key].confirmed&&known[key].confirmed<=partial[key].max);
 }
});
