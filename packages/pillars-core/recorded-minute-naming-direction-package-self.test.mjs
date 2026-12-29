import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinuteNamingDirection,readRecordedMinuteNamingDirectionCell} from '@jeong-engine/pillars-core/recorded-minute-naming-direction';
test('name occurrence retains exact minute and one fixed weight without selecting a polarity or changing rank',()=>{
 const b={birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul',dayRule:'midnight'},parts=[{kind:'given',label:'Charles',onsets:['tʃ'],meaning:{label:'garden',phase:'Wood'}}];
 const m=prepareRecordedMinuteNamingDirection(b,parts);assert.equal(m.status,'prepared-recorded-minute-naming-direction');
 const r=m.query([{channel:'meaning',occurrence:0,axis:'structure'}]),p=r.coverage.profiles.find(x=>x.profile==='principal-emphasis');
 assert.deepEqual(p.totals,{supported:8194,excluded:0,unresolved:51806});const signature=p.runs.find(x=>x.state==='supported').signatures[0];
 const v=readRecordedMinuteNamingDirectionCell(r,{signature,profile:p.profile,state:'supported'});assert.equal(v.status,'checked-recorded-minute-naming-direction-cell');assert.equal(v.elapsedMs,8194);assert.equal(v.selectedBirthSecond,null);assert.equal(v.polaritySelected,false);assert.equal(v.rankingAltered,false);
});
