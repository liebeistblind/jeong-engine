import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,gwanGwiHakgwanFor,GWAN_GWI_HAKGWAN_PROFILES as P} from './index.mjs';

test('Each Gwan-gwi Hakgwan convention keeps exactly one independent target across the ten stems',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const fixtures=[
  [P.fixed,'Sa Sa Sin Sin Hae Hae In In Sin Sin'],
  [P.readingEarthHae,'Sa Sa Sin Sin Hae Hae In In In In'],
  [P.readingEarthSin,'Sa Sa Sin Sin Sin Sin In In In In'],
 ];
 for(const [profile,values] of fixtures){
  assert.deepEqual(stems.map(stem=>gwanGwiHakgwanFor(stem,profile).branches),
   values.split(' ').map(branch=>[branch]));
 }
 assert.throws(()=>gwanGwiHakgwanFor('Gap','unrecognized'),/Unknown .* profile/);
 assert.throws(()=>gwanGwiHakgwanFor('In'),/Unknown day stem/);
});

test('The same chart can match at different positions without unioning teaching targets',()=>{
 function read(birthDate,birthTime){
  const marker=chart({birthDate,birthTime,zone:'Asia/Seoul'}).dayStemMarkers.find(x=>x.id==='gwan-gwi-hakgwan');
  return [marker,...marker.comparisons].map(m=>m.byPillar);
 }
 const im=read('1998-03-16','16:10');
 assert.deepEqual(im.map(r=>r.year.match),[false,true,true]);
 assert.deepEqual(im.map(r=>r.hour.match),[true,false,false]);
 assert.deepEqual(read('1998-03-22','22:10').map(r=>r.hour.match),[true,true,false]);
 assert.deepEqual(read('1998-03-22','16:10').map(r=>r.hour.match),[false,false,true]);
 assert.deepEqual(read('1998-03-16','').map(r=>r.hour),[null,null,null]);
});
