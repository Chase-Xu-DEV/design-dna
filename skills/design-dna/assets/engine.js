/* No I/O. The browser and the command line share the same evidence rules. */
function validate(d,a){
 if(!Array.isArray(a)||a.length!==d.questions.length)throw Error('Length mismatch / 题量不匹配')
 a.forEach((x,i)=>{
  const q=d.questions[i]
  if(!x||x.id!==q.id||typeof x.note!=='string'||x.note.length>500||
     !(x.value===null||Number.isInteger(x.value)&&x.value>=1&&x.value<=(q.kind==='final'?4:5)))
    throw Error('Invalid answer / 答案格式错误 '+q.id)
 })
}
const terms={style:['视觉风格','Style'],clean:['简约','Minimal'],bold:['高饱和色块','Vivid color field'],band:['图形装饰','Graphic accents'],editorial:['杂志排版','Editorial'],tone:['背景','Background'],light:['浅底','Light background'],dark:['深底','Dark background'],type:['标题字体','Headline'],sans:['无衬线标题','Sans serif'],serif:['衬线标题','Serif'],frame:['图片边角','Image frame'],square:['直角图片','Square corners'],round:['圆角图片','Rounded corners'],align:['文字对齐','Alignment'],left:['左对齐','Left aligned'],center:['居中','Centered'],layout:['图文布局','Composition'],split:['左右分栏','Side by side'],stack:['上下布局','Stacked'],hue:['色调','Palette'],cool:['冷色调','Cool palette'],warm:['暖色调','Warm palette']}
function brandLines(d,lang){
 const x=d.identity
 if(!x)return []
 const en=lang==='en',t=(a,b)=>en?b:a
 const describe=code=>({guide:t('品牌手册','guide'),brief:t('项目指定','brief'),observed:t('官网观察','website'),proposal:t('推导候选','proposal')})[code]
 const face=x.fonts
 const webFonts=[...new Set([...x.web.evidence.headings,...x.web.evidence.body].map(a=>a.value))].join(', ')
 return [
  (x.site?t('官网 ','Website ')+x.site:t('未使用官网','No website used'))+' · '+x.sectorName[+en],
  t('测试主色 ','Primary ')+x.primary+' ('+describe(x.source)+') · '+t('辅助色 ','Companion ')+x.secondary+' ('+describe(x.secondarySource)+')',
  x.site?t('网页主色候选 ','Observed web accent ')+(x.web.primary||'—')+' · '+(webFonts||t('网页字体未核实','Web fonts unverified')):t('未采集网页样式，沿用项目提供的资料。','No website sampled. Using project materials.'),
  t('测试标题 ','Title ')+face.heading+' ('+describe(face.headingSource)+') · '+t('正文 ','Body ')+face.body+' ('+describe(face.bodySource)+')',
  t('网页样式只代表观察结果。未嵌入的字体若本机缺失则回退至 Arial 或系统无衬线字体。','Site styles are observations. Missing local fonts fall back to Arial or system sans serif unless embedded.'),
  ...Object.entries(x.schemes).map(([k,v])=>d.terms[k][+en]+t('（试验方案）底色 ',' (test) paper ')+v.base+t('、文字 ',' / text ')+v.ink+t('、强调文字 ',' / emphasis ')+v.accent),
  ...x.web.pages]
}
function analyze(d,a,lang){
 validate(d,a)
 const en=lang==='en',t=(z,e)=>en?e:z, name=v=>d.terms[v]?.[+en]||terms[v]?.[+en]||v
 const rated=[],pairs=[],finals=[],notes=[],map=new Map()
 function row(k,v){
  let key=k+'='+v
  if(!map.has(key))map.set(key,{k,v,samples:[],win:[],loss:[],tie:[],confirm:[],offered:[]})
  return map.get(key)
 }
 d.questions.forEach((q,i)=>{
   const x=a[i],v=x.value,id=q.id,scene=d.labels[q.scene][+en],ref=id+' · '+scene
   if(x.note.trim())notes.push({id,scene,text:x.note.trim()})
   if(v===null)return
   if(q.kind==='rate'){
     const item=q.items[0]
     rated.push({id,scene,v,item})
     for(const [k,b] of Object.entries(item.tags))row(k,b).samples.push({id,v})
   }else if(q.kind==='pair'){
     const values=q.items.map(it=>it.tags[q.axis])
     const idx=v>3?0:v<3?1:-1
     values.forEach((b,j)=>row(q.axis,b)[idx<0?'tie':j===idx?'win':'loss'].push(id))
     pairs.push(ref+' · '+name(q.axis)+' → '+(idx<0?t('无明显偏好','Tie'):name(values[idx])+(Math.abs(v-3)===2?t('（明显）',' (strong)'):'')))
   }else{
     const selected=q.items[v-1]
     for(const [k,b] of Object.entries(selected.tags)){
       if(q.items.some(o=>o.tags[k]!==b)){
        row(k,b).confirm.push(id)
        for(const u of new Set(q.items.map(o=>o.tags[k]).filter(Boolean)))row(k,u).offered.push(id)
       }
     }
     finals.push(ref+' · '+'ABCD'[v-1]+' · '+Object.values(selected.tags).map(name).join(' / '))
   }
 })
 const avg=arr=>arr.length?arr.reduce((s,o)=>s+o.v,0)/arr.length:null
 const mean=avg(rated)
 let rows=[...map.values()].map(r=>{
   const {k,v,samples,win,loss,tie,confirm,offered}=r
   const others=rated.filter(o=>o.item.tags[k]!==undefined&&o.item.tags[k]!==v)
   const m=avg(samples),delta=m===null||!others.length?null:m-avg(others)
   const trend=samples.length>=3&&others.length>=3&&Math.abs(delta)>=.6?Math.sign(delta):0
   const pair=Math.sign(win.length-loss.length)
   const split=!!(win.length&&loss.length||trend*pair<0)
   const direction=split?0:pair||trend
   const level=split? -1: !direction?0: pair&&trend&&win.length+loss.length>=2&&samples.length>=5&&others.length>=5&&
    (pair<0?offered.length>=2&&!confirm.length:confirm.length>=2)?3: pair&&trend||win.length+loss.length>=2?2:1
   const status=split?t('有分歧','Mixed'):direction>0?t('倾向','Prefer'):direction<0?t('少用','Limit'):t('待验证','Open')
   const strength=[t('未定','Open'),t('弱','Weak'),t('中','Moderate'),t('强','Strong')][Math.max(0,level)]
   const evidence=[...samples.map(s=>s.id),...win,...loss,...tie,...confirm].join(', ')
   const stat=(m===null?'—':m.toFixed(2))+'/5 · n='+samples.length+' · Δ '+(delta===null?'—':delta.toFixed(2))+' · A/B '+[win.length,loss.length,tie.length].join('/')+' · '+t('综合 ','Final ')+confirm.length+'/'+offered.length
   return {axis:name(k),label:name(v),status,strength,stat,evidence,level,direction}
 }).sort((a,b)=>b.level-a.level||b.direction-a.direction)
 const lines=rows.map(r=>r.axis+' · '+r.label+' — '+r.status+' ('+r.strength+')  '+r.stat+' ['+r.evidence+']')
 const liked=rows.filter(r=>r.level>=2&&r.direction>0).map(r=>r.label)
 const avoid=rows.filter(r=>r.level>=2&&r.direction<0).map(r=>r.label)
 const summary=liked.length?t('优先尝试','Start with ')+liked.join(' / '):t('还没有稳定的首选方向。建议再比较两套同内容样稿。','No stable favorite yet. Compare two matched drafts.')
 const caveat=t('Δ 为含该特征与同维度其他样本的均分差。A/B 按胜、负、平计数。综合题只辅助验证。强弱表示本次证据的一致程度，不能证明因果关系。','Δ compares the mean with other rated values on that axis. A/B counts wins, losses and ties. Finals only corroborate. Strength reflects agreement within this survey, not causality.')
 const ordered=[...rated].sort((a,b)=>b.v-a.v)
 const examples=ordered.filter(o=>o.v>=4).slice(0,5).concat([...ordered].reverse().filter(o=>o.v<=2).slice(0,5))
 const marks=examples.map(o=>o.id+' · '+o.scene+' · '+o.v+'/5 · '+Object.values(o.item.tags).map(name).join(' / '))
 const sections=[
  [t('视觉方向','Direction'),[summary,...(avoid.length?[t('减少使用','Use less of ')+avoid.join(' / ')]:[]),caveat]],
  [t('品牌硬性要求','Brand requirements'),d.rules.length?d.rules:[t('未提供','Not supplied')]],
  [t('设计特征与证据','Feature evidence'),lines],
  [t('高低分案例','Rated examples'),marks],
  [t('分场景对照','Matched comparisons'),pairs],
  [t('综合选择','Final choices'),finals]]
 if(d.identity)sections.push([t('品牌依据与候选配色','Brand evidence and candidate palettes'),brandLines(d,lang)])
 const report=[...sections,[t('原始备注（仅供复核）','Comments for human review'),notes.map(o=>o.id+' · '+o.scene+' · '+o.text)]]
 const guide=t('先了解用途、受众、尺寸及品牌要求。优先执行用户当前要求与已核实的品牌规范。将中、强倾向用于第一稿，弱项只作备选。分歧时优先参考同场景的对照结果，制作两版仅改变一个因素的样稿。保留原始内容、事实和标志。','Confirm format, audience, dimensions and brand rules. Prioritize the current brief and verified brand constraints. Use moderate and strong preferences for a first draft. Treat weak evidence as optional. For mixed evidence, consult same-format comparisons and show two controlled drafts. Preserve facts and logos.')
 const review=t('制作时选用宿主可用的原生设计工具，优先交付可编辑源文件。审查时逐页核对字号、对齐、对比度、裁切和品牌规范，列出位置、题号依据和修正方案。修改时保留原件，渲染复查并说明未验证项。','Create editable assets with available tools. Review hierarchy, alignment, contrast, cropping and brand compliance. Cite location, question and fix. Revise a copy, inspect rendered output and disclose unverified items.')
 const md=list=>list.filter(x=>x[1].length).map(([h,arr])=>'## '+h+'\n\n'+arr.map(s=>'- '+String(s).replace(/[\r\n]+/g,' ')).join('\n')).join('\n\n')
 const skill='---\nname: '+d.slug+'-design-dna\ndescription: "Create, review and revise visual materials using the '+d.slug+' design profile. 按专属偏好制作、审查和修改视觉物料。"\n---\n\n# '+d.company+' · Design DNA\n\n'+guide+'\n\n'+review+'\n\n'+md(sections)+'\n'
 return {summary,avoid,rows,sections,examples,notes,pairs,finals,mean,skill,report:md(report),caveat,valid:a.filter(x=>x.value!==null).length}
}
if(typeof module!=='undefined')module.exports={analyze,validate}
