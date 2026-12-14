import test from 'node:test';
import assert from 'node:assert/strict';
import {compareTimingEndpoints} from './index.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};

test('Endpoint comparison joins the annual and monthly start at Ipchun once',()=>{
 const a={date:'2024-02-04',time:'17:26'},b={date:'2024-02-04',time:'17:28'};
 const forward=compareTimingEndpoints(birth,a,b),back=compareTimingEndpoints(birth,b,a);
 const starts=[{atUtc:'2024-02-04T08:26:49.630Z',name:'Start of Spring',kind:'solar',levels:['seun','wolun']}];
 assert.deepEqual(forward.periodStarts,{later:'B',starts,unresolved:[]});
 assert.deepEqual(back.periodStarts,{later:'A',starts,unresolved:[]});
 assert.equal(forward.layers.ilun.samePillar,true);
 assert.deepEqual(compareTimingEndpoints(birth,a,a).periodStarts,{later:null,starts:[],unresolved:[]});
});

test('The named civil day boundary matches the selected midnight or Late Rat rule',()=>{
 const a={date:'2024-03-05',time:'22:59'},b={date:'2024-03-05',time:'23:00'},c={date:'2024-03-06',time:'00:00'};
 assert.deepEqual(compareTimingEndpoints(birth,a,b).periodStarts.starts,[]);
 const midnight=compareTimingEndpoints(birth,b,c).periodStarts.starts;
 assert.deepEqual(midnight,[{atUtc:'2024-03-05T15:00:00.000Z',name:'Local midnight',kind:'civil',levels:['ilun']}]);
 const late={...birth,dayRule:'late-rat'};
 assert.deepEqual(compareTimingEndpoints(late,a,b).periodStarts.starts,[
  {atUtc:'2024-03-05T14:00:00.000Z',name:'Late Rat',kind:'civil',levels:['ilun']},
 ]);
 assert.deepEqual(compareTimingEndpoints(late,b,c).periodStarts.starts,[]);
});

test('A repeated cycle label does not mean the same period interval',()=>{
 const sameLabel=compareTimingEndpoints(birth,{date:'2024-03-01'},{date:'2024-04-30'});
 assert.equal(sameLabel.layers.ilun.samePillar,true);
 const civil=sameLabel.periodStarts.starts.filter(x=>x.kind==='civil');
 assert.deepEqual(civil,[{atUtc:'2024-04-29T15:00:00.000Z',name:'Local midnight',kind:'civil',levels:['ilun']}]);
 assert.ok(sameLabel.periodStarts.starts.length<=3);
});
