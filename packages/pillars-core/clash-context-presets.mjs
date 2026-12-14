import {CLASH_LENS_LABELS} from './clash-context-lenses.mjs';
export const CLASH_PRESETS=Object.freeze({
 'gap-in-month':Object.freeze({name:'17 February 1994 · 10:10 (root study)',birthDate:'1994-02-17',birthTime:'10:10'}),
 'gap-sa-month':Object.freeze({name:'28 May 1994 · 10:10 (root study)',birthDate:'1994-05-28',birthTime:'10:10'}),
 'same-endpoint':Object.freeze({name:'24 March 1994 · 18:10',birthDate:'1994-03-24',birthTime:'18:10'}),
 'split-endpoints':Object.freeze({name:'12 March 1994 · 06:10',birthDate:'1994-03-12',birthTime:'06:10'}),
 'connection-only':Object.freeze({name:'24 March 1994 · 12:10',birthDate:'1994-03-24',birthTime:'12:10'}),
 'unknown-hour':Object.freeze({name:'24 March 1994 · unknown time',birthDate:'1994-03-24',birthTime:''}),
 'repeat-only':Object.freeze({name:'10 March 1992 · 06:10',birthDate:'1992-03-10',birthTime:'06:10'}),
 'separate-harmony':Object.freeze({name:'15 February 1994 · 06:10',birthDate:'1994-02-15',birthTime:'06:10'}),
});
const pairs=new Set(['year:month','year:day','year:hour','month:day','month:hour','day:hour']);
const defaults={a:'same-endpoint',b:'split-endpoints',focus:'month:day'};
const preset=(value,fallback)=>Object.hasOwn(CLASH_PRESETS,value)?value:fallback;

export function readClashPresetSearch(search){
 const s=new URLSearchParams(search);
 return {a:preset(s.get('a'),defaults.a),b:preset(s.get('b'),defaults.b),
  focus:pairs.has(s.get('focus'))?s.get('focus'):defaults.focus};
}

export function encodeClashPresetSearch(a,b,focus,lens='general'){
 if(!Object.hasOwn(CLASH_PRESETS,a)||!Object.hasOwn(CLASH_PRESETS,b)||!pairs.has(focus))return null;
 if(!Object.hasOwn(CLASH_LENS_LABELS,lens))return null;
 return new URLSearchParams(lens==='general'?{a,b,focus}:{a,b,focus,lens}).toString();
}
