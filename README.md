# Design DNA · 视觉设计方向调研

用真实行业案例和原创对照稿制作离线问卷，把负责人的评价转换为设计、审查和修订指引。  
Turn industry references and controlled visual studies into a private, reusable design profile.

## 发起人首次使用 / Organizer intake

新建项目先在对话里问发起人，不要求任何历史记忆。先回答目标品牌、官网和用途。可直接提供官网、选择代查并确认候选项，或在没有官网时使用品牌资料。已经在本次需求中说明的信息不用再填。负责人收到的问卷从设计题开始。详见[首次询问](skills/design-dna/references/intake.md)。

Start a new project in chat with the target brand, website choice and intended formats. Ask before looking up a missing site. Confirm every inferred domain. No prior memory is required. The intake stays out of the respondent survey. Existing custom briefs need the organizer's original website decision when migrated. Demos and analysis of existing results are unchanged.

```sh
node skills/design-dna/scripts/intake.cjs
node tests/intake.cjs
```

## 官网与品牌出题 / Brand-aware studies

先确认官网，采集主页、简介、产品页面的可见样式。使用 [品牌采样说明](skills/design-dna/references/brand.md) 的格式，将网站观察、品牌规范和本次指定内容分别输入。出题时保留主色，改变用量、辅助色和标题层级。查看 [虚构配置](examples/dental/brand.json)。以下命令从项目根目录生成演示。

The host assistant finds and inspects the public site. The generator ranks observed styles, applies explicit overrides and builds offline comparisons. The included brand fixture is synthetic. Only supply licensed media and fonts.

```sh
node skills/design-dna/scripts/build.cjs examples/dental/brand.json brand-survey.html visible
node tests/brand.cjs
```

## 快速开始 / Quick start

把 `skills/design-dna` 整个目录复制到支持 SKILL.md 的工具所使用的个人技能目录，或直接让有文件访问能力的助手阅读其中的 SKILL.md。保留 assets、scripts、references。需要 Node.js 18 或更新版本，无需 npm 安装。  
Copy the entire skill directory into a compatible host's personal skill directory or ask a file-capable assistant to follow SKILL.md. Keep its sibling directories intact. The generator uses Node.js 18+ and no external packages.

> 使用 design-dna 给一家医疗器械公司制作 40 题中英文调研，面向海外经销商，测试公司介绍、产品介绍、海报和官网。先查行业领先品牌并核验出处。只有发起人看报告。

> Use design-dna to research my industry and build a bilingual 40-question offline survey for a corporate deck, website, product launch and event poster. Keep results organizer-only.

在项目根目录运行命令试用纯原创几何样例。所有输出都必须使用新名称。  
From the project root try the original abstract demo. Choose fresh output names.

```sh
node skills/design-dna/scripts/build.cjs example.json survey.html visible
node skills/design-dna/scripts/build.cjs examples/dental/brief.json dental.html visible
node tests/check.cjs
```

用现代浏览器下载并打开 HTML，点击「查看模拟报告」或答题。按钮数字对应键盘，点击图片放大。部分预览器会限制脚本或下载，请使用浏览器打开本地副本。英文开关只切换界面和结果，不会翻译图片里的文案。  
Open the downloaded HTML in a modern browser. Try Sample report, or complete the questions. Number keys match buttons. Select artwork to zoom. The language toggle preserves artwork copy. Browser file storage varies. Stay in the same browser, finish and export before clearing data.

牙科演示的配图为 AI 生成，品牌为虚构示例。报告附四份公开参考资料的链接，没有嵌入这些企业的原图。  
The fictional dental demo uses AI-generated visuals and includes four external reading links in the report. No third-party artwork is bundled.

## 私有项目 / Private workflow

1. 由宿主 AI 联网检索、看图、判断来源与标签。离线脚本读取核验后的本地图片和配置。详见 [选材](skills/design-dna/references/research.md) 和 [配置](skills/design-dna/references/schema.md)。研究和生产阶段需要宿主具备相应工具。示例不包含第三方素材。  
   Research, licensed asset collection and tagging use the host assistant's browser and vision tools. The offline generator consumes a reviewed local brief. No external assets ship in this source tree.
2. 将 brief.json 和素材放在项目外的私有目录，以下命令中用实际路径替换 private。给受访者发送 respondent.html，自己保留 review.html。  
   Keep the brief and media outside the project. Share only respondent.html. The organizer option means only the organizer should see a report via a separate visible build.
3. 收到 JSON 后，将它导入 review.html 或执行分析命令。模拟报告不修改答卷。浏览器可下载一个独立 SKILL.md。命令行可生成包含审计数据和历史记录的专属目录。  
   Import exported JSON into review.html, or run analysis. The browser downloads a standalone skill. The CLI also writes an evidence log and profile history. Replace zh with en for English.
4. 将新的已确认修改意见限定到场景。保留原始版本。  
   Record confirmed, scoped feedback in a new version. Preserve the baseline.

```sh
node skills/design-dna/scripts/build.cjs private/brief.json private/respondent.html organizer
node skills/design-dna/scripts/build.cjs private/brief.json private/review.html visible
node skills/design-dna/scripts/analyze.cjs private/review.html private/answers.json private/v1 zh
node skills/design-dna/scripts/feedback.cjs private/v1 private/v2 "Poster" "Prefer a white background" "Approved review"
```

## 适用范围 / Limitations

- 默认 24 道评分、12 道 A/B 和 4 道综合题。可选 20、60 题。九种预设媒介和自定义图片场景。内置版式用于对照，正式包装和展台可替换成实物样稿。  
  Default split is 24 ratings, 12 pairs, 4 finals. Nine preset formats and custom scenes are supported. Supply faithful mockups for physical media. Templates are layout studies.
- 启用 organizer 只隐藏报告界面。离线文件无账号、加密或权限隔离。答卷与来源可读。多人使用同一设备前先导出并重置。不要把本地文件和个人资料提交到公共项目。  
  Organizer mode hides the report UI. Local data is readable. Export and reset between respondents on a shared device. Do not publish private assets, notes or profiles.
- [评分规则](skills/design-dna/references/interpretation.md) 是启发式约定，不能作为心理测评或因果证据。设计制作、检查和修改依赖实际运行平台提供的工具。  
  Scores are descriptive heuristics. Production, review and revision depend on the host's native tools. No cross-platform installation is guaranteed.
## 许可 / License

本项目采用 [MIT + No Claude 1.0](LICENSE)（LicenseRef-MITNC-1.0）。许可允许符合条件的使用者商用、修改和分发。第 2 条列出了对 Anthropic、Claude 及相关使用情形的限制。分发时请保留许可声明及相应限制。第三方参考资料由各自权利人授权。

This project is source-available under [MIT + No Claude 1.0](LICENSE). Commercial use, modification and redistribution are permitted subject to the notice and flow-down requirements and the exclusions in Section 2. Third-party reference materials remain subject to their own terms.

[License text source](https://github.com/the-shop/mitnc/blob/main/versions/MITNC-1.0/LICENSE)
