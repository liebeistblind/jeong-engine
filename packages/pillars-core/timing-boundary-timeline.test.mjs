import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeTimingLayers} from './timing-analysis.mjs';

const birth={birthDate:'2000-01-07',birthTime:'12:00',zone:'UTC',dayRule:'midnight'};
function timing(record,observation,reference){
 const result=analyzeTimingLayers(record,observation,reference);
 return result.boundaryTimeline;
}

test('Only exact simultaneity combines Ipchun year and month; nearby same-date Ilun is separate',()=>{
 const before=timing(birth,{date:'2027-02-04',time:'01:40'},{direction:'forward',order:9});
 const after=timing(birth,{date:'2027-02-04',time:'01:52'},{direction:'forward',order:1});
 const exact='2027-02-04T01:46:24.431Z';
 const event=b=>b.groups.find(r=>r.utc===exact);
 assert.deepEqual(event(before).events.map(x=>x.level),['seun','wolun']);
 assert.deepEqual(event(before).events,event(after).events);
 assert.equal(event(before).side,'next');
 assert.equal(event(after).side,'entered');
 assert.ok(before.groups.some(x=>x.utc==='2027-02-04T00:00:00.000Z'&&x.events.length===1&&x.events[0].level==='ilun'));
 assert.equal(before.groups.at(-1).events[0].level,'daeun');
 assert.deepEqual(before.groups.at(-1),after.groups.at(-1));
 assert.deepEqual(before.withheld,[]);
});

test('Missing direction and a repeated local cutoff do not become timeline instants',()=>{
 const cover=timing({...birth,zone:'America/Sao_Paulo',dayRule:'late-rat'},{date:'2018-02-17',time:'12:00'});
 assert.ok(!cover.groups.some(group=>group.events.some(r=>r.level==='daeun')));
 assert.ok(!cover.groups.some(group=>group.side==='next'&&group.events.some(r=>r.level==='ilun')));
 assert.deepEqual(cover.withheld.find(row=>row.level==='ilun'&&row.side==='next'),{
  level:'ilun',side:'next',reason:'clock-repeated',local:{date:'2018-02-17',time:'23:00',zone:'America/Sao_Paulo'},
 });
});
