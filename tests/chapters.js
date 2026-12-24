// 全 13 章の図・本文・計算機に、NaN や undefined が出ないことを確かめる
const fs = require('fs'), path = require('path');
const js = path.join(__dirname, '../site/js'), ch = path.join(js, 'ch');
const src = [path.join(js, 'parts.js'), ...fs.readdirSync(ch).sort().map(f => path.join(ch, f))].map(f => fs.readFileSync(f, 'utf8')).join('\n');
const CH = new Function(src + ';return CH')();
const words = new Function(fs.readFileSync(path.join(js, 'words.js'), 'utf8') + ';return new Set(WORDS.map(w=>w.n))')();
let bad = 0;
const ng = (...a) => { bad++; console.log('NG', ...a); };
const look = (name, t) => { const m = t.match(/.{0,40}(NaN|undefined|Infinity|=>)/); if (m) ng(name, m[0]); };
if (CH.length !== 13) ng('章の数', CH.length);
for (const c of CH) {
  const pick = i => Object.fromEntries(c.sl.map(s => [s[0], s[i]]));
  const cases = [pick(5), pick(2), pick(3), ...c.pr.map(p => ({ ...pick(5), ...p[1] }))];
  for (const w of [240, 340, 640]) for (const v of cases) look(`${c.n}章の図 ${w} ${JSON.stringify(v)}`, c.fig(v, w) + c.draw(v, w));
  const body = [...c.base, ...c.adv, ...c.prac].map(x => typeof x === 'function' ? x(500) : x).join('');
  look(`${c.n}章の本文`, body);
  look(`${c.n}章の計算機`, c.calc.o(Object.fromEntries(c.calc.f.map(f => [f[0], f[2]]))));
  for (const [q, o, a] of [...c.qz, c.q3]) if (!o[a]) ng(`${c.n}章の答え`, q);
  for (const m of JSON.stringify([c.lead, c.why, c.re, c.ad, c.ex, c.sum, c.goal, body]).matchAll(/\[\[([^\]|]+)/g)) if (!words.has(m[1])) ng(`${c.n}章の用語`, m[1]);
}
// 端の値や、釣り合う値での説明文
const text = (n, v, f = 'draw') => { const c = CH[n - 1]; return c[f]({ ...Object.fromEntries(c.sl.map(s => [s[0], s[5]])), ...v }, 340); };
const calc = (n, v) => { const k = CH[n - 1].calc; return k.o({ ...Object.fromEntries(k.f.map(f => [f[0], f[2]])), ...v }); };
const has = (name, t, re, want = true) => { if (re.test(t) !== want) ng(name); };
has('1章 小さい持ち分', calc(1, { n: 1580000 }), /e-7/, false);
has('2章 変化なし', text(2, { e: 1000, p: 15 }), /打ち消し/, false);
has('9章 風なし', text(9, { r: 0, f: 0, k: 0 }), /強い風は吹いていません/);
has('9章 不況', text(9, { r: 0, f: 0, k: -3 }), /いちばん追い風/, false);
has('12章 期待値0', text(12, { w: 40, x: 1.5 }), /ちょうど0/);
has('12章 勝率80%', text(12, { w: 80, x: 2 }), /半分以下/, false);
has('12章 買えない', text(12, { c: 10, k: .5, b: 5000, s: 200 }), /1株も買えません/);
has('12章 計算機で買えない', calc(12, { c: 10, k: .5, b: 5000, s: 200 }), /1株も買えません/);
console.log(bad ? `NG ${bad} 件` : 'OK 13 章');
process.exit(bad ? 1 : 0);
