const examples=new Map([
 ['2027-before-ipchun',Object.freeze({calendar:'gregorian',date:'2027-02-04',time:'10:40'})],
 ['2027-after-ipchun',Object.freeze({calendar:'gregorian',date:'2027-02-04',time:'10:52'})],
 ['2027-seollal',Object.freeze({calendar:'korean-lunar',date:'2027-01-01',time:'12:00'})],
]);

/** A link selects a predefined lesson, not arbitrary birth data from its query string. */
export function workedCalendarExample(search=''){
 const ids=new URLSearchParams(search).getAll('example');
 return ids.length===1?examples.get(ids[0])??null:null;
}
