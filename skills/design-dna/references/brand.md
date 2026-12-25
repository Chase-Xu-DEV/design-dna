# Website first / 官网与品牌识别

## 1. Establish the correct site

Complete intake.md before research. Use the organizer's selected URL. Only when asked to find a site, look up the company, market and product name, compare the owner name and business on About / Contact / product pages, then ask the organizer to choose a candidate before further work. Distinguish subsidiaries, local distributors and language-specific sites. Do not send private names or creative briefs to search. If the selected site appears inconsistent with the brief, clarify the market and brand. Keep the clean URL. When there is no site, skip page sampling and use the supplied guide or explicitly chosen unbranded path. A deliberately unbranded study must carry unbrandedReason.

## 2. Collect rendered observations

Use the host's authorized browsing and read-only visual inspection tools. Read the homepage, one about page and one relevant product or service page on the selected origin. Wait for rendering. Compare visible heading, body, button, link, navigation and metric styles. On hosts with computed style access use the read-only sampleVisibleStyles function in scripts/website.cjs as the collection recipe. Do not ask the user to paste scripts on the website. Use only supported host capabilities. One record per page, aggregate visible typography and colors, no personal data, cookies, raw page text or code. Save them as observations in the private brief. Flat input for the optional standalone ranking command uses pages instead of observations.

Use `node scripts/website.cjs private/pages.json private/candidates.json` to inspect rankings. The builder runs the same logic. Raw samples may use opaque rgb() or full hex. Neutral text and nearly white backgrounds are excluded from accent ranking. Repeated pages take priority, then colored button backgrounds and headings. Review the top choices visually, accounting for temporary campaigns, cookie UI, red errors and sub-brand themes. Compare CSS families with actually available fonts. A CSS alias is not evidence of a license or a full brand standard. If blocked, use supplied evidence or explicitly record a proposal. Never guess measured values from screenshots or assign a font name from resemblance alone.

## 3. Example private brief fields

Merge these into a project with reviewed topics, images and a company. The following site and data are fictional.

```json
{
 "website":"https://example.org/",
 "observations":[{"url":"https://example.org/","styles":[
  {"role":"button","font":"Arial","bg":"rgb(9, 101, 90)","fg":"#FFFFFF","count":3},
  {"role":"heading","font":"Arial","fg":"#164864","size":36,"weight":700,"count":4},
  {"role":"body","font":"Arial","fg":"#333333","count":8}
 ]}],
 "identity":{"primary":"#0C705D","source":"brief","heading":"Arial","body":"Arial"},
 "sceneTopics":{"product":[0,1],"deck":[2,3]}
}
```

- Use identity {} for site candidates. User overrides win within scope, followed by current approved guidelines, observed website patterns and proposals. Preserve source differences. primary overrides require source brief, guide or proposal. secondary, heading and body are optional project overrides. Use rules for any exact required colors, typefaces and usage constraints. Separate runs by medium when specifications conflict. Never let an approval in one channel become a company-wide rule.
- Default industry recognition covers dental, health, industrial, tech, retail and general. Override using identity.sector. The industry affects priority formats, fallback companion color and derived colors. The agent must research matching peers and supply actual sector copy and motifs. sceneTopics maps a scene to zero-based approved topic/image indexes. Avoid generic substitutes for specialized needs. For other industries supply custom scene labels, imagery, topics and role-specific themes.
- Palettes are neutral, companion, tonal and contrast. The last is an exploratory RGB inversion mixed with an industry tone. They are not all brand-approved. Override with identity.schemes, e.g. {"neutral":{"base":"#FFFFFF","ink":"#242424"}}. Restrict via identity.allowedSchemes. All backgrounds must be light, legible and distinct. The primary mark stays exact, derived small text may darken for readability. Approve the actual primary and supporting colors separately. If only one palette is allowed the engine drops palette comparisons.
- When mandatory fonts exist, keep the family fixed. Test hierarchy, weight and spacing. identity.fixedWeight can be regular or heavy. When both named faces are allowed, installed on every target device or legally embedded, and their rendered forms have been verified, set alternateHeading plus compareFonts and fontsVerified true. The title pairing replaces size in controlled tests. Never score differences in a fallback font as evidence of family preference. Authorized WOFF2 files may be supplied in the top-level fonts array as {role,weight,file,rights}, with roles heading/body/alt and weights 400/700. For multi-script projects verify glyph coverage. Avoid absent fonts by using pre-rendered controlled pairs or a disclosed installed fallback.
- Default 40-question company-specific study targets 12 real or supplied references plus 12 original brand studies, then 12 A/B comparisons and 4 bundles. Keep a deliberate mix of website-matched and alternative styles. If the approved brief demands 24 real pages, use all 24 for ratings. Pairs and finals still apply the identity. Custom items override automatic rendering. Check that no one company or image dominates. For the second occurrence of an axis swap A and B positions. Keep identical wording and artwork within a question. Do not show the palette preview to actual reviewers before scoring. Demo mode alone offers this shortcut.
- Report site URLs, observed font families, candidate and selected accents, reasons for differences, tested palette values, results by format and unknowns. The generated profile must preserve the source hierarchy. Exclude private notes. Verify the offline visuals on target devices. The HTML never fetches a site.

## 中文工作流

先确定官网与区域，再对首页、介绍页和产品页采样。优先核对品牌手册和当前任务要求，区分网站用法、授权字体与拟议搭配。行业决定选材、优先场景和备选辅助色。品牌主色保持固定，分别比较面积、辅助色、字重、大小、布局。品牌指定单一字体时不随意换字体，设备无法显示时不得把回退字体的结果计入字体偏好。正式发给负责人前用非演示模式，避免预览影响选择。
