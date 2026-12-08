#!/usr/bin/env node
// 觉醒码版本工具
//   node tools/version.js check   检查每个已发布版本的结果是否和发布时一模一样（发布前必跑）
//   node tools/version.js new     把当前内容定为一个新版本（加完内容后运行），写入 versions.js 和 tools/golden.json
//        [--daily-from 20261208]  这个版本从哪天（UTC）起用于「今日最强觉醒者」，默认明天。发布要赶在这一天之前，否则当天的今日最强会中途换人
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
  return new Function(h.slice(a, b) + '; return {gen, cardH, cardS, cardD: typeof cardD === "undefined" ? null : cardD, ctxOf, key64, VERS, CT, P, TIERS, AT: typeof AT === "undefined" ? null : AT, PW: typeof PW === "undefined" ? null : PW, PNG: typeof PNG === "undefined" ? null : PNG, PSS: typeof PSS === "undefined" ? null : PSS, PCM: typeof PCM === "undefined" ? null : PCM, PRM: typeof PRM === "undefined" ? null : PRM, D, PP};')();
}
// 记录每个数组的长度（嵌套数组也记）
function lens(x) {
  if (Array.isArray(x)) { const ch = {}; let any = false; x.forEach((e, i) => { const s = lens(e); if (s != null) { ch[i] = s; any = true; } }); return any ? [x.length, ch] : x.length; }
  if (x && typeof x === 'object') { const o = {}; let any = false; for (const k in x) { const s = lens(x[k]); if (s != null) { o[k] = s; any = true; } } return any ? o : null; }
  return null;
}
// 内容指纹：忽略能力名、描述、词缀和故事的文字（允许改错字），其余（阶、主题、六维、修正串、权重、人名地名……）都算；搭配标签从版本 7 起才算
// 下架标记 rm 只在生效的版本里算（核心能力没下架时记 0，其他条目不记）
const fpOf = (L, X) => L.key64(JSON.stringify({d: {...X.D, neg: X.NG ? X.D.neg : undefined, omenM: X.RM ? X.D.omenM : undefined}, p: X.PP, r: X.A ? [X.CT, X.P, X.T, X.A, ...(X.W ? [X.W] : []), ...(X.NG ? ['NG'] : []), ...(X.SS ? ['SS'] : []), ...(X.CM ? ['CM'] : []), ...(X.RM ? ['RM'] : [])] : [X.CT, X.P, X.T]}, function (k, v) { return k === 'rm' ? (v && v <= X.v ? v : 'g' in this ? 0 : undefined) : k === 'k' && !X.CM ? undefined : k === 'n' || k === 'x' || k === 't' && typeof v === 'string' ? '' : k === 'v' && Array.isArray(v) ? v.length : typeof v === 'string' && v.length > 12 ? '' : v; }));
// 结果指纹：300 个随机地球人 + 50 个名字在这个版本下生成的完整结果
function goldOf(L, v) {
  const X = L.ctxOf(v), id = (list, o) => o ? list.indexOf(o) : -1, rows = [];
  const row = c => [id(X.D.cores, c.core), c.trig, c.cost, c.boosts, c.quirk, c.omen, c.pur, c.grades.join(''), Math.round(c.N * 1e6), c.tier.k, c.fU, c.mU];
  for (let i = 0; i < 300; i++) { const idx = parseInt(L.key64('gold|' + i).slice(0, 8), 16) % 8e9, c = L.cardH(idx, v), p = c.who.p; rows.push([c.code, ...row(c), p.name, p.country, p.city, p.bd, p.ad, p.aw, JSON.stringify(p.av)]); }
  for (let i = 0; i < 50; i++) { const c = L.cardS('名字' + i, v); rows.push([c.code, ...row(c), c.who.ad]); }
  // 带开始日期的版本：再加几天的今日最强觉醒者
  if (L.VERS[v - 1] && L.VERS[v - 1].ds) for (const d of ['20261207', '20270615', '20301231']) { const c = L.cardD(d, v), p = c.who.p; rows.push([c.code, ...row(c), c.who.n, c.who.k5, p.name, p.country, p.ad, p.aw, JSON.stringify(p.av)]); }
  return {hash: L.key64(JSON.stringify(rows)), sample: rows.slice(0, 3).map(r => r.slice(0, 11).join(' | '))};
}

// 各稀有度档的真实出现率（页面「概率公示」用）：按核心能力的阶分层，每阶指定阶生成 20 万张，再按各阶概率加权
function ratesOf(L, v) {
  const X = L.ctxOf(v), M = 200000, rt = X.T.map(() => 0);
  X.CT.forEach((p, t) => { const n = rt.map(() => 0); for (let j = 0; j < M; j++) n[L.gen(L.key64(`rate|${t}|${j}`), v, t).ti]++; n.forEach((k, i) => { rt[i] += p * k / M; }); });
  return rt.map(x => +x.toPrecision(4));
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
  const ai = process.argv.indexOf('--daily-from'), tm = new Date(Date.now() + 864e5).toISOString().slice(0, 10).replace(/-/g, '');
  const ds = ai > 0 ? process.argv[ai + 1] : tm;
  if (!/^\d{8}$/.test(ds)) { console.log('--daily-from 要写成 20261208 这样的日期'); process.exit(1); }
  vers.push({d: lens(L.D), p: lens(L.PP), r: {CT: L.CT, P: L.P, T: L.TIERS.map(z => [z.min, z.need]), ...(L.AT ? {A: L.AT} : {}), ...(L.PW ? {W: L.PW} : {}), ...(L.PNG ? {NG: L.PNG} : {}), ...(L.PSS ? {SS: L.PSS} : {}), ...(L.PCM ? {CM: L.PCM} : {}), ...(L.PRM ? {RM: L.PRM} : {})}, ...(L.cardD ? {ds} : {})});
  fs.writeFileSync(VF, '// 由 tools/version.js new 生成，不要手改。每一项是一个已发布的版本，觉醒码靠它保持不变。\nwindow.VERSIONS = [\n' + vers.map(x => JSON.stringify(x)).join(',\n') + '\n];\n');
  let L2 = load(), X = L2.ctxOf(v);
  vers[v - 1].rt = ratesOf(L2, v);
  fs.writeFileSync(VF, '// 由 tools/version.js new 生成，不要手改。每一项是一个已发布的版本，觉醒码靠它保持不变。\nwindow.VERSIONS = [\n' + vers.map(x => JSON.stringify(x)).join(',\n') + '\n];\n');
  L2 = load(); X = L2.ctxOf(v);
  gold[v] = {fp: fpOf(L2, X), ...goldOf(L2, v), cores: X.D.cores.length, date: new Date().toISOString().slice(0, 10)};
  fs.writeFileSync(GOLD, JSON.stringify(gold, null, 1) + '\n');
  console.log(`已生成版本 ${v}（觉醒码字母 ${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[v - 1]}），核心能力 ${X.D.cores.length} 个${L.cardD ? `，${ds} 起用于今日最强觉醒者` : ''}。\n各档真实概率：${vers[v - 1].rt.map((x, i) => L2.TIERS[i].k + ' ' + (x * 100).toPrecision(3) + '%').join(' ')}`);
} else {
  console.log('用法：node tools/version.js check | new');
}
