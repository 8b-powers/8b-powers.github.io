#!/usr/bin/env node
// 多语言工具
//   node tools/i18n.js check            检查 i18n/ 下每种语言和原文是否逐条对齐，列出缺的翻译
//   node tools/i18n.js tw               由简体中文原文自动生成 i18n/zh-TW.js（OpenCC 词典，简→繁→台湾用词）
//   node tools/i18n.js dump <段> [起] [止]  按编号打印原文，方便翻译。段：cores trig cost boost quirk omens frames framesF moments countries cities towns names ui
//   node tools/i18n.js build <语言> <目录>   把 <目录> 里带编号的翻译稿（见下）合成 i18n/<语言>.js
//
// 翻译文件格式（i18n/<语言>.js）：每段一个多行字符串，一行对应原文的一条，顺序和原文完全一致。
//   cores    名字|描述
//   trig cost boost quirk   写法一~写法二（写法数量可以和原文不同，不够时循环使用）
//   moments  过去时~将来时（将来时可省略；英文这类有时态的语言用，觉醒日还没到时用将来时）
//   cities   每个地区一行，城市用 ~ 分隔；towns 一行，用 ~ 分隔
//   names    每种名字风格 {f: 姓氏, g: 名字}，空格分隔、顺序和原文一致；姓氏男女形式不同时写 男/女；名字里的空格写成 _；- 表示沿用原文
//            可选 o（'fg' 姓在前 / 'gf' 名在前）和 sep（姓名之间的分隔符）覆盖默认
//   空行 = 这一条还没翻译，页面显示简体中文原文。
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), I18N = path.join(ROOT, 'i18n');

function load() {
  const w = {I18N: {}};
  global.window = w;
  for (const f of ['powers.js', 'people.js']) eval(fs.readFileSync(path.join(ROOT, f), 'utf8'));
  const h = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), a = h.indexOf('const ZH = {'), b = h.indexOf('\n};', a);
  const ZH = new Function('return ' + h.slice(a + 11, b + 2))();
  return {D: w.POWERS, PP: w.PEOPLE, ZH};
}
const SRC = load();
// 原文的各段，按翻译文件的格式排好
function source() {
  const {D, PP} = SRC;
  return {
    cores: D.cores.map(c => c.n + '|' + c.x),
    trig: D.trig.map(a => a.v.join('~')), cost: D.cost.map(a => a.v.join('~')), boost: D.boost.map(a => a.v.join('~')), quirk: D.quirk.map(a => a.v.join('~')),
    omens: D.omens, frames: D.frames, framesF: D.framesF, moments: D.moments.map(m => m.t),
    countries: PP.regions.map(r => r[0]), cities: PP.regions.map(r => r[3].join('~')), towns: [PP.towns.join('~')],
  };
}
const LINES = ['cores', 'trig', 'cost', 'boost', 'quirk', 'omens', 'frames', 'framesF', 'moments', 'countries', 'cities'];
const nameSrc = () => { const o = {}; for (const k in SRC.PP.names) { const n = SRC.PP.names[k]; o[k] = {f: n.f.map(x => x.m === x.f ? x.m : x.m + '/' + x.f), g: n.g.map(x => x.n)}; } return o; };

// 输出：多行字符串用模板字符串，逐行可读
const tl = s => '`\n' + s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '\n`';
function emit(code, o, note) {
  let out = `// ${note}\n(window.I18N = window.I18N || {})[${JSON.stringify(code)}] = {\n`;
  out += `ui: ${JSON.stringify(o.ui, null, 1)},\n`;
  out += `themes: ${JSON.stringify(o.themes)},\n`;
  for (const k of LINES) out += `${k}: ${tl(o[k].join('\n'))},\n`;
  out += `towns: ${JSON.stringify(o.towns)},\n`;
  out += 'names: {\n' + Object.entries(o.names).map(([k, n]) => `${k}: ${JSON.stringify(n)}`).join(',\n') + '\n},\n};\n';
  return out;
}
function readTr(code) {
  const w = {I18N: {}}; global.window = w;
  eval(fs.readFileSync(path.join(I18N, code + '.js'), 'utf8'));
  return w.I18N[code];
}
const lines = s => s ? s.replace(/^\n/, '').replace(/\n\s*$/, '').split('\n') : [];

/* ---------- 简 → 繁（台湾） ---------- */
function opencc() {
  const dir = path.join(__dirname, 'opencc');
  const dict = f => { const m = new Map(); let max = 1; for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) { const [k, v] = l.split('\t'); if (!k || !v) continue; m.set(k, v.split(' ')[0]); max = Math.max(max, [...k].length); } return {m, max}; };
  const conv = (s, ...ds) => { const ch = [...s]; let out = ''; for (let i = 0; i < ch.length;) { let hit = false; for (const d of ds) { for (let n = Math.min(d.max, ch.length - i); n >= 1; n--) { const k = ch.slice(i, i + n).join(''); if (d.m.has(k)) { out += d.m.get(k); i += n; hit = true; break; } } if (hit) break; } if (!hit) out += ch[i++]; } return out; };
  const sp = dict('STPhrases.txt'), sc = dict('STCharacters.txt'), tp = dict('TWPhrases.txt'), tv = dict('TWVariants.txt');
  return s => conv(conv(conv(s, sp, sc), tp), tv);
}
// 自动转换后再修正的词（台湾的习惯说法、转换器分错的词）
const TW_FIX = [['裏', '裡'], ['海里', '海裡'], ['卡里還', '卡裡還'], ['東西里', '東西裡'], ['冬眠鍾', '冬眠鐘'], ['游記', '遊記'], ['不松', '不鬆'], ['你係的', '你繫的'], ['賬號', '帳號']];

const cmd = process.argv[2];
if (cmd === 'tw') {
  const cv = opencc(), fix = s => TW_FIX.reduce((a, [x, y]) => a.split(x).join(y), cv(s));
  const deep = x => typeof x === 'string' ? fix(x) : Array.isArray(x) ? x.map(deep) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deep(v)])) : x;
  const S = source(), o = {ui: deep(SRC.ZH), themes: Object.fromEntries(Object.entries(SRC.D.themes).map(([k, t]) => [k, fix(t.n)])), towns: fix(S.towns[0])};
  o.ui.title = '八十億種超能力';
  for (const k of LINES) o[k] = S[k].map(fix);
  o.names = {}; const ns = nameSrc();
  for (const k in ns) o.names[k] = {f: ns[k].f.map(fix).join(' '), g: ns[k].g.map(fix).join(' ')};
  fs.mkdirSync(I18N, {recursive: true});
  fs.writeFileSync(path.join(I18N, 'zh-TW.js'), emit('zh-TW', o, '由 node tools/i18n.js tw 从简体中文自动生成，不要手改；要修正用词请改 tools/i18n.js 里的 TW_FIX'));
  console.log('已生成 i18n/zh-TW.js');
} else if (cmd === 'check') {
  const S = source(), ns = nameSrc(); let bad = 0;
  for (const f of fs.existsSync(I18N) ? fs.readdirSync(I18N).filter(f => f.endsWith('.js')) : []) {
    const code = f.slice(0, -3), t = readTr(code), rep = [];
    for (const k of LINES) {
      const L = lines(t[k]), miss = L.filter(x => !x.trim()).length + Math.max(0, S[k].length - L.length);
      if (L.length > S[k].length) { rep.push(`${k} 比原文多 ${L.length - S[k].length} 行（对不齐）`); bad++; }
      if (k === 'cores') L.forEach((l, i) => { if (l && l.split('|').length !== 2) { rep.push(`cores 第 ${i + 1} 行不是「名字|描述」`); bad++; } });
      if (miss) rep.push(`${k} 缺 ${miss} 条`);
    }
    if (!t.towns || t.towns.split('~').length !== S.towns[0].split('~').length) rep.push('towns 数量不对');
    for (const k in ns) {
      const n = t.names && t.names[k];
      if (!n) { rep.push(`名字风格 ${k} 未翻译`); continue; }
      const nf = n.f ? n.f.trim().split(/\s+/).length : 0, ng = n.g ? n.g.trim().split(/\s+/).length : 0;
      if (nf !== ns[k].f.length || ng !== ns[k].g.length) { rep.push(`名字风格 ${k}：姓 ${nf}/${ns[k].f.length}，名 ${ng}/${ns[k].g.length}（对不齐）`); bad++; }
    }
    const ui = t.ui || {}, mk = Object.keys(SRC.ZH).filter(k => !(k in ui) && SRC.ZH[k] != null);
    if (mk.length) rep.push('界面缺：' + mk.join(' '));
    const tk = Object.keys(SRC.ZH.titles).filter(k => !(ui.titles && k in ui.titles));
    if (tk.length) rep.push('称号缺：' + tk.join(' '));
    console.log(`${code}：${rep.length ? '\n  ' + rep.join('\n  ') : '完整 ✓'}`);
  }
  process.exit(bad ? 1 : 0);
} else if (cmd === 'dump') {
  const k = process.argv[3], a = +(process.argv[4] || 1), b = +(process.argv[5] || 1e9);
  if (k === 'names') { const ns = nameSrc(); for (const s in ns) console.log(`${s} [${SRC.PP.names[s].o}] f: ${ns[s].f.join(' ')}\n${s} g: ${ns[s].g.join(' ')}`); }
  else if (k === 'ui') console.log(JSON.stringify(SRC.ZH, null, 1));
  else { const S = source(); (S[k] || []).forEach((l, i) => { if (i + 1 >= a && i + 1 <= b) console.log(`${i + 1}|${l}`); }); }
} else if (cmd === 'build') {
  // <目录> 里：ui.json（含 themes、towns、names 字段）以及各段的 <段>.txt，每行「编号|译文」，编号从 1 开始，可以分多个文件 <段>.1.txt <段>.2.txt …
  const code = process.argv[3], dir = process.argv[4], S = source(), meta = JSON.parse(fs.readFileSync(path.join(dir, 'ui.json'), 'utf8'));
  const o = {ui: meta.ui, themes: meta.themes, towns: meta.towns, names: meta.names}; let bad = 0;
  for (const k of LINES) {
    const arr = new Array(S[k].length).fill('');
    for (const f of fs.readdirSync(dir).filter(f => f === k + '.txt' || (f.startsWith(k + '.') && /^\.\d+\.txt$/.test(f.slice(k.length)))).sort()) {
      for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
        if (!l.trim()) continue;
        const m = l.match(/^(\d+)\|(.*)$/); if (!m) { console.log(`${f}：看不懂这一行：${l}`); bad++; continue; }
        const i = +m[1] - 1; if (i < 0 || i >= arr.length) { console.log(`${f}：编号 ${m[1]} 超出范围`); bad++; continue; }
        if (arr[i]) { console.log(`${f}：编号 ${m[1]} 重复`); bad++; }
        arr[i] = m[2].trim();
      }
    }
    o[k] = arr;
  }
  fs.mkdirSync(I18N, {recursive: true});
  fs.writeFileSync(path.join(I18N, code + '.js'), emit(code, o, `${code} 翻译。一行对应原文一条，顺序和原文一致；以后原文末尾追加了内容，就在对应段的末尾追加译文。格式见 tools/i18n.js`));
  console.log(`已生成 i18n/${code}.js${bad ? `，有 ${bad} 个问题` : ''}`);
} else {
  console.log('用法：node tools/i18n.js check | tw | dump <段> [起] [止] | build <语言> <目录>');
}
