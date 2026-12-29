import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {prepareRecordedMinuteBookingDirection as prepare} from '../packages/pillars-core/recorded-minute-booking-direction.mjs';
const proof=spawnSync('lean',[fileURLToPath(new URL('./RecordedMinuteBooking.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:1e6});assert.equal(proof.status,0,proof.stderr+'\n'+proof.stdout);
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'},p=prepare(birth,{start:'2010-03-14',end:'2010-03-15',zone:'Asia/Seoul',time:'00:30',windowEnd:'00:30',endDayOffset:1});
const a={level:'daeun',slot:'visible',axis:'thermal'},b={level:'daeun',slot:'intermediate',axis:'moisture'},profile='ordered-roots-base';
const out=p.queryAcross([{index:0,conditions:[a],minimumMs:1,minimumContinuousMs:1},{index:1,conditions:[b],minimumMs:1,minimumContinuousMs:1}],{profile});
assert.equal(out.status,'compared-same-birth-across-bookings');assert.deepEqual(out.individual.map(x=>x.counts.supported),[18176,41824]);assert.deepEqual(out.joint,{supported:0,excluded:60000,unresolved:0});assert.equal(out.selectedBirthSecond,null);
console.log(JSON.stringify({theorems:7,exactBirthOffsets:60000,individual:[18176,41824],joint:0}));
