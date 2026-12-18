import {test} from 'node:test';
import assert from 'node:assert/strict';
import {koreanChartText} from '../../docs/site-locale.mjs';

test('Korean chart display spells all sixty valid pillars without changing their token identities',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
 for(let i=0;i<60;i++){
  assert.equal(koreanChartText(stems[i%10]+' '+branches[i%12]),'갑을병정무기경신임계'[i%10]+'자축인묘진사오미신유술해'[i%12]);
 }
 assert.equal(koreanChartText('Gye Myo → Gap Jin'),'계묘 → 갑진');
 assert.equal(koreanChartText('year stem Gap · month branch Myo · day branch Myo'),'연간 갑 · 월지 묘 · 일지 묘');
 assert.equal(koreanChartText('Gap Hae'),null);
});

test('technical display scopes do not replace arbitrary input or confuse role and group',()=>{
 assert.equal(koreanChartText('Peer'),null);
 assert.equal(koreanChartText('Peer',{group:true}),'비겁');
 assert.equal(koreanChartText('Tae'),null);
 assert.equal(koreanChartText('Tae',{stage:true}),'태');
 assert.equal(koreanChartText('Cheoneul · Heavenly Helper'),'천을귀인');
 assert.equal(koreanChartText('Yin Capping · Comparison'),'음간의 관대');
 for(const x of ['Soma Mason','America/New_York','2027-02-07','The stem Gap is entered by a visitor']){
  assert.equal(koreanChartText(x),null);
 }
});
