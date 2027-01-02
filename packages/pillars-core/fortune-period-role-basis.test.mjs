import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareFortuneConditionDiscovery} from './fortune-condition-discovery.mjs';
import {prepareFortuneReadingEnvelope} from './fortune-reading-envelope.mjs';
import {prepareFortuneLifeLens} from './fortune-life-lens.mjs';
import {prepareRecordedMinuteTimingDirection,readRecordedMinuteTimingDirectionCell} from './recorded-minute-timing-direction.mjs';
import {prepareTimingDirectionMatrix} from './timing-direction-matrix.mjs';
import {LIFE_QUESTIONS} from './timing-life-questions.mjs';

const known={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'};
const other={...known,birthDate:'1994-04-05',birthTime:'09:31'};
const obs={date:'2010-07-18',time:'04:00',zone:'Asia/Seoul'};
const levels=['daeun','seun','wolun','ilun'],slots=['visible','carryover','intermediate','principal'];
const states=['supported','excluded','unresolved'],coverages=['checked','checked-absent','inactive','withheld'];
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const roles=[['peer','rival'],['eating-god','hurting-officer'],['indirect-wealth','direct-wealth'],['seven-killings','direct-officer'],['indirect-resource','direct-resource']];
const relation=['same-phase','day-generates-target','day-restrains-target','target-restrains-day','target-generates-day'];
function oracleRole(day,stem){
 const a=stems.indexOf(day),b=stems.indexOf(stem);assert.ok(a>=0&&b>=0);
 const delta=(Math.floor(b/2)-Math.floor(a/2)+5)%5,same=a%2===b%2;
 return {id:roles[delta][same?0:1],relation:relation[delta],samePolarity:same};
}
test('all actual physical period slots retain exact incoming Ten Gods and distinct unknown or absent states',()=>{
 let fields=0,references=0,checked=0,unavailable=0;const seen=new Set(),seenCoverage=new Set();
 for(const [birth,direction,observation] of [[known,'forward',obs],[other,'reverse',obs],[{...known,birthTime:''},'forward',obs],[known,'',{...obs,date:'1992-01-01'}],[known,'forward',{...obs,date:'1992-01-01'}]]){
  const options={direction},recorded=!!birth.birthTime,source=recorded?prepareRecordedMinuteTimingDirection(birth,observation,options):prepareTimingDirectionMatrix(birth,observation,options),discovery=prepareFortuneConditionDiscovery(birth,observation,options),basis=discovery.periodRoleBasis();
  assert.equal(basis.status,'checked-fortune-period-role-basis');assert.equal(basis.fields.length,16);assert.equal(basis.countsAreProbabilities,false);
  const catalog=discovery.catalog();
  for(const slot of slots){
   const query=source.query(levels.map(level=>({level,slot,axis:'thermal'})));
   const refs=recorded?query.slices.map(s=>states.map(state=>readRecordedMinuteTimingDirectionCell(query,{sliceId:s.sliceId,signature:s.signature,profile:basis.profile,state})).find(r=>r.status==='checked-recorded-minute-timing-direction-cell')):query.rows.filter(r=>r.profile===basis.profile);
   for(const level of levels){
    const field=basis.fields.find(x=>x.slot===slot&&x.level===level);
    assert.deepEqual(field.coverage,catalog.periodCoverage.find(x=>x.level===level&&x.slot===slot).coverage);
    assert.equal(field.refs.length,refs.length);assert.equal(Object.values(field.coverage).reduce((a,b)=>a+b,0),basis.totalMeasure);fields++;
    const measures={};
    for(const r of refs){
     const id=r.sliceId??r.signature,expected=r.evidence.find(x=>x.level===level&&x.slot===slot),actual=field.refs.find(x=>x.id===id);
     assert.ok(actual);assert.equal(actual.signature,r.signature);assert.equal(actual.dayStem,r.signature.split('|')[2].split(' ')[0]);assert.equal(actual.measure,recorded?r.elapsedMs:1);assert.equal(actual.stem,expected.stem);assert.equal(actual.pillar,expected.pillar);assert.equal(actual.coverage,expected.coverage);
     assert.ok(coverages.includes(actual.coverage));seenCoverage.add(actual.coverage);references++;
     if(actual.coverage==='checked'){
      assert.deepEqual(actual.role,oracleRole(actual.dayStem,actual.stem));measures[actual.role.id]=(measures[actual.role.id]??0)+actual.measure;seen.add(actual.role.id);checked++;
     }else{assert.equal(actual.role,null);unavailable++;}
    }
    assert.deepEqual(field.roleMeasures,measures);
   }
  }
  const alternate=discovery.periodRoleBasis();basis.fields[0].refs=[];assert.deepEqual(discovery.periodRoleBasis(),alternate);
  assert.deepEqual(prepareFortuneReadingEnvelope(birth,observation,options).issue({maxConditions:2048}).periodRoleBasis(),alternate);
 }
 assert.ok(checked>0&&unavailable>0&&seen.size===10&&seen.has('peer')&&seen.has('rival'));assert.deepEqual([...seenCoverage].sort(),[...coverages].sort());
 console.log(JSON.stringify({fields,references,checked,unavailable,roles:[...seen].sort(),coverage:[...seenCoverage].sort()}));
});
test('the selected question receives direct physical roles even when no named generating path is discovered',()=>{
 const opt={direction:'forward'};let lenses=0,fields=0,roleGroups=0,samePhase=0,noNamedWithDirect=0;
 for(const birth of [known,other,{...known,birthTime:''}]){
  const i=prepareFortuneLifeLens(birth,obs,opt).issue({maxConditions:2048}),roleBasis=prepareFortuneReadingEnvelope(birth,obs,opt).issue({maxConditions:2048}).periodRoleBasis();
  for(const q of i.questions()){
   const lens=LIFE_QUESTIONS[q],x=i.read({question:q});assert.equal(x.directRolesAreIndependentOfNamedPaths,true);assert.equal(x.slotMeasuresAreIndependent,true);lenses++;
   for(const l of x.levels){
    assert.equal(l.directRoleFields.length,4);
    for(const field of l.directRoleFields){
     const raw=roleBasis.fields.find(f=>f.level===l.level&&f.slot===field.slot),relevant=raw.refs.filter(r=>r.role&&(Object.hasOwn(lens.leads,r.role.relation)||Object.hasOwn(lens.checks,r.role.relation)));
     assert.deepEqual(field.coverage,raw.coverage);
     assert.equal(field.relatedMeasure,relevant.reduce((a,r)=>a+r.measure,0));assert.equal(field.relatedMeasure+field.unrelatedCheckedMeasure,raw.coverage.checked);
     const all=field.roles.flatMap(g=>g.references.map(r=>r.id));assert.deepEqual(all.sort(),relevant.map(r=>r.id).sort());fields++;
     for(const g of field.roles){
      roleGroups++;if(g.relationToDay==='same-phase')samePhase++;
      assert.equal(g.measure,g.references.reduce((a,r)=>a+r.measure,0));
      for(const f of g.factors)assert.equal(f.factor,(f.lane==='lead'?lens.leads:lens.checks)[g.relationToDay]);
      for(const r of g.references)assert.equal(oracleRole(r.dayStem,r.stem).id,g.role);
     }
     if(!l.conditionCount&&field.relatedMeasure>0)noNamedWithDirect++;
    }
   }
  }
 }
 assert.ok(samePhase>0&&noNamedWithDirect>0);
 console.log(JSON.stringify({lenses,fields,roleGroups,samePhase,noNamedWithDirect}));
});
