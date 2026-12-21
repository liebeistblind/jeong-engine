// The engine pins Gregorian en-GB, Latin digits, and an h23 clock.
// Use the compact readout only when the runtime supplies this exact layout;
// the semantic fields remain the authority on other ICU/browser layouts.
const compactWall=/^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/(\d{4})(?:,| at)?[ \u00a0\u202f]([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/u;

export function civilWallMilliseconds(formatter,instant){
 const match=compactWall.exec(formatter.format(instant));
 if(match)return Date.UTC(+match[3],+match[2]-1,+match[1],+match[4],+match[5],+match[6]);
 const x=Object.fromEntries(formatter.formatToParts(instant).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));
 return Date.UTC(x.year,x.month-1,x.day,x.hour,x.minute,x.second);
}
