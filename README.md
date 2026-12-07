<h1 align="center">八十亿种超能力</h1>

<p align="center">
  <b>简体中文</b> · <a href="README.en.md">English</a>
</p>

<p align="center">
  按住法阵，从地球上的 80 亿人里随机召唤一位，看 TA 觉醒了什么超能力。<br>
  <a href="https://8b-powers.github.io"><b>▶ 在浏览器里玩：8b-powers.github.io</b></a><br>
  <sub>支持 简体中文 / 繁體中文 / English / 日本語 / 한국어，右上角切换</sub>
</p>

<p align="center">
  <img src="media/screenshot.png" width="720" alt="游戏截图：左边是一位地球居民的档案，右边是一张传说级能力卡「以伤还伤」">
</p>

## 玩法

- **随机地球人**：按住法阵，召唤一位真实分布的地球人（国家、年龄、名字都按人口比例抽），揭晓 TA 的能力卡。
- **查看我的能力**：写下一个名字，同一个名字在任何设备上抽到的都是同一张卡。
- **觉醒码**：每张卡都有一个觉醒码，比如 `HD29`。输入觉醒码就能召唤那张卡；点「复制分享」会附上一个链接，朋友点开就能直接召唤。
- **保存图片**：把卡面、六维和稀有度存成一张竖版图片，底部的二维码扫一下就能召唤这张卡。朋友从分享链接召唤出卡之后，会看到「测测我的能力」按钮。

每张卡由一个核心能力加上随机的条件、代价、强化、特效和异象组成，再配上六维评级和一段觉醒故事：

- 1534 个核心能力，从零阶到五阶，从「你摸过的饭菜永远保持刚出锅的温度」到「你可以决定这个世界是不是只是一场梦」，其中不少致敬了动画、漫画、游戏和小说里的经典能力
- 16 种能力主题，每种主题的封印、粒子、开封音效都不一样
- 稀有度从普通到奇迹共六档，越稀有，召唤演出越长
- 稀有度由这张卡的「1 in N」和能力阶级共同决定：条件越宽松、代价越轻、强化越强、特效和异象越帅，就越稀有
- 越强的能力，通常条件越苛刻、代价越沉重；能力很强却几乎没有限制的卡，会格外稀有
- 召唤记录和收集册存在本地：收集册记下抽到过的每个核心能力和词条，按阶、按种类显示进度；存档可以导出成文件，换设备时再导入
- 累计召唤 100 次后解锁十连召唤；神话和奇迹级别的卡，主要靠玩家之间互相分享觉醒码来收集

## 觉醒码为什么永远有效

觉醒码里带着版本号（`H` 或 `S` 后面那个字母）。`versions.js` 记下每个版本发布时各列表的长度和稀有度规则，解码时只用那个版本已有的内容、按那个版本的规则生成。所以以后再加多少能力，旧觉醒码抽出来的卡都不会变。

代价是内容只能在列表末尾追加，已有条目不能删、不能调换顺序。`tools/version.js check` 会核对每个已发布版本的结果，提交时由 GitHub Actions 自动检查。

## 文件

| 文件 | 内容 |
|---|---|
| `index.html` | 页面、样式和全部游戏逻辑（生成、召唤演出、封印、像素绘制、音效） |
| `powers.js` | 能力词库：核心能力、条件、代价、强化、特效、异象、觉醒故事 |
| `people.js` | 地球人数据：各国人口、城市、名字和姓氏 |
| `versions.js` | 已发布版本的记录（由 `tools/version.js new` 生成，不要手改） |
| `i18n/` | 各语言译文，按原文顺序逐行对应；`zh-TW.js` 由简体自动生成 |
| `tools/version.js` | 觉醒码版本工具 |
| `tools/i18n.js` | 多语言工具：检查对齐、生成繁体、导出原文 |
| `tools/opencc/` | 简繁转换用的 OpenCC 词典 |
| `media/` | README 截图和链接分享卡片 `og.png` |

## 本地运行与工具

直接双击 `index.html` 就能玩；也可以在仓库根目录运行 `python -m http.server`，打开 <http://localhost:8000>。

```bash
node tools/version.js check   # 旧觉醒码的结果有没有变（发布前必跑）
node tools/version.js new     # 把当前内容定为一个新版本
node tools/i18n.js check      # 各语言译文是否和原文对齐、缺哪些
node tools/i18n.js tw         # 由简体重新生成繁体中文
```

想加能力、改错字、改翻译，请先看 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 致谢与许可

- 画面、动画和音效都由 Claude Code 写程序生成，没有图片和音频素材。
- 许多能力致敬了其他作品，只描述能力本身，不使用原作名称；相关作品的版权归原作者所有。本作是非商业的同人小游戏。
- 代码（`index.html`、`tools/`）以 [MIT](LICENSE) 许可开源。
- 能力、人物、故事等文本内容和各语言译文（`powers.js`、`people.js`、`i18n/`、`media/`）以 [CC BY-NC-SA 4.0](LICENSE-CONTENT.md) 许可发布：可以转载和改编，但要署名、不能商用、改编后以相同许可发布。
- 像素字体：[缝合像素字体 Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font)，SIL Open Font License 1.1，经 [Fontsource](https://fontsource.org) 由 jsDelivr 加载。
- 简繁转换词典来自 [OpenCC](https://github.com/BYVoid/OpenCC)，Apache License 2.0。
