# 先问发起人 / Ask the organizer first

For a new custom project, start in chat before using search tools. Use the language of the user's request. The organizer may be creating a survey for a client, a subsidiary, a different market or an entirely new brand. Never assume the user's employer is the subject. Do not use memory, account metadata, prior projects or demo brands as an answer.

## 首轮消息

> 这次想为哪家公司或品牌做设计偏好测试？
>
> 1. 公司或品牌叫什么？
> 2. 这次参考哪个官网？可以直接贴网址，也可以回复「帮我查找」或「暂无官网」。
> 3. 主要想测哪些设计？可多选，例如公司介绍 PPT、产品介绍、海报、社媒、网页或全部。
>
> 如果有指定市场、品牌手册或必须使用的颜色和字体，也可以一起告诉我。

## English opener

> Which company or brand is this survey for?
>
> 1. What is the company or brand name?
> 2. Which website should we use? Paste a link, say “find it for me” or “no website”.
> 3. What should we compare? Pick any mix of corporate decks, product presentations, posters, social posts, websites or all formats.
>
> You can also include the target market, a brand guide or required colors and fonts.

## Decision rules

- Ask once for the missing items in one short message, then wait. Do not search when only a name is available and the person has not chosen a website path. No answer does not mean “look it up”. Use direct current-project statements as answers, including a URL unambiguously supplied as the project site. If the only input is a link ask for the target brand or permission to identify it from that site. Never require a personal name, role, employer email, account or password.
- If the user specifies an official URL, normalize the scheme and remove tracking before saving it. Use intake.mode provided and set intake.selectedUrl to the exact normalized site including the trailing slash for a bare domain. Check public ownership and region. If there is a mismatch, a redirect to a different brand, or multiple supplied sites without a clear choice, ask which site to use. Do not silently switch.
- If the user asks for discovery, use mode lookup. Search only for public ownership and market evidence. Ask for industry, region or a product only when needed to distinguish namesakes. Show one to three verified candidate links with concise reasons, plus an option to provide another. Ask the organizer which to use even for one result. Until chosen use mode candidate, never sample styles or start survey production. After explicit selection use mode confirmed and set selectedUrl to that exact URL. If the target changes clear earlier approvals and observations.
- If no site is available, use mode none. Do not look one up. Ask industry and whichever of a manual, existing designs, required color/font, or an explicitly unbranded study suits the organizer. Use identity.primary and source guide or brief for supplied brand evidence. When running without brand data omit identity and supply unbrandedReason. Do not invent a URL, measured font or brand color. An inaccessible URL is not permission to search for a replacement.
- When formats are omitted use all nine if a general test was requested, otherwise respect the specified scope. Offer 40 questions and private organizer-only results by default. Infer industry from the verified site if omitted and ask about genuine ambiguity. Never force the organizer to know typeface names or color codes.
- Check the state with node scripts/intake.cjs PRIVATE/brief.json. The stages are ask, search, confirm, resolve and ready. Only ready permits research on the selected brand and building the customized survey. The tool validates the recorded decision. It cannot establish consent on its own. Never fabricate an answer to pass it. Keep intake metadata in the private brief only. The respondent HTML begins with the visual survey.
- For a demo, analysis of a completed survey, a profile update or a request about the software itself, skip new-project intake. For an existing project with a verified scope continue directly. If migrating an old brief, recover the selected site from current-project evidence or ask for confirmation once.
