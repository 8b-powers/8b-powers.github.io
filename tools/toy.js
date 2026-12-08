#!/usr/bin/env node
/* 打包 B 站 Toy 版：node tools/toy.js [路径名]
   产出 toy-dist/（可直接选文件夹上传）和 toy.zip，两者都不进 git。
   和 GitHub 版的区别只有两处，都在打包时替换，源码不用改（像素字体本来就在 fonts/ 里，原样带上）：
   1. 分享链接的正式网址改成 https://www.bilibili.com/toy/<路径名>/
   2. 加载 B 站 Toy SDK，游戏里的 TOY 那段据此适配安全区、保存相册 */
const fs = require('fs'), path = require('path'), {execFileSync} = require('child_process');

const ROOT = path.join(__dirname, '..');
const SLUG = process.argv[2] || '8b-powers';
const OUT = path.join(ROOT, 'toy-dist'), ZIP = path.join(ROOT, 'toy.zip');
const SDK = 'https://s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js';

function swap(s, from, to, what) {
  const n = s.split(from).length - 1;
  if (n !== 1) throw new Error(`${what}：应出现 1 次，实际 ${n} 次。index.html 改过的话请同步改 tools/toy.js`);
  return s.replace(from, () => to);
}

(async () => {
  fs.rmSync(OUT, {recursive: true, force: true});
  fs.mkdirSync(path.join(OUT, 'fonts'), {recursive: true});
  fs.mkdirSync(path.join(OUT, 'i18n'));

  for (const f of fs.readdirSync(path.join(ROOT, 'fonts'))) fs.copyFileSync(path.join(ROOT, 'fonts', f), path.join(OUT, 'fonts', f));

  let h = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  h = swap(h, "const SITE_URL = 'https://8b-powers.github.io/';", `const SITE_URL = 'https://www.bilibili.com/toy/${SLUG}/';`, 'SITE_URL');
  h = swap(h, '<script src="powers.js"></script>', `<script src="${SDK}"></script>\n<script src="powers.js"></script>`, 'powers.js 脚本标签');
  if (/(src|href)="\/[^/]/.test(h)) throw new Error('index.html 里有以 / 开头的站点根路径，Toy 上会 404');
  if (/cdn\.jsdelivr|fonts\.googleapis/.test(h)) throw new Error('index.html 里还有外部字体 CDN，App 里不一定连得上');
  fs.writeFileSync(path.join(OUT, 'index.html'), h);

  for (const f of ['powers.js', 'people.js', 'versions.js', 'LICENSE-CONTENT.md']) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
  fs.copyFileSync(path.join(ROOT, 'LICENSE'), path.join(OUT, 'LICENSE.txt'));  // 平台只留白名单后缀，没有后缀的会被滤掉
  for (const f of fs.readdirSync(path.join(ROOT, 'i18n'))) if (f.endsWith('.js')) fs.copyFileSync(path.join(ROOT, 'i18n', f), path.join(OUT, 'i18n', f));

  fs.rmSync(ZIP, {force: true});
  execFileSync('zip', ['-qrX', ZIP, '.'], {cwd: OUT});
  let n = 0, bytes = 0;
  (function walk(d) { for (const e of fs.readdirSync(d, {withFileTypes: true})) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { n++; bytes += fs.statSync(p).size; } } })(OUT);
  console.log(`Toy 版已打包：${n} 个文件，${(bytes / 1048576).toFixed(1)} MB（zip ${(fs.statSync(ZIP).size / 1048576).toFixed(1)} MB）`);
  console.log(`分享网址：https://www.bilibili.com/toy/${SLUG}/`);
  console.log(`上传：${ZIP}`);
})().catch(e => { console.error(e.message); process.exit(1); });
