import { compareTimingEndpoints } from '../index.mjs';

// An illustrative chart and two explicit civil clocks around Ipchun.
const birth = { birthDate: '1994-03-18', birthTime: '10:10', zone: 'Asia/Seoul' };
const a = { date: '2024-02-04', time: '17:26' };
const b = { date: '2024-02-04', time: '17:28' };
const result = compareTimingEndpoints(birth, a, b);

console.log('A:', result.a.utc, '| B:', result.b.utc);
for (const [name, layer] of Object.entries(result.layers)) {
  console.log(name, layer.samePillar ? layer.a.pillar : [layer.a.pillar, layer.b.pillar].join(' -> '));
  for (const [position, row] of Object.entries(layer.positions)) {
    if (row.status !== 'compared') {
      console.log(' ', position, row.status);
      continue;
    }
    const groups = [['both', row.retained], ['A only', row.onlyA], ['B only', row.onlyB]];
    for (const [label, relations] of groups) {
      for (const rule of relations) {
        const periodSign = rule.annualSign ?? rule.periodSign;
        console.log(' ', position, label, rule.label, '(' + rule.natalSign + '/' + periodSign + ')');
      }
    }
  }
}
