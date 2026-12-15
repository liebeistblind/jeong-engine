import {civilClockAt,utcOptions} from './index.mjs';

export function resolvePlannerReadyClock({date,time,fold='',zone='Asia/Seoul'}){
 if(!time)return null;
 if(!date)throw RangeError('Enter an earliest ready date with the ready time.');
 if(!['','earlier','later'].includes(fold))throw RangeError('Choose a supported ready-clock occurrence.');
 const options=utcOptions(date,time,zone);
 if(!options.length)throw RangeError('The ready time did not occur in your candidate time zone. Enter a different time.');
 if(options.length>1&&!fold)throw RangeError('The ready time occurred twice. Choose its earlier or later occurrence.');
 const ms=fold==='later'?options.at(-1):options[0];
 return {date,time,zone,occurrence:options.length>1?fold:null,utc:new Date(ms).toISOString(),offsetSeconds:civilClockAt(ms,zone).offsetSeconds};
}

export function dateReadyThreshold(ready,startUtc){
 const start=Date.parse(startUtc),threshold=Date.parse(ready?.utc);
 if(!Number.isFinite(start)||!Number.isFinite(threshold))return null;
 return {status:start<threshold?'before-ready':'at-or-after-ready'};
}

export function dateFitForClockReadiness(fit,ready,startUtc){
 const check=dateReadyThreshold(ready,startUtc);
 if(!check||fit.status==='outside-plan')return fit;
 if(check.status==='before-ready')return {...fit,status:'outside-plan',
  needs:[...fit.needs,{id:'readiness-before-time',text:'Starts before your earliest ready time.'}]};
 return {...fit,reasons:[...fit.reasons,{id:'readiness-after-time',text:'Starts at or after your earliest ready time.'}]};
}
