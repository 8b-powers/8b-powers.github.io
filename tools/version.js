#!/usr/bin/env node
// 觉醒码版本工具
//   node tools/version.js check   检查每个已发布版本的结果是否和发布时一模一样（发布前必跑）
//   node tools/version.js new     把当前内容定为一个新版本（加完内容后运行），写入 versions.js 和 tools/golden.json
// 原理见 index.html 里的「版本」说明。
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), GOLD = path.join(__dirname, 'golden.json'), VF = path.join(ROOT, 'versions.js');

function load() {
  const w = {};
  global.window = w; global.localStorage = {getItem: () => null, setItem() {}}; global.matchMedia = () => ({matches: false}); global.document = {getElementById: () => null};
  for (const f of ['powers.js', 'people.js', 'versions.js']) if (fs.existsSync(path.join(ROOT, f))) eval(fs.readFileSync(path.join(ROOT, f), 'utf8'));
  const h = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const a = h.indexOf('const D = window.POWERS'), b = h.indexOf('/* ================= 语言');
  if (a < 0 || b < 0) throw new Error('index.html 里找不到逻辑段的起止标记');
  return new Function(h.slice(a, b) + '; return {gen, cardH, cardS, ctxOf, key64, VERS, CT, P, TIERS, AT: typeof AT === "undefined" ? null : AT, D, PP};')();
}
// 记录每个数组的长度（嵌套数组也记）
function lens(x) {
  if (Array.isArray(x)) { const ch = {}; let any = false; x.forEach((e, i) => { const s = lens(e); if (s != null) { ch[i] = s; any = true; } }); return any ? [x.length, ch] : x.length; }
  if (x && typeof x === 'object') { const o = {}; let any = false; for (const k in x) { const s = lens(x[k]); if (s != null) { o[k] = s; any = true; } } return any ? o : null; }
  return null;
}
// 内容指纹：忽略能力名、描述、词缀和故事的文字（允许改错字），其余（阶、主题、六维、修正串、权重、人名地名……）都算
const fpOf = (L, X) => L.key64(JSON.stringify({d: X.D, p: X.PP, r: X.A ? [X.CT, X.P, X.T, X.A] : [X.CT, X.P, X.T]}, (k, v) => k === 'n' || k === 'x' || k === 't' && typeof v === 'string' ? '' : k === 'v' && Array.isArray(v) ? v.length : typeof v === 'string' && v.length > 12 ? '' : v));
// 结果指纹：300 个随机地球人 + 50 个名字在这个版本下生成的完整结果
function goldOf(L, v) {
  const X = L.ctxOf(v), id = (list, o) => o ? list.indexOf(o) : -1, rows = [];
  const row = c => [id(X.D.cores, c.core), c.trig, c.cost, c.boosts, c.quirk, c.omen, c.pur, c.grades.join(''), Math.round(c.N * 1e6), c.tier.k, c.fU, c.mU];
  for (let i = 0; i < 300; i++) { const idx = parseInt(L.key64('gold|' + i).slice(0, 8), 16) % 8e9, c = L.cardH(idx, v), p = c.who.p; rows.push([c.code, ...row(c), p.name, p.country, p.city, p.bd, p.ad, p.aw, JSON.stringify(p.av)]); }
  for (let i = 0; i < 50; i++) { const c = L.cardS('名字' + i, v); rows.push([c.code, ...row(c), c.who.ad]); }
  return {hash: L.key64(JSON.stringify(rows)), sample: rows.slice(0, 3).map(r => r.slice(0, 11).join(' | '))};
}

const cmd = process.argv[2];
const L = load(), gold = fs.existsSync(GOLD) ? JSON.parse(fs.readFileSync(GOLD, 'utf8')) : {};
if (cmd === 'check') {
  let bad = 0;
  if (!L.VERS.length) console.log('还没有任何已发布的版本。');
  L.VERS.forEach((V, i) => {
    const v = i + 1, g = gold[v], X = L.ctxOf(v), fp = fpOf(L, X), gd = goldOf(L, v);
    if (!g) { console.log(`版本 ${v}：tools/golden.json 里没有它的记录`); bad++; return; }
    const ok = g.fp === fp && g.hash === gd.hash;
    console.log(`版本 ${v}（觉醒码字母 ${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[i]}）：${ok ? '结果未变 ✓' : '结果变了 ✗'}`);
    if (!ok) { bad++; if (g.fp !== fp) console.log('  内容指纹不同：已有条目的阶、主题、六维、修正串、权重或顺序被改动过'); if (g.hash !== gd.hash) { console.log('  样本结果不同：生成逻辑或数据被改动过。发布时的前三个样本 / 现在：'); g.sample.forEach((s, j) => console.log('   ' + s + '\n   ' + gd.sample[j])); } }
  });
  const now = JSON.stringify(lens(L.D)) + JSON.stringify(lens(L.PP)), last = L.VERS.length ? JSON.stringify(L.VERS[L.VERS.length - 1].d) + JSON.stringify(L.VERS[L.VERS.length - 1].p) : '';
  if (now !== last) console.log('提示：当前内容比最新版本多，新内容要运行 node tools/version.js new 生成新版本后才会被抽到。');
  process.exit(bad ? 1 : 0);
} else if (cmd === 'new') {
  const vers = L.VERS.slice(), v = vers.length + 1;
  vers.push({d: lens(L.D), p: lens(L.PP), r: {CT: L.CT, P: L.P, T: L.TIERS.map(z => [z.min, z.need]), ...(L.AT ? {A: L.AT} : {})}});
  fs.writeFileSync(VF, '// 由 tools/version.js new 生成，不要手改。每一项是一个已发布的版本，觉醒码靠它保持不变。\nwindow.VERSIONS = [\n' + vers.map(x => JSON.stringify(x)).join(',\n') + '\n];\n');
  const L2 = load(), X = L2.ctxOf(v);
  gold[v] = {fp: fpOf(L2, X), ...goldOf(L2, v), cores: X.D.cores.length, date: new Date().toISOString().slice(0, 10)};
  fs.writeFileSync(GOLD, JSON.stringify(gold, null, 1) + '\n');
  console.log(`已生成版本 ${v}（觉醒码字母 ${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[v - 1]}），核心能力 ${X.D.cores.length} 个。`);
} else {
  console.log('用法：node tools/version.js check | new');
}
