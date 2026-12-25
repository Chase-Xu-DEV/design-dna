# Private brief / 私有配置

For a new custom study start with intake.md. Keep the decision in a private intake object. A supplied URL uses e.g. `"website":"https://example.org/","intake":{"mode":"provided","selectedUrl":"https://example.org/"}`. A user-confirmed search result uses confirmed in place of provided. A company without a site uses `"intake":{"mode":"none"}` and omits website and observations. For a branded run then follow brand.md. Pass website, observations, identity, topics and optional sceneTopics. Automatic brand controls replace the generic color and typography axes. For offline branded work include identity.primary and source guide or brief. Only offline work without identity requires unbrandedReason. Write UTF-8 JSON. All paths are relative to the brief and must stay in its directory. PNG, JPEG, WebP up to 10 MiB per file. Keep all private material out of source control. This minimal demo runs as written.

```json
{
  "company": "Studio Eight",
  "industry": "Industrial design",
  "slug": "studio-eight",
  "brand": "Studio Eight",
  "scenes": ["deck","product","poster","social","web","print","mail","booth","pack"],
  "lang": "zh",
  "report": "visible",
  "size": 40,
  "demo": true
}
```

- For real work remove demo. Use originalOnly true only with disclosed missing sources. size 20/40/60 yields 12/24/36 ratings, 6/12/18 pairs, 2/4/6 finals. slug uses lowercase ASCII, hyphens and digits and starts with a letter. Use a unique slug. For other formats add e.g. `"labels":{"sign":["标牌","Signage"]}` and include sign in scenes. Supply custom images for specialized formats. Do not use template filler for user-ready work unless reviewed.
- brand is a short text mark. rules is an array of verified brand constraints. audience is descriptive text. topics is an array like `[["Open|studio","Meet the makers.","PEOPLE"]]`. Use one line break marker and short titles (about 7 Latin characters per line), subtitles under 38 characters and short labels. photos is an ordered array of square local pictures aligned to topics. Supply six topics and six photos or as many as necessary. UI language toggles preserve original artwork language.
- cases is an ordered array of rating items, each including scene. Fill unused slots with labeled generated studies. A real item uses this shape, substituting verified values.

```json
{"scene":"deck","file":"media/page1.jpg","origin":"real","company":"Example","title":"Investor Day","year":2025,"page":1,"url":"https://example.org/real-source","rights":"Documented permission for internal review","group":"leader","tags":{"tone":"light","align":"left","density":"low"}}
```

- origin original or provided requires file and tags. rights is private and checked for real cases, omitted from the HTML. Keep retrieval date and rights log separately. references is an array of {company,title,url,page} for additional verified links. References are visible in the report, including original URL parameters. Do not include private or signed URLs.
- pairs and finals are optional arrays of groups. Each group needs scene and items. Items follow the same structure as cases without scene. Pairs additionally require axis and exactly two items. Four items per final group. Missing groups use automatic controls. For custom pairs supply matched artwork, verify it visually and use identical tags except one dimension.

```json
{"scene":"web","axis":"density","items":[
 {"origin":"original","file":"a.png","tags":{"density":"low","tone":"light"}},
 {"origin":"original","file":"b.png","tags":{"density":"high","tone":"light"}}]}
```

- Built-in tags are tone (light/dark), type (sans/serif), frame (square/round), align (left/center), layout (split/stack), hue (cool/warm). Extend tags with stable lowercase keys. Add `"terms":{"density":["信息密度","Density"],"low":["低密度","Low density"],"high":["高密度","High density"]}` for bilingual display. Do not reuse one value code with two meanings.
- Custom ratings, pairs and finals are inserted first in their block. For a fully curated survey populate all slots. Keep original media in approved private storage. Build outputs must use fresh names. Share only the intended survey, never the project directory.

自定义题可覆盖所有模板。真人案例须附来源、页码、权利依据与标签。真实素材原文在切换语言时保持不变。
