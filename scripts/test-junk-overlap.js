// يتأكد إن ما أكو مسار فئة داخل مسار فئة ثانية (حتى ما تنحسب الملفات مرتين)
const { CATEGORIES } = require('../src/junk-defs');
const T = { '{U}': 'U', '{L}': 'U\\AppData\\Local', '{R}': 'U\\AppData\\Roaming', '{T}': 'U\\AppData\\Local\\Temp', '{W}': 'W', '{P}': 'P', '{SYS}': 'C' };
const exp = (p) => p.replace(/\{[A-Z]+\}/g, (m) => T[m]).toLowerCase();
const lit = (p) => exp(p).split('\\').filter((x) => !/[*?]/.test(x)).join('\\'); // الجزء الثابت قبل أول *
const all = [];
for (const c of CATEGORIES) for (const p of c.paths) all.push({ id: c.id, p: exp(p), base: lit(p), wild: /[*?]/.test(p) });
let bad = 0;
for (const a of all) for (const b of all) {
  if (a.id === b.id) continue;
  if (a.p.startsWith(b.p + '\\') && !b.wild) { console.log('❌', a.id, a.p, '⊂', b.id, b.p); bad++; }
}
if (bad) process.exit(1);
console.log('✓ ما أكو تداخل بين', CATEGORIES.length, 'فئة');
