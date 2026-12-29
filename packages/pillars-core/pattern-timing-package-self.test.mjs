import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinutePatternTiming as recorded,compareRecordedMinutePatternTimingEndpoints as compare} from '@jeong-engine/pillars-core/pattern-recorded-minute-timing';
import {prepareUnknownClockPatternTiming as unknown} from '@jeong-engine/pillars-core/pattern-unknown-clock-timing';
const b={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'},profile='ordered-roots-base',q={from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'any-allocation',externalRoots:false,level:'daeun',slot:'visible',match:'source',relation:'same-phase',axes:['thermal']},o={date:'2000-07-17',time:'18:26',zone:'Asia/Seoul'},opt={direction:'forward'};
test('public pattern timing APIs preserve exact minute, same-chart endpoint changes and unknown Daeun',()=>{
 const a=recorded(b,{...o,time:'17:30'},opt).query({profile,requirements:[q]}),z=recorded(b,o,opt).query({profile,requirements:[q]});
 assert.deepEqual(z.rows.map(r=>r.elapsedMs),[30126,29874]);assert.equal(z.joint.supported.totalMs,29874);
 assert.deepEqual(compare(a,z).byTransition,{'excluded→excluded':30126,'excluded→supported':27826,'supported→supported':2048});
 const u=unknown({...b,birthTime:''},o,opt).query({profile,requirements:[q]});assert.deepEqual(u.joint,{supported:0,excluded:0,unresolved:12});assert.equal(u.selectedBirthSecond,null);assert.equal(u.actualPeriodEffect,'not-established');
});
