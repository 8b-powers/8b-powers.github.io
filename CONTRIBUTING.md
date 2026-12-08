# 参与贡献 · Contributing

**简体中文** · [English](#english)

谢谢你愿意为八十亿种超能力花时间。这个游戏最欢迎的贡献是**新内容**：新的超能力、条件、代价、强化、特效、异象和觉醒契机。

## 两种投稿方式

- **不会用 GitHub**：[开一个能力投稿 issue](https://github.com/8b-powers/8b-powers.github.io/issues/new?template=power.yml)，把点子写进表格就行，格式、等级和翻译由维护者来补。
- **会用 GitHub**：按下面的步骤直接改文件、提 PR，合并得更快，也会出现在贡献者列表里。

## 收哪些 PR

- **新内容**：核心能力、条件、代价、强化、特效、异象、觉醒契机，以及新的国家、城市和名字。
- **翻译改进**：译得不准、不自然、漏了梗，都欢迎改。
- **bug 修复**：显示错位、手机适配、动画卡住、错别字……

不收：

- **真实人物的彩蛋**，包括在世和已故的名人。
- **改变抽卡概率、稀有度规则或生成逻辑的 PR**。这些会改变所有人的觉醒码和页面上的概率公示，拿不准可以先开 issue 问。

### 为什么内容只能追加

每张卡都由觉醒码算出来，觉醒码要永远有效：今天分享出去的链接，一年后打开还得是同一张卡。所以已有的内容一个字段都不能动，新内容只能接在列表末尾，等维护者发布新版本后才会被抽到。规则：

- `powers.js` 和 `people.js` 里，新条目一律加在对应列表的**末尾**。
- 已有条目不能删、不能调换顺序；阶、主题、六维、修正串、权重、词条等级不能改。改错字、润色文字可以。
- 想下架一个核心能力，在阶后面写 `~版本号`，比如 `2~6|…` 表示从版本 6 起不再抽到。
- **不要运行 `node tools/version.js new`**。新版本由维护者合并后统一发布。

## 提交新内容的步骤

### 1. Fork 并下载

在 GitHub 上点 Fork，然后：

```bash
git clone https://github.com/<你的用户名>/8b-powers.github.io.git
cd 8b-powers.github.io
```

需要装 [Node.js](https://nodejs.org)（18 以上），用来跑检查工具。不用装任何依赖。

### 2. 查重

写之前先查一下有没有重复：

```bash
node tools/homage.js 鬼灭          # 列出某部作品已经收录的条目（作品名写一部分也行）
node tools/homage.js find 呼吸      # 查某个能力或词条致敬的是哪部作品
```

也可以直接在 `powers.js` 里搜关键词。

### 3. 写内容

全部在 `powers.js` 里，加在对应列表的末尾。每种内容一行，用 `|` 分隔：

| 列表 | 格式 | 例子 |
|---|---|---|
| `cores` 核心能力 | `阶\|主题\|能力名\|描述\|六维\|标签` | `1\|物\|眼镜修复\|你能把一副摔坏的眼镜修得完好如初，只限眼镜。\|EBDEAD\|-` |
| `trig` 条件 | `等级\|主题\|写法\|\|标签` | `1\|*\|只在你围着那条红围巾的时候生效\|\|-` |
| `cost` 代价 | `等级\|主题\|写法\|\|标签` | `1\|*\|每次使用后，你都会掉一根头发\|\|a` |
| `boost` 强化 | `等级\|主题\|写法\|\|标签` | `2\|*\|吃饱了肉之后，效果翻倍\|\|-` |
| `quirk` 特效 | `等级\|主题\|写法\|\|标签` | `1\|*\|发动时，你会高高跳起，大喊一声"呀呼！"\|\|-` |
| `omens` 异象 | `'等级\|文字',` | `'3\|觉醒那天，月亮上浮现出一只布满波纹的眼睛。',` |
| `moments` 觉醒契机 | `'年龄段\|文字',` 或 `'文字',` | `'10-10\|你十岁生日的早上',` |

- **阶**（0-5）大致对应强度：零阶是有天分的普通人也做得到的小本事，一阶是生活里的小便利，五阶是改写世界的级别。
- **主题**是 `powers.js` 开头 `themes` 里的一个字，比如 `时`（时间系）、`火`（火焰系）。词条写 `*` 表示通用，也可以写几个主题，用逗号隔开。
- **六维**依次是破坏力、速度、射程、持续力、精密度、成长性，每项 S A B C D E 之一，要和描述相符。
- **等级**（1-3）：条件 1 宽松 / 2 一般 / 3 苛刻；代价 1 轻微 / 2 一般 / 3 沉重；强化 1 鸡肋 / 2 实用 / 3 强力；特效和异象 1 没面子 / 2 普通 / 3 帅。等级会影响稀有度，请按实际感觉填，不要为了让卡更稀有而虚标。
- **负面能力**：写的是负面作用大于正面作用、而且一直生效、关不掉的能力（比如"方圆一公里的蚊子都只咬你"），就把能力名加到 `powers.js` 里 `neg` 名单的末尾。这类能力不会配条件和代价，否则一个条件就能把诅咒关掉。
- 一个词条可以有几种说法，用 `~` 隔开，抽到时随机选一种。
- **标签**（最后一栏）决定词条能配哪些核心能力，比如"每次使用后……"的代价标 `a`，就不会配给一直生效的能力。没有标签写 `-`。写完运行 `node tools/compat.js suggest` 看推荐的标签，标签的含义见 `powers.js` 开头的注释。拿不准就写 `-`，维护者会补。
- **觉醒契机**会被填进"你第一次发现这个能力，是在{契机}。"这样的句子里，所以要写成时间短语，比如"……的时候""……的那天"。只适合某个年龄的，在开头写年龄段，比如 `6-12|`、`55-|`。
- 文字里不要用单引号 `'` 和反引号。

更完整的说明见 `powers.js` 开头的注释。

### 4. 致敬内容：忠于原作，登记出处

- **忠于原作**：不用原作名和角色名，靠描述让人认出来；能力本身不要削弱或改动。想做弱化版或搞笑版，另写一条放在低阶。招式名、地名可以用。
- **登记出处**：在 `tools/homage.txt` 里，找到作品那一段（没有就在末尾新开一段 `## 作品名`），写上 `种类: 条目`，比如：

  ```text
  ## 鬼灭之刃
  核心: 木箱体质
  条件: 只在你戴着狐狸面具的时候生效
  ```

  核心能力写能力名，其他写文字里独一无二的一段。登记表只给维护者看，页面不加载，玩家看不到。

### 5. 翻译（会哪种写哪种）

- 译文在 `i18n/en.js`、`i18n/ja.js`、`i18n/ko.js`，每段一行对应原文一条，顺序完全一致。新内容就在对应段的**末尾**补一行。
- 核心能力写成 `名字|描述`；觉醒契机的英文和韩文写成 `过去时~将来时`，因为同一个契机也会用在"将会觉醒"的句子里。
- 不会某种语言就留一个空行，页面会显示简体中文原文，维护者会补。
- `i18n/zh-TW.js` 不要手改，运行 `node tools/i18n.js tw` 重新生成。

### 6. 检查

```bash
node tools/version.js check   # 旧觉醒码的结果没有变
node tools/i18n.js tw         # 重新生成繁体中文
node tools/i18n.js check      # 译文和原文对齐
node tools/homage.js          # 出处登记表里每一条都找得到
node tools/compat.js check    # 每条都有搭配标签，致敬词条的作品号和登记表一致
```

五条都通过再提交。GitHub Actions 会在 PR 上自动跑同样的检查。

### 7. 本地看一眼（可选）

在仓库根目录运行 `python -m http.server`，打开 <http://localhost:8000>。注意：新内容要等发布新版本后才会被抽到，本地看不到是正常的。

### 8. 提 PR

```bash
git add -A
git commit -m "新增：鬼灭之刃 3 条"
git push
```

然后在 GitHub 上开 PR，说明加了什么、致敬的是哪些作品。合并后，维护者会在下一次发布新版本时把它放进卡池。

---

## English

Thanks for spending time on 8 Billion Superpowers. The contributions we want most are **new content**: superpowers, triggers, costs, boosts, effects, omens, and awakening moments.

### Two ways to contribute

- **Not a GitHub user?** [Open a power submission issue](https://github.com/8b-powers/8b-powers.github.io/issues/new?template=power.yml) and describe your idea. The maintainer handles the format, grades, and translations.
- **Comfortable with GitHub?** Follow the steps below and open a PR. It gets merged faster, and you show up as a contributor.

### PRs we accept

- **New content**: core powers, triggers, costs, boosts, effects, omens, awakening moments, plus countries, cities, and names.
- **Translation fixes**: anything inaccurate, unnatural, or missing a joke.
- **Bug fixes**: layout glitches, phone issues, stuck animations, typos…

We don't accept:

- **Easter eggs about real people**, living or dead.
- **Changes to odds, rarity rules, or generation logic.** They would change everyone's awakening codes and the published drop rates. Open an issue first if unsure.

#### Why content is append-only

Every card is computed from its awakening code, and codes must stay valid forever: a link shared today has to open the same card a year from now. So existing content can't change at all, and new content goes at the end of each list. It joins the card pool when the maintainer releases a new version.

- Add new entries to the **end** of the relevant list in `powers.js` / `people.js`.
- Never delete or reorder existing entries, or change their tier, theme, stats, modifiers, weights, or grades. Fixing typos and polishing text is fine.
- To retire a core power, add `~version` after its tier, e.g. `2~6|…` stops it from being drawn from version 6 on.
- **Don't run `node tools/version.js new`**; the maintainer releases versions after merging.

### Steps for adding content

1. **Fork and clone.**

   ```bash
   git clone https://github.com/<your-username>/8b-powers.github.io.git
   cd 8b-powers.github.io
   ```

   You need [Node.js](https://nodejs.org) 18+ for the check tools. There are no dependencies to install.

2. **Check for duplicates.** `node tools/homage.js <work>` lists what a work already has; `node tools/homage.js find <text>` shows which work an entry pays homage to. You can also search `powers.js`.

3. **Write the content** at the end of the right list in `powers.js`, one entry per line, fields separated by `|`:

   | List | Format | Example |
   |---|---|---|
   | `cores` | `tier\|theme\|name\|description\|stats\|tags` | `1\|物\|眼镜修复\|你能把一副摔坏的眼镜修得完好如初，只限眼镜。\|EBDEAD\|-` |
   | `trig` triggers | `grade\|theme\|text\|\|tags` | `1\|*\|只在你围着那条红围巾的时候生效\|\|-` |
   | `cost` costs | `grade\|theme\|text\|\|tags` | `1\|*\|每次使用后，你都会掉一根头发\|\|a` |
   | `boost` boosts | `grade\|theme\|text\|\|tags` | `2\|*\|吃饱了肉之后，效果翻倍\|\|-` |
   | `quirk` effects | `grade\|theme\|text\|\|tags` | `1\|*\|发动时，你会高高跳起，大喊一声"呀呼！"\|\|-` |
   | `omens` | `'grade\|text',` | `'3\|觉醒那天，月亮上浮现出一只布满波纹的眼睛。',` |
   | `moments` | `'ages\|text',` or `'text',` | `'10-10\|你十岁生日的早上',` |

   - **Tier** (0-5): 0 is a knack a gifted ordinary person could have, 1 is a small everyday convenience, 5 rewrites the world.
   - **Theme** is one character from `themes` at the top of `powers.js`, e.g. `时` (time) or `火` (fire). Use `*` for traits that fit any theme, or list several separated by commas.
   - **Stats** are Power, Speed, Range, Stamina, Precision, Potential, each one of S A B C D E, matching the description.
   - **Grade** (1-3): triggers 1 easy / 2 normal / 3 harsh; costs 1 light / 2 normal / 3 heavy; boosts 1 weak / 2 useful / 3 strong; effects and omens 1 lame / 2 normal / 3 cool. Grades feed into rarity, so grade honestly.
   - **Negative powers**: if the downside outweighs the upside and it's always on (e.g. "every mosquito within a kilometer bites only you"), also add its name to the end of the `neg` list in `powers.js`. These powers never get a trigger or cost, since a trigger would let you switch the curse off.
   - Separate alternative wordings with `~`; one is picked at random.
   - **Tags** (last field) decide which core powers an entry can pair with; e.g. a cost that says "after each use…" is tagged `a` so it never lands on an always-on power. Write `-` for no tags. Run `node tools/compat.js suggest` for suggestions; the tags are explained at the top of `powers.js`. If unsure, write `-` and the maintainer will fix it.
   - **Moments** fill in sentences like "You first discovered this power {moment}", so write them as time phrases. Put an age range in front if only some ages fit, e.g. `6-12|` or `55-|`.
   - Don't use single quotes `'` or backticks in the text.

   The source text is Chinese. If you don't write Chinese, open an issue with your idea in English instead.

4. **Homage entries: stay faithful, record the source.** Don't use the original names of works or characters; let the description make it recognizable. Don't weaken or change the original power; joke or weakened versions go in as separate, lower-tier entries. Move names and place names are fine. Record each homage entry in `tools/homage.txt` under its work (`## Work`, then `kind: entry`). The registry is for maintainers only; the page never loads it.

5. **Translate what you can.** Add a line at the **end** of the matching section in `i18n/en.js`, `i18n/ja.js`, `i18n/ko.js`. Core powers are `name|description`; English and Korean moments are `past~future`, because the same moment is also used in "will awaken" sentences. Leave a blank line for any language you can't do. Never edit `i18n/zh-TW.js` by hand; run `node tools/i18n.js tw`.

6. **Run the checks.**

   ```bash
   node tools/version.js check
   node tools/i18n.js tw
   node tools/i18n.js check
   node tools/homage.js
   node tools/compat.js check
   ```

   GitHub Actions runs the same checks on every PR.

7. **Preview (optional).** Run `python -m http.server` in the repository root and open <http://localhost:8000>. New content won't be drawn until a new version is released, so not seeing it locally is expected.

8. **Open a PR** saying what you added and which works it pays homage to. After merging, the maintainer adds it to the card pool with the next version.
