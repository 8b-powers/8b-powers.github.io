#!/usr/bin/env node
// 词条搭配标签工具（版本 7 起，标签写法见 powers.js 开头）
//   node tools/compat.js check            检查标签：写法、作品号和 tools/homage.txt 是否一致、每个核心能力在各等级都有能配的条件和代价
//   node tools/compat.js sample [张数] [阶]  按当前规则抽几张卡，看看搭配
//   node tools/compat.js suggest          给 powers.js 里还没有标签的条目推荐标签（新加内容后用，推荐结果要人看一遍再写进去）
//   node tools/compat.js init             （一次性，已经做过）给当时的全部条目打标签，写回 powers.js
// 标签一旦随版本发布就和阶、六维一样不能再改，否则旧觉醒码的结果会变（node tools/version.js check 会报出来）。
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), PF = path.join(ROOT, 'powers.js'), HF = path.join(__dirname, 'homage.txt');
const SECS = ['cores', 'trig', 'cost', 'boost', 'quirk'];

function loadD() { global.window = {}; eval(fs.readFileSync(PF, 'utf8')); return window.POWERS; }
// 作品号：作品名的 FNV-1a 散列取 4 位 36 进制，改作品名会变号
const wid = name => { let h = 0x811c9dc5; for (const ch of Buffer.from(name, 'utf8')) { h ^= ch; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36).padStart(4, '0').slice(-4); };
// 读 homage.txt：每个条目（段+编号）属于哪部作品，只记第一次出现的
function homage(D) {
  const K = {核心: 'cores', 条件: 'trig', 代价: 'cost', 强化: 'boost', 特效: 'quirk'}, map = {}, works = {};
  let w = '';
  for (const raw of fs.readFileSync(HF, 'utf8').split('\n')) {
    const l = raw.trim(); if (!l || (l.startsWith('#') && !l.startsWith('##'))) continue;
    if (l.startsWith('##')) { w = l.slice(2).trim(); works[wid(w)] = w; continue; }
    const m = l.match(/^(\S+?)\s*[:：]\s*(.*)$/), s = m && K[m[1]]; if (!s) continue;
    for (const q of m[2].split('|').map(x => x.trim()).filter(Boolean)) {
      const hit = []; D[s].forEach((e, j) => { if ((s === 'cores' ? [e.n] : e.v).some(k => s === 'cores' ? k === q : k.includes(q))) hit.push(j); });
      if (hit.length === 1 && !map[s + hit[0]]) map[s + hit[0]] = wid(w);
    }
  }
  return {map, works};
}

// ---- 推荐标签的规则 ----
const ACT = /你一(喊|拍|挥|瞪|吼|指|刀|跳|开口|鼓掌)|你(打|喊|大喊|拍|吹|摸|握|扔|写|画|瞪|念|召唤|唱|吼|按下|踩|喝下|吃下|转|翻|戴上|披上|拔|射|放|举起|伸|说出|说一|对着|抚|哈|朝|盯|折|种|堆|做|泡|烧|点燃|划|掰|拆|摇|挥|弹|敲|闭上|拉|甩|输入|砸|撕|跳|下腰|花|用|把|单手|大吼|和别人|一瞬间|戴着|直视|碰|化完|一唱|系上|拿起|看一眼，就能让|画)/;
const SEN = /你能(提前[^，。]{0,6})?(感觉|感知|感应|看到|看见|看清|看穿|看出|听见|听到|听清|听懂|闻到|闻出|知道|分辨|读懂|认出|察觉|记得|记住|尝出)|你(一眼|看一眼|一闻|闻一闻|摸一下|掂一掂|目测)/;
const PAS = /永远|总能|总会|总是|总有|从来|从不|永不|再也不|一定|都会|都能|一直|每天都|每次都|自动|天生|绝不|都不会|都是/;
function coreTags(c, isNeg) {
  const x = c.x; let k = '';
  const act = /可以/.test(x) || (!SEN.test(x) && ACT.test(x)) || (/你能/.test(x) && !SEN.test(x));
  // 被动（一直生效、不用主动使用）：判宽一点没关系，被动能力配的代价对主动能力也说得通
  if (isNeg || !act || (PAS.test(x) && !/可以/.test(x))) k += 'P';
  if (/别人|对方|一个人|任何人|所有人|他人|陌生人|敌人|对手|某人|每个人|全人类|周围的人|身边的人|人群|听众|队友|同伴|朋友|老师|老板|他的|他会|他就|他们/.test(x)) k += 'O';
  if (/每(天|周|月|年|小时|学期|五分钟|分钟)[^，。]{0,8}(一|两|三|十|几|\d)次|限量|只能用|一辈子|这辈子只能|一共只有|用一次|每次十分钟/.test(x)) k += 'L';
  if (/变成.{0,6}(巨人|猫|动物|史莱姆|女孩|小学生|液体|火焰|冰|闪电|声音|巨猿|任何(一个人|生物|动物))|化身|化作|兽化|巨人化|长出|变身|缩小|放大|变大|变矮|长高/.test(x)) k += 'B';
  return k;
}
// 词条的标签：init 时按下面的人工名单打，之后的新词条用 suggest 按文字猜
const MAN = {
  trig: {a: [2, 8, 9, 26, 35, 45, 48, 50, 57, 61, 69, 78, 87, 88, 95, 99, 103, 106, 111, 117, 137, 143, 231, 255, 263, 283, 295, 296, 298, 308, 310, 311, 312],
    o: [23, 24, 25, 52, 54, 123, 138, 140, 194, 195, 234, 245, 265, 267, 278, 283, 285, 303, 313, 371], l: [8, 9, 283, 310],
    x: [234, 280, 282, 287, 295, 315, 322, 328, 339, 344, 357, 360, 362]},
  cost: {o: [52, 120], b: [227], x: [315, 317, 331, 333, 336, 348, 360]},
  boost: {a: [2, 4, 7, 10, 11, 19, 20, 22, 23, 26, 28, 29, 45, 50, 51, 53, 73, 88, 92], o: [9, 27, 36, 52], 2: [1, 25, 71],
    x: [71, 72, 80, 87, 88, 91, 94, 95, 106, 108, 111, 113, 115, 116, 118]},
  quirk: {},
};
const USE = /使用|发动|用一次|用完|每用|用掉|用得|用过/;
function affTags(s, i, a, man) {
  let k = '';
  const m = man ? MAN[s] : null, has = f => m && (m[f] || []).includes(i);
  if (s === 'cost' ? a.v.some(v => USE.test(v)) : man ? has('a') : a.v.some(v => /限用|只能使用|每次使用|使用后|使用时|发动前|才能发动|发动时/.test(v))) k += 'a';
  if (man ? has('o') : a.v.some(v => /对方|对.{0,6}人(才)?生效/.test(v))) k += 'o';
  if (man ? has('l') : a.v.some(v => /限用|只能使用.{0,4}次|一辈子只能/.test(v))) k += 'l';
  if (man ? has('b') : a.v.some(v => /撑破/.test(v))) k += 'b';
  if (man && has(2)) k += '2';
  if (man && has('x')) k += 'x';
  return k;
}
const withW = (k, w) => w ? k + '@' + w : k;

// ---- 改写 powers.js 里某一段的某几行，在行尾加标签 ----
function rewrite(tags) { // tags: {sec: {i: 'k'}}
  let src = fs.readFileSync(PF, 'utf8');
  for (const s of SECS) {
    if (!tags[s]) continue;
    const head = `  const ${s} = \``, a = src.indexOf(head) + head.length, b = src.indexOf('`;', a);
    const lines = src.slice(a, b).split('\n'); let i = -1;
    const out = lines.map(l => {
      if (!l.trim()) return l; i++;
      const k = tags[s][i]; if (!k) return l;
      const f = l.split('|'), want = s === 'cores' ? 5 : 4;
      if (f.length > want) throw new Error(`${s} 第 ${i} 条已经有标签：${l}`);
      while (f.length < want) f.push('');
      return f.join('|') + '|' + k;
    });
    src = src.slice(0, a) + out.join('\n') + src.slice(b);
  }
  fs.writeFileSync(PF, src);
}

const cmd = process.argv[2];
const D = loadD(), neg = new Set(D.neg), H = homage(D);
if (cmd === 'init') {
  if (SECS.some(s => D[s].some(e => e.k))) { console.log('powers.js 里已经有标签了，init 只能做一次。新条目请用 suggest。'); process.exit(1); }
  const tags = {}; let n = 0;
  for (const s of SECS) { tags[s] = {}; D[s].forEach((e, i) => { const k = withW(s === 'cores' ? coreTags(e, neg.has(e.n)) : affTags(s, i, e, true), H.map[s + i]); tags[s][i] = k || '-'; if (k) n++; }); }
  rewrite(tags); console.log(`已给 ${n} 条打上标签。`);
} else if (cmd === 'retag-p') { // 发布前调整被动判定用：按当前规则重算核心能力的 P，其余标签不动
  let src = fs.readFileSync(PF, 'utf8'); const head = '  const cores = `', a0 = src.indexOf(head) + head.length, b0 = src.indexOf('`;', a0); let i = -1, n = 0;
  const out = src.slice(a0, b0).split('\n').map(l => { if (!l.trim()) return l; i++; const c = D.cores[i], f = l.split('|'), [fl, w] = (f[5] === '-' ? '' : f[5]).split('@');
    const p = coreTags(c, neg.has(c.n)).includes('P'), nf = (p ? 'P' : '') + fl.replace('P', ''); if (nf !== fl) n++;
    f[5] = (nf + (w ? '@' + w : '')) || '-'; return f.join('|'); });
  fs.writeFileSync(PF, src.slice(0, a0) + out.join('\n') + src.slice(b0)); console.log(`改了 ${n} 个核心能力的被动标签`);
} else if (cmd === 'suggest') {
  const tags = {}; let n = 0;
  for (const s of SECS) D[s].forEach((e, i) => {
    if (e.k != null) return;
    const k = withW(s === 'cores' ? coreTags(e, neg.has(e.n)) : affTags(s, i, e, false), H.map[s + i]);
    console.log(`${s} #${i}  ${k || '（无）'}  ${s === 'cores' ? e.n + '：' + e.x : e.v.join(' ~ ')}`); n++;
  });
  console.log(n ? `共 ${n} 条没有标签。确认后把标签写在行尾（核心能力是第 6 栏，词条是第 5 栏，没有六维修正时第 4 栏留空），没有标签的写一个 - 。` : '所有条目都有标签 ✓');
} else if (cmd === 'check') {
  let bad = 0; const err = m => { console.log('✗ ' + m); bad++; };
  const FL = {cores: /^[POLB]*$/, trig: /^[aolbx]*$/, cost: /^[aolbx]*$/, boost: /^[aolbx2]*$/, quirk: /^[aolbx]*$/};
  for (const s of SECS) D[s].forEach((e, i) => {
    const k = e.k, nm = s === 'cores' ? e.n : e.v[0];
    if (k == null) { err(`${s} #${i}「${nm}」没有标签（node tools/compat.js suggest）`); return; }
    const [f, w] = k.split('@');
    if (!FL[s].test(f)) err(`${s} #${i}「${nm}」标签写法不对：${k}`);
    if (w && !H.works[w]) err(`${s} #${i}「${nm}」的作品号 ${w} 在 homage.txt 里找不到`);
    if (f.includes('x') && !w) err(`${s} #${i}「${nm}」是专属梗（x）却没有作品号`);
    if (H.map[s + i] && H.map[s + i] !== w) err(`${s} #${i}「${nm}」在 homage.txt 里属于「${H.works[H.map[s + i]]}」，标签里的作品号是 ${w || '（无）'}，应为 @${H.map[s + i]}`);
  });
  // 每个核心能力在各等级都要有能配的条件和代价（否则会退回旧规则）
  const L = load();
  const short = {};
  D.cores.forEach((c, i) => { if (neg.has(c.n)) return; const w = L.cmW(c, c.t); for (const k of ['trig', 'cost']) for (const lv of [1, 2, 3]) { const n = D[k].filter(a => a.s === lv && w(a) > 0).length; if (n < 8) (short[k + lv] = short[k + lv] || []).push(`${c.n}(${n})`); } });
  for (const id in short) console.log(`提示：${id} 能配的词条少于 8 条的核心能力 ${short[id].length} 个，例如 ${short[id].slice(0, 6).join('、')}`);
  console.log(bad ? `共 ${bad} 处问题` : '标签检查通过 ✓');
  process.exit(bad ? 1 : 0);
} else if (cmd === 'sample') {
  const L = load(), n = +process.argv[3] || 20, ft = process.argv[4] != null ? +process.argv[4] : null;
  for (let i = 0; i < n; i++) {
    const c = L.gen(L.key64('cmp|' + Date.now() + '|' + i), L.VN, ft);
    console.log(`\n[${c.t}阶 ${c.th}] ${c.core.n}（${c.core.k || ''}）：${c.core.x}\n  条件：${c.trig || '无'}\n  代价：${c.cost || '无'}${c.boosts.map(b => '\n  强化：' + b).join('')}${c.quirk ? '\n  特效：' + c.quirk : ''}`);
  }
} else {
  console.log('用法：node tools/compat.js check | sample [张数] [阶] | suggest');
}

// 载入页面的生成逻辑（和 tools/version.js 一样的做法）
function load() {
  global.window = {}; global.localStorage = {getItem: () => null, setItem() {}}; global.matchMedia = () => ({matches: false}); global.document = {getElementById: () => null};
  for (const f of ['powers.js', 'people.js', 'versions.js']) eval(fs.readFileSync(path.join(ROOT, f), 'utf8'));
  const h = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), a = h.indexOf('const D = window.POWERS'), b = h.indexOf('/* ================= 语言');
  return new Function(h.slice(a, b) + '; return {gen, cmW, key64, VN: VERS.length + 1};')();
}
