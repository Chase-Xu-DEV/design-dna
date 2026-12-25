const $=id=>document.getElementById(id),d=JSON.parse($('brief').textContent),qs=d.questions,N=qs.length,main=$('main'),modal=$('zoom')
let lang=d.lang,state='home',pos=0,answers=Array(N).fill(null),saved=true,opened=false,reportData,preview=false
const en=()=>lang==='en',t=(z,e)=>en()?e:z,esc=s=>String(s??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
setupBrand()
const key='design-dna-'+d.id+'-'+d.report
try{const s=JSON.parse(localStorage.getItem(key));if(s&&s.answers.length===N){answers=s.answers;pos=Math.min(N-1,s.pos);lang=s.lang}}catch{saved=false}
function save(){
 try{localStorage.setItem(key,JSON.stringify({pos,answers,lang}))}catch{saved=false}
 $('save').textContent=saved?t('进度保存在本机','Saved locally'):t('请勿关闭此页','Keep tab open')
}
function photo(v){
 const k=v.photo||d.sheet,i=v.index
 return k?'<div class="photo '+(v.photo?'single':'')+'"><img alt="" data-media="'+k+'" '+(v.photo?'':'style="transform:translate(-'+((i%3+.5)/3*100)+'%,-'+((Math.floor(i/3)+.5)*50)+'%)"')+'></div>':'<div class="photo abstract" style="--point:'+(i*16+10)+'%"></div>'
}
function art(v,s){
 if(v.key)return '<img alt="'+t('设计案例','Design sample')+'" data-media="'+v.key+'">'
 const g=v.tags,dark=g.tone==='dark',warm=g.hue==='warm'
 const [bg,fg,accent]=dark?(warm?['#382127','#fff3e5','#ffa084']:['#0e2937','#f2fbff','#85dfcc']):(warm?['#ffefe1','#402627','#a43e1f']:['#f3f8fd','#102d42','#176567'])
 const [title,sub,kick]=v.topic.map(esc)
 const kind=ratio(s)<1.25?'tall':ratio(s)>2?'wide':''
 const head={web:'About　 Products　 Contact　 ⟶',poster:'EVENT SERIES',print:'VOL. 01',social:'01 / 04',product:'PORTFOLIO',deck:'COMPANY PROFILE',pack:'SERIES 01',booth:'OPEN STUDIO',mail:'NEWSLETTER'}
 const foot={web:'Discover more　 ↗',poster:'Register today　 ↗',print:'Edition 01',social:'Swipe to explore　 →',product:'Product overview',deck:'International edition',pack:'01',booth:'Meet our team',mail:'Read the story　 ↗'}
 return '<div class="art '+(g.scheme?'study ':'')+kind+' '+Object.values(g).join(' ')+'" style="--paper:'+bg+';--ink:'+fg+';--accent:'+accent+brandStyle(g)+'"><div class="bar"><div class="brand">'+esc(d.brand)+'</div><div>'+(head[s]||'')+'</div></div><div class="frame">'+photo(v)+'</div><div class="copy"><div class="kicker">'+kick+'</div><strong>'+title.replaceAll('|',' <br>')+'</strong><div class="subtitle">'+sub+'</div></div><div class="bottom"><span>'+(foot[s]||'')+'</span><span>✳</span></div></div>'
}
function ratio(s){return ({poster:.8,print:.72,pack:.82,social:1,mail:2.28,booth:2.4,web:1.76})[s]||16/9}
function piece(q,j,limit,letter=false){
 const v=q.items[j],l='ABCD'[j]
 return '<div class="piece" style="--ratio:'+ratio(q.scene)+';--limit:'+limit+'"><button class="visual" aria-label="'+t('放大 ','Enlarge ')+q.id+' '+l+'" data-q="'+(Number(q.id.slice(1))-1)+'" data-j="'+j+'">'+art(v,q.scene)+'</button>'+(letter?'<span class="letter">'+l+'</span>':'')+'</div>'
}
function loadImages(el){
 el.querySelectorAll('[data-media]').forEach(im=>{
   im.onerror=()=>{im.alt=t('图片加载失败，请跳过此题','Image unavailable. Skip this item.');if(state==='q')document.querySelectorAll('.choices button').forEach(b=>b.disabled=true)}
   im.src=d.media[im.dataset.media]
   if(im.parentElement.classList.contains('visual')){
     const fit=()=>im.parentElement.parentElement.style.setProperty('--ratio',im.naturalWidth/im.naturalHeight)
     im.onload=fit
     if(im.naturalWidth)fit()
   }
 })
}
function home(){
 const done=answers.filter(Boolean).length
 const n=N/10
 main.innerHTML='<section class="hero"><div><div class="eyebrow">'+esc(d.company)+'　/　'+(d.demo?'DEMO':'SURVEY')+'</div><h1>'+t('视觉设计方向调研','Visual design<br>preferences')+'</h1><p>'+t('如果这些设计用于对外宣传，哪些最合适？请按第一印象选择，重点看画面、文字排布和整体感觉。','Which designs would you choose for outward-facing materials? Go with your first impression of imagery, layout and overall feel.')+'</p><div class="numbers">'+[[6*n,t('案例评分','Ratings')],[3*n,t('双图对比','A/B pairs')],[n,t('综合选择','Final picks')]].map(x=>'<div><b>'+x[0]+'</b>'+x[1]+'</div>').join('')+'</div><div class="actions"><button class="primary" id="start">'+(done?(done===N?t('查看完成页','Finish'):t('继续作答','Resume')+' '+done+'/'+N):t('开始调研','Start survey'))+'　→</button>'+(done?'<button id="reset" class="link">'+t('重新开始','Start over')+'</button>':'')+'</div><small>'+N+t(' 题　·　约 ',' questions　·　~')+(n*2)+t(' 分钟　·　可随时跳过',' min　·　Skip any question')+'</small></div><div class="mood" aria-hidden="true"><div class="tile">'+photo({index:0,photo:qs[0].items[0].photo})+'</div><div class="tile">Aa</div><div class="tile"><div class="flower">'+Array.from({length:7},(_,i)=>'<i style="transform:rotate('+i*25.714+'deg)"></i>').join('')+'</div></div><div class="tile">'+photo({index:5,photo:qs[1].items[0].photo})+'</div></div></section><div class="line foot"><div>'+t('全程离线。完成后请手动导出答卷。','Offline. Export your answers when done.')+'<br>'+(d.demo&&!d.real?t('演示版使用原创样稿，参考文献见报告。','Original design studies. See report for references.'):t('真实案例 ','Real samples ')+d.real+' / '+6*n+' · '+t('其他为原创或自备素材','Others are original or supplied'))+'</div><div><button class="link" id="import">'+t('导入答卷','Import answers')+'</button><input id="file" type="file" accept=".json" hidden><div class="error" id="err"></div></div></div>'
 if(d.demo&&d.report==='visible'){
   if(d.identity){
    $('start').insertAdjacentHTML('afterend','<button id="palette" class="link">'+t('查看品牌配色','Brand palettes')+' ↗</button>')
    $('palette').onclick=()=>{state='brand';draw()}
   }
   $('start').insertAdjacentHTML('afterend','<button id="preview" class="link">'+t('查看模拟报告','Sample report')+' ↗</button>')
   $('preview').onclick=()=>{
     const fav=new Set(['light','sans','square','left','split','cool','pin','companion','heavy','large','tight','clean'])
     reportData=qs.map((q,i)=>{
       const scores=q.items.map(o=>Object.values(o.tags).filter(v=>fav.has(v)).length)
       const value=q.kind==='rate'?Math.min(5,Math.max(1,Math.round(1+scores[0]*.7))):q.kind==='pair'?(i===qs.length-qs.length/10-1?3:scores[0]>scores[1]?5:2):scores.indexOf(Math.max(...scores))+1
       return {id:q.id,value,note:''}
     })
     preview=true;opened=true;state='end';draw()
   }
 }
 $('start').onclick=()=>{if(done===N)state='end';else{state='q';if(answers[pos])pos=answers.findIndex(x=>!x)}draw()}
 if(done)$('reset').onclick=reset
 $('import').onclick=()=>$('file').click()
 $('file').onchange=async()=>{
  try{
   const x=JSON.parse(await $('file').files[0].text())
   if(x.id!==d.id)throw Error(t('此文件属于另一份问卷','Survey ID mismatch'))
   validate(d,x.answers)
   reportData=x.answers;opened=true;state='end';draw()
  }catch(e){$('err').textContent=e.message}
 }
}
function reset(){
 if(!confirm(t('清除本机这份问卷的进度？请先导出要保留的答卷。','Clear this survey on this device? Export first.')))return
 answers=Array(N).fill(null);draft={};pos=0;opened=false;state='home';save();draw()
}
function question(){
 const q=qs[pos],p=q.kind==='pair',f=q.kind==='final',r=q.kind==='rate',x=answers[pos],s=d.labels[q.scene][+en()]
 const titles=[t('你觉得这款设计怎么样？','How well does this design work?'),t('相同内容，你更喜欢哪一版？','Same content. Which version do you prefer?'),t('你会选哪一版作为最终方向？','Which direction would you choose?')]
 const labels=r?t(['很好','好','一般','差','很差'],['Excellent','Good','Fair','Poor','Very poor']):p?t(['明显偏 A','偏 A','差不多','偏 B','明显偏 B'],['Strong A','Prefer A','Tie','Prefer B','Strong B']):['A','B','C','D']
 main.innerHTML='<div class="progress"><div style="width:'+((pos+1)/N*100)+'%"></div></div><div class="line qtop"><div><div class="eyebrow">'+esc(s)+'　/　'+(r?'01　'+t('案例评分','Rating'):p?'02　A/B':'03　'+t('综合选择','Final pick'))+'</div><h2>'+titles[r?0:p?1:2]+'</h2></div><div class="counter">'+q.id.slice(1)+' / '+N+'</div></div><section class="stage '+q.kind+' '+(ratio(q.scene)>1.25?'horizontal':'')+'" style="--cols:'+(r?1:2)+'">'+q.items.map((_,j)=>piece(q,j,f?'min(26svh,290px)':'min(55svh,640px)',!r)).join('')+'</section><section class="controls"><div class="choices">'+labels.map((l,i)=>{const val=f?i+1:5-i;return '<button data-val="'+val+'" class="'+(x?.value===val?'on':'')+'">'+(f?'':'<b>'+val+'</b>')+l+'</button>'}).join('')+'</div><nav><button id="back" '+(!pos?'disabled':'')+'>← '+t('上一题','Back')+'</button><button id="note">'+t('添加备注','Comment')+(x?.note?' •':'')+'</button><button id="skip">'+t('跳过','Skip')+' →</button></nav><textarea id="memo" maxlength="500" rows="2" placeholder="'+t('喜欢或不喜欢哪里？选完后随答案保存。','What stood out? Saved with your choice.')+'" '+(!x?.note?'hidden':'')+'></textarea><div class="line"><small>'+t('点图放大 · 选择后自动前进','Tap to zoom · Choose to advance')+'</small><button class="link" id="exit">'+t('返回首页','Home')+'</button></div></section>'
 $('memo').value=x?.note||draft[pos]||''
 $('memo').oninput=()=>{draft[pos]=$('memo').value;if(answers[pos]){answers[pos].note=draft[pos];save()}}
 $('note').onclick=()=>{$('memo').hidden=!$('memo').hidden;if(!$('memo').hidden)$('memo').focus()}
 $('exit').onclick=()=>{state='home';save();draw()}
 $('back').onclick=()=>{pos--;save();draw()}
 $('skip').onclick=()=>vote(null)
 main.querySelectorAll('[data-val]').forEach(b=>b.onclick=()=>vote(+b.dataset.val))
}
let draft={}
function vote(value){
 answers[pos]={id:qs[pos].id,value,note:$('memo').value.trim()}
 if(pos===N-1){const missing=answers.findIndex(x=>!x);if(missing<0)state='end';else pos=missing}
 else pos++
 save();draw()
}
function download(name,body){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([body],{type:'application/octet-stream'}))
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function finish(){
 const a=opened?reportData:answers, show=d.report==='visible',res=show?analyze(d,a,lang):null
 const cnt=a.filter(x=>x.value!==null).length
 main.innerHTML='<section class="finish"><div class="eyebrow">'+esc(d.company)+'　/　'+cnt+' '+t('题有效','answered')+'</div><h1>'+(opened?t('答卷已导入','Answers loaded'):t('感谢你的参与！','Thank you!'))+'</h1><p>'+t('答卷仅保存在本机。请导出 JSON 文件，交给调研发起人。','Answers stay on this device. Export the JSON file and give it to the organizer.')+'</p><div class="actions"><button class="primary" id="json">'+t('导出答卷','Export answers')+' ↓</button>'+(!opened?'<button id="revise">'+t('回看答案','Review')+'</button>':'')+'<button id="home">'+t('首页','Home')+'</button></div><div id="result"></div></section>'
 if(preview){
   main.querySelector('h1').textContent=t('模拟报告','Sample report')
   main.querySelector('.finish>p').textContent=t('示例答卷仅用于演示，没有使用或更改你的答案。','These simulated answers do not use or change your responses.')
   main.querySelector('.finish>p').className='sampleLabel'
   $('json').hidden=true
 }
 $('json').onclick=()=>download('Design-DNA-'+d.id.slice(0,6)+'-'+Date.now()+'.json',JSON.stringify({version:1,id:d.id,answers:a},null,2))
 $('home').onclick=()=>{preview=false;opened=false;state='home';draw()}
 if(!opened)$('revise').onclick=()=>{pos=0;state='q';draw()}
 if(!show)return
 const list=arr=>arr.map(x=>'<div class="row">'+esc(x)+'</div>').join('')
 const sources=[...new Map(qs.flatMap(q=>q.items).filter(v=>v.source).map(v=>[v.source.url+v.source.page,v.source])).values(),...d.references]
 $('result').innerHTML='<div class="result"><div class="eyebrow">Design DNA　/　'+esc(d.industry)+'</div><h2>'+esc(res.summary)+'</h2><p>'+esc(res.avoid.length?t('少用 ','Use less of ')+res.avoid.join(' / '):'')+'</p><div class="actions"><button id="md">'+t('下载报告','Report')+' .md</button>'+(cnt?'<button id="skill">'+t('下载专属','Download')+' SKILL.md</button>':'')+'<button id="print">'+t('打印 / PDF','Print / PDF')+'</button></div><p>'+esc(res.caveat)+'</p>'+brandInfo()+'<h3>'+t('设计特征与证据','Feature evidence')+'</h3>'+res.rows.map(r=>'<div class="row"><b>'+esc(r.axis+' · '+r.label)+'</b>　'+esc(r.status+' · '+r.strength)+'<details><summary>'+esc(r.stat)+'</summary>'+esc(r.evidence)+'</details></div>').join('')+'<h3>'+t('高低分案例','Rated examples')+'</h3><div class="gallery">'+res.examples.map(o=>'<div>'+piece(qs[+o.id.slice(1)-1],0,'250px')+'<small>'+esc(o.id+' · '+o.scene+' · '+o.v+'/5')+'</small></div>').join('')+'</div>'+[res.sections[1],...res.sections.slice(4,6),[t('原始备注','Comments'),res.notes.map(o=>o.id+' · '+o.text)]].map(([h,l])=>'<h3>'+esc(h)+'</h3>'+list(l)).join('')+(sources.length?'<h3>'+t('参考来源 · 联网查看','References · internet needed')+'</h3>'+sources.map(s=>'<div class="row"><a target="_blank" rel="noopener noreferrer" href="'+esc(s.url)+'">'+esc([s.company,s.title,s.page].filter(Boolean).join(' · '))+' ↗</a></div>').join(''):'')+'</div>'
 $('md').onclick=()=>download('Design-DNA.md',(preview?'# 模拟报告 / Sample report\n\n':'')+res.report)
 if($('skill')){if(preview)$('skill').textContent=t('下载模拟 SKILL.md','Sample SKILL.md');$('skill').onclick=()=>download('SKILL.md',res.skill+(preview?'\n> 模拟数据 / Simulated answers only\n':''))}
 $('print').onclick=()=>window.print()
}
function draw(){
 document.documentElement.lang=en()?'en':'zh-CN'
 $('lang').textContent=t('English','中文')
 $('save').textContent=state==='q'?saved?t('本机暂存','Local progress'):t('请勿关闭','Keep open'):''
 if(state==='home')home();else if(state==='q')question();else if(state==='brand')showBrand();else finish()
 loadImages(main);window.scrollTo(0,0)
}
main.addEventListener('click',e=>{
 const b=e.target.closest('[data-q]');if(!b)return
 modal.innerHTML='<button class="close">'+t('关闭','Close')+' ×</button>'+piece(qs[+b.dataset.q],+b.dataset.j,'85vh')
 loadImages(modal);modal.showModal()
})
modal.onclick=()=>modal.close()
$('lang').onclick=()=>{lang=en()?'zh':'en';draw()}
document.addEventListener('keydown',e=>{
 if(state!=='q'||modal.open||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='TEXTAREA')return
 if(e.key==='ArrowLeft')$('back').click()
 const k=qs[pos].kind==='final'&&/^[a-d]$/i.test(e.key)?'abcd'.indexOf(e.key.toLowerCase())+1:e.key
 if(/^[1-5]$/.test(k))document.querySelector('[data-val="'+k+'"]')?.click()
})
draw()
