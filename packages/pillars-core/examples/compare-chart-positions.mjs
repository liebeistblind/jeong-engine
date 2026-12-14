import { chart, compareParallelPositions } from '../index.mjs';

// These are illustrative dates. No arguments, private records or network are needed.
const a = chart({ birthDate: '2024-03-05', zone: 'Asia/Seoul' });
const b = chart({ birthDate: '1994-03-12', birthTime: '10:10', zone: 'Asia/Seoul' });
const rows = compareParallelPositions(a, b);
const describe = p => p.pillar ? p.pillar.pillar + (p.status === 'confirmed-across-candidates' ? ' (agreed)' : '')
  : p.status === 'ambiguous' ? 'disputed: ' + p.alternatives.join(' or ') : 'unknown';

for (const [position, row] of Object.entries(rows)) {
  console.log(position, '| A:', describe(row.left), '| B:', describe(row.right), '|', row.status);
  for (const [type, rules] of [['structural', row.structural], ['symbolic', row.symbolic]]) {
    for (const rule of rules) console.log(' ', type, rule.label, '(' + rule.leftSign + ' / ' + rule.rightSign + ')');
  }
}
