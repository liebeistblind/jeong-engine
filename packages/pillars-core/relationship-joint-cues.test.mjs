import assert from 'node:assert/strict';
import {test} from 'node:test';
import {relationshipCueFlags} from './relationship-temperature.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';
import {chart,utcOptions,natalClockCoverageFor} from './index.mjs';
import {relationshipCuePossibilities,relationshipCueExampleLocations,analyzeRelationship} from './relationship-analysis.mjs';

const a={birthDate:'1998-03-18',zone:'Asia/Seoul'};
const b={birthDate:'1994-03-18',zone:'Asia/Seoul',birthTime:'10:10'};
const coverage=(x,y)=>analyzeRelationship(x,y).temperature.cueCoverage;
const tuple=({warmth,adjustment,bothConfirmed})=>({warmth:warmth.confirmed,adjustment:adjustment.confirmed,both:bothConfirmed});
const text=value=>JSON.stringify(value);

test('Joint cue counts preserve one complete chart across all positions',()=>{
 const reading=relationshipCuePossibilities(a,b);
 assert.equal(reading.status,'multiple-counts');
 const expected=new Set(Array.from({length:12},(_,i)=>String(2*i).padStart(2,'0')+':00')
  .map(birthTime=>text(tuple(coverage({...a,birthTime},b)))));
 assert.deepEqual(new Set(reading.outcomes.map(text)),expected);
 assert.deepEqual(relationshipCuePossibilities(b,a),reading);
 const warm=Math.max(...reading.outcomes.map(x=>x.warmth));
 const adjust=Math.max(...reading.outcomes.map(x=>x.adjustment));
 assert.ok(!reading.outcomes.some(x=>x.warmth===warm&&x.adjustment===adjust));
 for(const possible of reading.outcomes){
  assert.ok(possible.both<=Math.min(possible.warmth,possible.adjustment));
  assert.deepEqual(Object.keys(possible),['warmth','adjustment','both']);
 }
});

test('Confirmed charts and inconsistent clock conventions are not expanded',()=>{
 assert.equal(relationshipCuePossibilities({...a,birthTime:'10:10'},b).status,'already-checked');
 const incompatible=relationshipCuePossibilities({...a,birthLongitude:0},b);
 assert.equal(incompatible.status,'clock-coverage-unavailable');
 assert.deepEqual(incompatible.outcomes,[]);
 assert.deepEqual(incompatible.blockers,[{chart:'A',reason:'confirmed-signs-would-change',clockBasis:'mean-solar',
  changed:[{position:'day',axis:'stem'},{position:'day',axis:'branch'}],
 }]);
});

test('Two unresolved clocks retain valid whole charts across a spring gap and a fall repeat',()=>{
 const region='America/New_York';
 const first={birthDate:'2024-03-10',zone:region};
 const second={birthDate:'2024-11-03',zone:region};
 function independentInputRepresentatives(record){
  const distinct=new Map();let occurrences=0;
  for(let minute=0;minute<1440;minute++){
   const birthTime=[Math.floor(minute/60),minute%60].map(n=>String(n).padStart(2,'0')).join(':');
   const options=utcOptions(record.birthDate,birthTime,record.zone);
   for(const fold of options.length===2?['earlier','later']:options.length?['']:[]){
    const input={...record,birthTime,fold};
    const {pillars}=chart(input);
    const key=['year','month','day','hour'].map(position=>pillars[position].pillar).join('/');
    if(!distinct.has(key))distinct.set(key,input);
    occurrences++;
   }
  }
  return {occurrences,rows:[...distinct.values()]};
 }
 const left=independentInputRepresentatives(first),right=independentInputRepresentatives(second);
 assert.deepEqual([left.occurrences,right.occurrences],[1380,1500]);
 const expected=new Set(left.rows.flatMap(x=>right.rows.map(y=>text(tuple(coverage(x,y))))));
 assert.equal(expected.size,37);
 assert.ok(expected.has(text({warmth:8,adjustment:8,both:0})));
 assert.ok(expected.has(text({warmth:5,adjustment:11,both:0})));
 assert.ok(!expected.has(text({warmth:8,adjustment:11,both:0})));
 assert.deepEqual(new Set(relationshipCuePossibilities(first,second).outcomes.map(text)),expected);
});

test('Two Late Rat clocks use the same count roster and retain each simultaneous cue once',()=>{
 const first={birthDate:'1994-03-18',zone:'Asia/Seoul',dayRule:'late-rat'};
 const second={...first,birthDate:'1994-05-10'};
 const result=relationshipCuePossibilities(first,second);
 const hours=[...Array.from({length:12},(_,i)=>String(i*2).padStart(2,'0')+':00'),'23:20'];
 const expected=new Set(hours.flatMap(x=>hours.map(y=>text(tuple(coverage({...first,birthTime:x},{...second,birthTime:y}))))));
 assert.equal(result.outcomes.length,57);
 assert.ok(result.outcomes.some(row=>row.both>0));
 assert.deepEqual(new Set(result.outcomes.map(text)),expected);
 assert.deepEqual(relationshipCuePossibilities(second,first),result);
});

test('An optional sign-only example reproduces each joint count without changing the default API',()=>{
 const base={zone:'Asia/Seoul',dayRule:'late-rat'};
 const first={...base,birthDate:'1994-03-18'},second={...base,birthDate:'1994-05-10'};
 const enabled=relationshipCuePossibilities(first,second,{includeExamples:true});
 const disabled=relationshipCuePossibilities(first,second);
 const reversed=relationshipCuePossibilities(second,first,{includeExamples:true});
 const {examples,...ordinary}=enabled;
 assert.deepEqual(ordinary,disabled);
 assert.equal(examples.length,57);
 const positions=['year','month','day','hour'],axes=['stem','branch'];
 const declared=record=>natalClockCoverageFor(record).charts.map(chart=>positions.map(position=>({position,stem:chart[position].stem,branch:chart[position].branch})));
 const possibleA=declared(first),possibleB=declared(second);
 const tally=({a,b})=>{
  const sum={warmth:0,adjustment:0,both:0};
  for(const l of a)for(const r of b)for(const axis of axes){
   const flag=relationshipCueFlags(natalInteractionRulesFor(axis,l[axis],r[axis]).filter(rule=>rule.category==='structural-relation'&&rule.id!=='hidden-combination'));
   if(flag&1)sum.warmth++;
   if(flag&2)sum.adjustment++;
   if(flag===3)sum.both++;
  }
  return sum;
 };
 for(const [i,example] of examples.entries()){
  assert.deepEqual(tally(example),disabled.outcomes[i]);
  assert.ok(possibleA.some(candidate=>text(candidate)===text(example.a)));
  assert.ok(possibleB.some(candidate=>text(candidate)===text(example.b)));
  assert.deepEqual([example.a,example.b],[reversed.examples[i].b,reversed.examples[i].a]);
  for(const r of [...example.a,...example.b])assert.deepEqual(Object.keys(r),['position','stem','branch']);
 }
 assert.equal(relationshipCuePossibilities({...a,birthLongitude:0},b,{includeExamples:true}).examples,undefined);
});

test('Witness rule locations reconstruct each supported row without double-counting within a track',()=>{
 const first={birthDate:'1994-03-18',zone:'Asia/Seoul',dayRule:'late-rat'};
 const second={...first,birthDate:'1994-05-10'};
 const {outcomes,examples}=relationshipCuePossibilities(first,second,{includeExamples:true});
 let foundCompound=false;
 for(const [i,example] of examples.entries()){
  const rows=relationshipCueExampleLocations(example);
  assert.equal(new Set(rows.map(r=>r.aPosition+'/'+r.bPosition+'/'+r.axis)).size,rows.length);
  assert.deepEqual({
   warmth:rows.filter(r=>r.warmth.length).length,adjustment:rows.filter(r=>r.adjustment.length).length,
   both:rows.filter(r=>r.track==='both').length,
  },outcomes[i]);
  foundCompound||=rows.some(r=>r.warmth.length+r.adjustment.length>1);
  assert.ok(rows.every(r=>example.a.some(p=>p.position===r.aPosition&&p[r.axis]===r.leftSign)));
  assert.ok(rows.every(r=>example.b.some(p=>p.position===r.bPosition&&p[r.axis]===r.rightSign)));
 }
 assert.ok(foundCompound);
 assert.throws(()=>relationshipCueExampleLocations({a:[],b:[]}),/four positions/);
});

test('The same count can come from different checked positions, without changing the original witness',()=>{
 const zone='America/New_York';
 const first={birthDate:'2024-03-10',zone},second={birthDate:'2024-11-03',zone};
 const ordinary=relationshipCuePossibilities(first,second,{includeExamples:true});
 const {alternateLocations,...ordinaryWithAlternates}=relationshipCuePossibilities(first,second,{includeExamples:true,includeAlternateLocations:true});
 const rev=relationshipCuePossibilities(second,first,{includeExamples:true,includeAlternateLocations:true});
 assert.deepEqual(ordinaryWithAlternates,ordinary);
 assert.ok(alternateLocations.some(Boolean));
 assert.ok(alternateLocations.some(x=>x===null));
 const footprint=rows=>rows.map(({aPosition,bPosition,axis,track})=>[aPosition,bPosition,axis,track]);
 for(const [i,alt] of alternateLocations.entries()){
  if(!alt)continue;
  const cells=relationshipCueExampleLocations(alt);
  const count=kind=>cells.filter(r=>r[kind].length).length;
  assert.deepEqual({warmth:count('warmth'),adjustment:count('adjustment'),both:cells.filter(r=>r.track==='both').length},ordinary.outcomes[i]);
  assert.notDeepEqual(footprint(cells),footprint(relationshipCueExampleLocations(ordinary.examples[i])));
  assert.deepEqual(alt,{a:rev.alternateLocations[i].b,b:rev.alternateLocations[i].a});
 }
 assert.equal(relationshipCuePossibilities(first,second,{includeAlternateLocations:true}).alternateLocations,undefined);
});
