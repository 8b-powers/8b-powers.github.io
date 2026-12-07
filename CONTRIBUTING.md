# 参与贡献 · Contributing

**简体中文** · [English](#english)

谢谢你愿意为八十亿种超能力花时间。

## 收哪些 PR

- **bug 修复**：显示错位、手机适配、动画卡住、错别字……
- **翻译改进**：译得不准、不自然、漏了梗，都欢迎改。
- **新内容**：新的核心能力、条件、代价、强化、特效、异象、觉醒故事场景，以及新的国家、城市、名字。

不收：

- 真实人物的彩蛋（包括在世和已故的名人）。
- 改变抽卡概率、稀有度规则或生成逻辑的 PR。这些会影响所有人的觉醒码，拿不准可以先开 issue 问。

## 改内容前必须知道的规则

觉醒码要永远有效，所以内容只能**追加**：

- `powers.js` 和 `people.js` 里，新条目一律加在对应列表的**末尾**。
- 已有条目不能删、不能调换顺序；阶级、主题、六维、修正串、权重、词条等级不能改。改错字、润色文字可以。
- 想下架一个核心能力，在阶级后面写 `~版本号`，比如 `2~6|…` 表示从版本 6 起不再抽到。
- **不要运行 `node tools/version.js new`**。新版本由维护者在合并后统一发布；在那之前，新内容不会被抽到。

## 写新能力

格式见 `powers.js` 开头的注释。几条约定：

- **致敬能力要忠于原作**：可以不用原作的能力名，但能力本身不要削弱或改动；想做弱化版或搞笑版，另写一条放在低阶。
- **致敬内容要登记出处**：在 `tools/homage.txt` 里对应作品下写上能力名或词条文字（格式见文件开头），然后运行 `node tools/homage.js` 检查。登记表只给维护者看，页面不加载，玩家看不到。`node tools/homage.js 作品名` 可以列出某部作品已经收录了什么，写之前查一下能避免重复。
- 阶级大致对应强度：零阶是有天分的普通人也做得到的小本事或戏法，一阶是生活里的小便利，五阶是改写世界的级别。六维要和描述相符。
- 写之前先在文件里搜一下，避免和已有能力重复。
- 条件、代价、强化、特效、异象每条开头要标 1-3 级（含义见 `powers.js` 开头），等级会影响稀有度：条件越宽松、代价越轻、强化越强、特效和异象越帅，卡就越稀有。

## 翻译

- 译文在 `i18n/en.js`、`i18n/ja.js`、`i18n/ko.js`，每段一行对应原文一条，顺序完全一致。
- 加了新内容，最好在这三个文件对应段的末尾补上译文；不会某种语言就留一个空行，页面会显示简体中文原文。
- `i18n/zh-TW.js` 不要手改，运行 `node tools/i18n.js tw` 重新生成。台湾用词要修正，改 `tools/i18n.js` 里的 `TW_FIX`。
- 格式细节见 `tools/i18n.js` 开头的注释。

## 提交前

```bash
node tools/version.js check
node tools/i18n.js tw
node tools/i18n.js check
node tools/homage.js
```

四条都通过再提交。GitHub Actions 会在 PR 上自动跑同样的检查。

---

## English

Thanks for spending time on 8 Billion Superpowers.

**PRs we accept**: bug fixes, translation improvements, and new content (core powers, triggers, costs, boosts, effects, omens, story moments, countries, cities, names).

**We don't accept**: easter eggs about real people, or changes to odds, rarity rules, or generation logic (open an issue first if unsure).

**Append-only rules** (so awakening codes stay valid forever):

- Add new entries to the **end** of the relevant list in `powers.js` / `people.js`.
- Never delete or reorder existing entries, or change their tier, theme, stats, modifiers, weights, or grades. Fixing typos and polishing text is fine.
- **Don't run `node tools/version.js new`**; the maintainer releases versions after merging.

Triggers, costs, boosts, effects, and omens start with a grade from 1 to 3 (see the comments at the top of `powers.js`). Grades feed into rarity: easier triggers, lighter costs, stronger boosts, and cooler effects and omens make a card rarer.

**Homage powers** should stay faithful to the original power. Weakened or joke versions go in as separate, lower-tier entries. Record the source work of every homage entry in `tools/homage.txt` (format at the top of the file) and run `node tools/homage.js` to check it. The registry is for maintainers only; the page never loads it. Tiers run from 0 (a knack a gifted ordinary person could have, or a cantrip-level trick) through 1 (small everyday conveniences) up to 5 (rewriting the world).

**Translations** live in `i18n/en.js`, `i18n/ja.js`, `i18n/ko.js`, one line per source entry in the same order. Leave a blank line if you can't translate an entry. Never edit `i18n/zh-TW.js` by hand; run `node tools/i18n.js tw`.

**Before submitting**, run `node tools/version.js check`, `node tools/i18n.js tw`, `node tools/i18n.js check`, and `node tools/homage.js`. GitHub Actions runs the same checks on every PR.
