function brandStyle(g){
 const I=d.identity
 if(!I||!g.scheme)return ''
 const color=I.schemes[g.scheme]
 const font=role=> (d.fonts?.some(f=>f.role===role)?'DNA'+role+',':'')+"'"+(role==='alt'?I.alt:I.fonts[role])+"',Arial,sans-serif"
 return ';--paper:'+color.base+';--ink:'+color.ink+';--primary:'+I.primary+';--accent:'+color.accent+';--onBrand:'+I.onBrand+';--area:'+({pin:'1.5%',panel:'13%',field:'49%'})[g.coverage]+';--titleFont:'+font(g.family==='altface'?'alt':'heading')+';--bodyFont:'+font('body')
}
function brandInfo(){
 if(!d.identity)return ''
 const x=d.identity
 const page=d.questions.find(q=>q.items.some(v=>!v.key&&v.tags.scheme)&&['product','deck','web','mail','booth'].includes(q.scene))||d.questions.find(q=>q.items.some(v=>!v.key&&v.tags.scheme))
 const swatch=col=>'<span style="background:'+col+';color:'+(parseInt(col.slice(1,3),16)*.299+parseInt(col.slice(3,5),16)*.587+parseInt(col.slice(5),16)*.114>117?'#111':'#fff')+'">'+col+'</span>'
 const cards=Object.entries(x.schemes).map(([k,p])=>{
   const visual=page?.items.find(v=>!v.key)
   const sample=visual?'<div class="piece" style="--ratio:'+ratio(page.scene)+';--limit:300px"><div class="visual" style="cursor:auto">'+art({...visual,tags:{...visual.tags,scheme:k}},page.scene)+'</div></div>':''
   return '<div class="sampleCard">'+sample+'<b>'+esc(d.terms[k][+en()])+'</b><div class="chips">'+[x.primary,p.base,p.ink].map(swatch).join('')+'</div></div>'
 }).join('')
 const info=brandLines(d,lang)
 return '<h3>'+t('品牌依据与测试配色','Brand evidence and test palettes')+'</h3><p>'+info.slice(0,5).map(esc).join('<br>')+'</p><div class="swatches">'+cards+'</div><p>'+esc(t('色值顺序为主色、底色、文字色。以上搭配均为测试方案。','Swatches show primary, paper, and text. Palette combinations are test proposals.'))+'</p>'+(x.web.pages.length?'<details><summary>'+t('官网样式来源','Observed web styles')+'</summary>'+x.web.pages.map(u=>'<div><a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(u)+'</a></div>').join('')+'</details>':'')
}
function showBrand(){
 main.innerHTML='<section class="finish"><div class="eyebrow">'+esc(d.company)+' / '+t('示例','Demo')+'</div><h2>'+t('同一画面，哪组配色更合适？','One design, different palettes')+'</h2>'+brandInfo()+'<div class="actions"><button id="brandHome">'+t('返回首页','Home')+'</button><button id="brandStart" class="primary">'+t('进入调研','Survey')+' →</button></div></section>'
 $('brandHome').onclick=()=>{state='home';draw()}
 $('brandStart').onclick=()=>{state='home';draw();$('start').click()}
}
function setupBrand(){
 if(!d.identity)return
 const css=document.createElement('style')
 css.textContent=(d.fonts||[]).map(f=>'@font-face{font-family:DNA'+f.role+';font-weight:'+f.weight+';src:url('+f.src+') format("woff2")}').join('')
 document.head.append(css)
}
