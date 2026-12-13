// Keep previously shared deep links working on static hosting.
const hash=location.hash;
const page=location.pathname.split('/').pop();
const map={
 '#clock':'reading.html','#pillars':'reading.html','#phases':'reading.html','#reflection':'reading.html',
 '#yin-yang':'polarity-phases.html','#five-phases':'polarity-phases.html',
 '#stems':'stems.html','#branches':'branches.html','#gap-study':'gap.html'
};
let target='';
if(page==='theory.html')target=['#clock','#pillars','#phases','#reflection'].includes(hash)?map[hash]:'';
if(page==='foundations.html')target=map[hash]??(hash.startsWith('#stem-')?'stems.html':hash.startsWith('#branch-')?'branches.html':'');
if(target)location.replace(target+location.search+hash);
