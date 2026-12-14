import assert from 'node:assert/strict';
import test from 'node:test';
import { chart, hiddenStemsFor } from './index.mjs';
import { hiddenStemVisibility } from './hidden-stem-visibility.mjs';

const hidden = {branches:{month:'Myo'},positionStatus:{year:'ambiguous'},
 byPillar:{month:hiddenStemsFor('Myo')}};
const known = {year:{value:'Gap'},month:{value:'Byeong'},day:{value:'Gap'},hour:{value:'Mu'}};

test('An exact visible match keeps all locations, not just the Day Stem',()=>{
 const result=hiddenStemVisibility(hidden,known);
 const [gap,eul]=result.byPillar.month.rows;
 assert.deepEqual([gap.role,gap.status,gap.visiblePositions],['carryover','visible',['year','day']]);
 assert.deepEqual([eul.role,eul.status,eul.visiblePositions],['principal','not-visible',[]]);
 assert.deepEqual(result.byPillar.year,{branch:null,status:'ambiguous',rows:null});
});

test('An unresolved target cannot erase evidence or establish absence',()=>{
 const result=hiddenStemVisibility(hidden,{...known,month:{status:'ambiguous'},hour:{status:'unknown'}});
 const [gap,eul]=result.byPillar.month.rows;
 assert.deepEqual(result.unresolvedVisible,['month','hour']);
 assert.deepEqual(gap.visiblePositions,['year','day']);
 assert.equal(gap.status,'visible');
 assert.equal(eul.status,'undetermined');
 assert.equal(result.visibleByPillar.month.status,'ambiguous');
 assert.equal(result.visibleByPillar.hour.status,'unknown');
});

test('A known birth and a blank Hour distinguish confirmed absence from uncertainty',()=>{
 const birth={birthDate:'1994-03-09',zone:'Asia/Seoul'};
 const timed=chart({...birth,birthTime:'10:10'}).hiddenStemVisibility;
 assert.deepEqual(timed.byPillar.month.rows[0].visiblePositions,['year','day']);
 assert.equal(timed.byPillar.month.rows[1].status,'not-visible');
 const unknown=chart(birth).hiddenStemVisibility;
 assert.equal(unknown.byPillar.month.rows[1].status,'undetermined');
 assert.deepEqual(unknown.byPillar.month.rows[0].visiblePositions,['year','day']);
 assert.deepEqual(unknown.unresolvedVisible,['hour']);
});

test('A disputed Day Stem does not block other exact visible matches',()=>{
 const result=chart({birthDate:'1994-03-18',zone:'Asia/Seoul',dayRule:'late-rat'});
 assert.equal(result.dayStemRoots.status,'anchor-unresolved');
 assert.deepEqual(result.hiddenStemVisibility.byPillar.month.rows[0].visiblePositions,['year']);
 assert.equal(result.hiddenStemVisibility.visibleByPillar.day.status,'ambiguous');
 assert.equal(result.hiddenStemVisibility.byPillar.day.rows,null);
});
