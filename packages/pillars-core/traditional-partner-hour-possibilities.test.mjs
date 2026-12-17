import test from 'node:test';
import assert from 'node:assert/strict';
import {traditionalPartnerSymbolFor,possibleHourPartnerSymbolsFor as possible} from './traditional-partner-symbol.mjs';
import {natalClockCoverageFor} from './index.mjs';

const birth={birthDate:'1994-03-25',birthTime:'',zone:'Asia/Seoul'};
const rows=report=>report.options.map(row=>row.dayStem+' '+row.hour).sort();

test('conditional Hour symbols match individual placements, never a selected Hour',()=>{
 const r=possible(birth,'authority');
 assert.equal(r.status,'conditional');
 assert.equal(r.options.length,12);
 const sa=r.options.find(c=>c.hour==='Sin Sa');
 assert.deepEqual(sa.placements.filter(x=>x.matched),[{slot:'principal',stem:'Byeong',roleId:'seven-killings',label:'Seven Killings',matched:true}]);
 const ja=r.options.find(c=>c.hour==='Byeong Ja');
 assert.deepEqual(ja.placements.filter(x=>x.matched).map(x=>x.slot),['visible']);
 assert.deepEqual(r.options.find(c=>c.hour==='Gyeong Jin').placements.map(x=>x.matched),[false,false]);
 const baseline=traditionalPartnerSymbolFor(birth,'authority');
 assert.equal(baseline.evidence.find(x=>x.position==='hour').principal.status,'unconfirmed');
 assert.equal(baseline.coverage,'partial');
 const wealth=possible(birth,'wealth');
 assert.deepEqual(rows(wealth),rows(r));
 assert.notDeepEqual(wealth.options.map(x=>x.placements.map(y=>y.matched)),r.options.map(x=>x.placements.map(y=>y.matched)));
});

test('late Rat comparison preserves actual Day and Hour pairs instead of combining them',()=>{
 const input={...birth,dayRule:'late-rat'};
 const conditional=possible(input,'authority');
 const expected=[...new Set(natalClockCoverageFor(input).charts.map(c=>c.day.stem+' '+c.hour.pillar))].sort();
 assert.deepEqual(rows(conditional),expected);
 assert.ok(conditional.options.some(c=>c.hour==='Mu Ja'&&c.dayStem==='Sin'));
 assert.ok(!conditional.options.some(c=>c.hour==='Mu Ja'&&c.dayStem==='Gyeong'));
 assert.equal(traditionalPartnerSymbolFor(input,'authority').dayStem,null);
});

test('recorded Time needs no inference and a conflicting clock basis stays withheld',()=>{
 assert.equal(possible({...birth,birthTime:'10:10'},'authority'),null);
 assert.throws(()=>possible(birth,'male'),/Select Wealth or Authority/);
 const corrected=possible({...birth,birthLongitude:127},'authority');
 assert.deepEqual(corrected,{family:'authority',clockBasis:'mean-solar',status:'withheld',reason:'confirmed-signs-would-change',options:[]});
});
