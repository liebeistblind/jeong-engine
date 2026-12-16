import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeTimingLayers} from './timing-analysis.mjs';

const zone='Asia/Seoul',birth={birthDate:'1991-04-17',zone};
const a={date:'2026-06-15',time:'12:00',zone};
const at=(birthTime,observation=a,options={direction:'reverse'})=>analyzeTimingLayers({...birth,birthTime},observation,options);

test('classical Officer case keeps an unchanged observed challenge with distinct natal support',()=>{
 const x=at('07:30').classicalOfficerCase,y=at('11:30').classicalOfficerCase;
 assert.equal(x.arriving.pillar,'Mu Ja');
 assert.equal(x.arriving.role,'hurting-officer');
 assert.equal(x.officer.role,'direct-officer');
 assert.equal(x.counterweight.role,'direct-resource');
 assert.deepEqual(x.arriving,y.arriving);
 assert.deepEqual(x.officer,y.officer);
 assert.deepEqual(x.anchor,{dayStem:'Jeong',monthBranch:'Jin',rootStem:'Mu'});
 assert.deepEqual(x.counterweight.positions,['hour']);
 assert.equal(x.counterweight.state,'exposed-gap-observed');
 assert.equal(y.counterweight.state,'no-exposed-gap-observed');
 assert.equal(x.source.printedPage,50);
});

test('same instant in a different observation zone preserves the symbolic case',()=>{
 const z={date:'2026-06-15',time:'03:00',zone:'UTC'};
 assert.deepEqual(at('07:30',a).classicalOfficerCase,at('07:30',z).classicalOfficerCase);
});

test('rejects an unknown birth clock and a selected decade not covering the observation',()=>{
 const known=at('07:30'),order=known.classicalOfficerCase.arriving.order;
 const partial=at('',a,{direction:'reverse',order});
 assert.equal(partial.layers.daeun.pillar.pillar,'Mu Ja');
 assert.equal(partial.layers.daeun.observationPeriod,null);
 assert.equal(partial.classicalOfficerCase,null);
 const past=at('07:30',{...a,date:'2012-06-15'},{direction:'reverse',order});
 assert.equal(past.layers.daeun.pillar.pillar,'Mu Ja');
 assert.notEqual(past.layers.daeun.observationPeriod.pillar.pillar,'Mu Ja');
 assert.equal(past.classicalOfficerCase,null);
 assert.equal(at('07:30',a,{direction:''}).classicalOfficerCase,null);
});
