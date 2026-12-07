#!/usr/bin/env node
// 致敬出处登记表工具。登记表在 tools/homage.txt，只给维护者看，页面不加载，玩家看不到。
//   node tools/homage.js             检查登记表里每一条都能在 powers.js 里唯一找到，并按作品统计
//   node tools/homage.js <作品名>     列出这部作品收录的所有条目（作品名写一部分也行）
//   node tools/homage.js find <文字>  查某个能力或词条致敬的是哪部作品
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), FILE = path.join(__dirname, 'homage.txt');

global.window = {};
eval(fs.readFileSync(path.join(ROOT, 'powers.js'), 'utf8'));
const D = window.POWERS;
// 种类 → [段名, 每条的显示文字, 用来匹配的文字]
const KINDS = {
  核心: ['cores', c => `${c.t}阶 ${c.n}：${c.x}`, c => [c.n], true],
  条件: ['trig', a => a.v.join(' ~ '), a => a.v],
  代价: ['cost', a => a.v.join(' ~ '), a => a.v],
  强化: ['boost', a => a.v.join(' ~ '), a => a.v],
  特效: ['quirk', a => a.v.join(' ~ '), a => a.v],
  异象: ['omens', o => o, o => [o]],
  故事: ['moments', m => m.t, m => [m.t]],
};

// 读登记表：「## 作品」开一段，「种类: 条目|条目」登记条目，# 开头是注释
const works = [], errs = [];
fs.readFileSync(FILE, 'utf8').split('\n').forEach((raw, i) => {
  const l = raw.trim();
  if (!l || (l.startsWith('#') && !l.startsWith('##'))) return;
  if (l.startsWith('##')) { works.push({name: l.slice(2).trim(), items: []}); return; }
  const m = l.match(/^(\S+?)\s*[:：]\s*(.*)$/);
  if (!m || !KINDS[m[1]] || !works.length) { errs.push(`第 ${i + 1} 行看不懂：${l}`); return; }
  const [sec, , keys, exact] = KINDS[m[1]];
  for (const q of m[2].split('|').map(s => s.trim()).filter(Boolean)) {
    const hit = [];
    D[sec].forEach((e, j) => { if (keys(e).some(k => exact ? k === q : k.includes(q))) hit.push(j); });
    if (hit.length !== 1) errs.push(`第 ${i + 1} 行「${m[1]}: ${q}」${hit.length ? `匹配到 ${hit.length} 条，请多写几个字` : '在 powers.js 里找不到'}`);
    else works[works.length - 1].items.push({kind: m[1], sec, i: hit[0], q});
  }
});
const show = it => `  ${it.kind} #${it.i}  ${KINDS[it.kind][1](D[it.sec][it.i])}`;

const [cmd, arg] = process.argv.slice(2);
if (cmd === 'find') {
  const rows = [];
  for (const w of works) for (const it of w.items) if (KINDS[it.kind][2](D[it.sec][it.i]).some(k => k.includes(arg))) rows.push(`${w.name}\n${show(it)}`);
  console.log(rows.length ? rows.join('\n') : `登记表里没有包含「${arg}」的条目。`);
} else if (cmd) {
  const ws = works.filter(w => w.name.includes(cmd));
  if (!ws.length) console.log(`登记表里没有名字包含「${cmd}」的作品。`);
  for (const w of ws) console.log(`## ${w.name}（${w.items.length} 条）\n` + w.items.map(show).join('\n'));
} else {
  // 同一条登记在多部作品下也允许（比如同时致敬两部），这里只提示
  const seen = {};
  for (const w of works) for (const it of w.items) (seen[it.sec + it.i] = seen[it.sec + it.i] || []).push(w.name);
  const dup = Object.entries(seen).filter(([, v]) => v.length > 1);
  const by = k => works.reduce((n, w) => n + w.items.filter(it => it.kind === k).length, 0);
  console.log(`登记了 ${works.length} 部作品，共 ${works.reduce((n, w) => n + w.items.length, 0)} 条：` + Object.keys(KINDS).map(k => `${k} ${by(k)}`).join('，'));
  const cnt = {};
  for (const w of works) for (const it of w.items) if (it.kind === '核心') cnt[D.cores[it.i].t] = (cnt[D.cores[it.i].t] || 0) + 1;
  console.log('核心能力按阶：' + [0, 1, 2, 3, 4, 5].map(t => `${t}阶 ${cnt[t] || 0}`).join('，'));
  console.log(works.map(w => `${w.name} ${w.items.length}`).join('，'));
  if (dup.length) console.log('同时登记在多部作品下：' + dup.map(([k, v]) => `${k}（${v.join('、')}）`).join('；'));
  if (errs.length) { console.log('\n有问题的条目：\n' + errs.join('\n')); process.exit(1); }
  console.log('全部条目都找到了 ✓');
}
