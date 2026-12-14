import { compareDaeunDirections } from '../index.mjs';

const known = { birthDate: '1994-03-18', birthTime: '10:10', zone: 'Asia/Seoul' };
const split = { birthDate: '2024-03-05', zone: 'Asia/Seoul' };

function start(side) {
  if (side.startsAtAgeYears !== null) return side.startsAtAgeYears.toFixed(2) + ' modeled years';
  if (!side.startAgeRange) return 'not available';
  const min = Math.floor(side.startAgeRange.minYears * 100) / 100;
  const max = Math.ceil(side.startAgeRange.maxYears * 100) / 100;
  return min.toFixed(2) + ' to ' + max.toFixed(2) + ' modeled years';
}
function show(group) {
  console.log('Month anchor: ' + group.birthMonth);
  for (const row of group.rows.slice(0, 2)) {
    console.log('Period ' + row.order);
    for (const direction of ['forward', 'reverse']) {
      const side = row[direction];
      const layer = group[direction];
      const boundary = layer.boundary ?? layer.firstAgeRange?.boundary;
      console.log('  ' + direction + ': ' + side.pillar.pillar + ' / ' + start(side) +
        ' (' + (boundary?.name ?? 'unknown term') + ')');
    }
  }
}
console.log('Known clock: compare sequence order, not equal age');
show(compareDaeunDirections(known));
console.log('\nUnknown clock on a solar-term date: check each birth-month condition separately');
const result = compareDaeunDirections(split);
for (const condition of result.conditions) {
  console.log(condition.condition + ' / ' + condition.firstClockUtc + ' to ' + condition.lastClockUtc);
  show(condition);
}
console.log('No direction or birth month is selected for you.');
