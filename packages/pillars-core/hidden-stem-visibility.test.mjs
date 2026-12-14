import assert from 'node:assert/strict';
import test from 'node:test';
import { hiddenStemsFor } from './index.mjs';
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
