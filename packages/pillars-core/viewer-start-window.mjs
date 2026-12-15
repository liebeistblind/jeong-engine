const validMinute=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
const toSecond=text=>text.split(':').reduce((n,x)=>n*60+Number(x),0)*(text.length===5?60:1);

function clockWindow(from,until,zone,endpoint){
 if(from===''&&until==='')return null;
 if(!zone)throw RangeError('Choose a second time zone for its '+endpoint+' window.');
 if(!validMinute.test(from)||!validMinute.test(until))throw RangeError('Enter both second-zone '+endpoint+'-window clock bounds.');
 if(from===until)throw RangeError('Use different clock bounds, or leave both blank for no restriction.');
 return {from,until,zone,overnight:until<from};
}
export const viewerStartWindowFor=(from='',until='',zone='')=>clockWindow(from,until,zone,'start');
export const viewerEndWindowFor=(from='',until='',zone='')=>clockWindow(from,until,zone,'end');

/** Checks the projected start label only; no inference about the end or the actual event. */
function endpointFits(window,projection,endpoint){
 if(!window)return null;
 if(!projection)return {status:'unresolved',clock:null};
 const a=toSecond(window.from),b=toSecond(window.until),v=toSecond(projection.time);
 const fits=window.overnight?(v>=a||v<b):(v>=a&&v<b);
 return {status:(fits?'inside-':'outside-')+endpoint+'-window',clock:projection};
}

export const viewerStartFits=(window,projection)=>endpointFits(window,projection,'start');
export const viewerEndFits=(window,projection)=>endpointFits(window,projection,'end');
