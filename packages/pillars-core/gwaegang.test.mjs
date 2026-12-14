import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,GWAEGANG_PROFILE,GWAEGANG_DAY_COMPARISON} from './index.mjs';

const read=(birthDate,birthTime='10:10')=>chart({birthDate,birthTime,zone:'Asia/Seoul'}).pillarPairMarkers.find(m=>m.id==='gwaegang');
test('Gwaegang keeps the five-pair roster separate from the sixth day comparison',()=>{
 const contrast=read('1998-03-22');
 assert.equal(contrast.profile,GWAEGANG_PROFILE);
 assert.deepEqual(contrast.byPillar.day,{stem:'Mu',branch:'Jin',match:false});
 assert.deepEqual(contrast.dayComparison,{profile:GWAEGANG_DAY_COMPARISON,stem:'Mu',branch:'Jin',match:true});
 const agreement=read('1998-04-03');
 assert.equal(agreement.byPillar.day.match,true);
 assert.equal(agreement.dayComparison.match,true);
 const excluded=read('1998-04-27');
 assert.equal(excluded.byPillar.day.match,false);
 assert.equal(excluded.dayComparison.match,false);
 assert.equal(read('1998-04-27','').byPillar.hour,null);
});
