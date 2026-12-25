const {rank,hex,urlOf}=require('./website.cjs')
function rgb(x){return x.slice(1).match(/../g).map(p=>parseInt(p,16))}
function color(arr){return '#'+arr.map(n=>Math.max(0,Math.min(255,Math.round(n))).toString(16).padStart(2,'0')).join('').toUpperCase()}
function mix(a,b,w){return color(rgb(a).map((v,i)=>v*(1-w)+rgb(b)[i]*w))}
function light(x){return rgb(x).map(n=>n/255).reduce((s,v,i)=>s+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4),0)}
const contrast=(x,y)=>(Math.max(light(x),light(y))+.05)/(Math.min(light(x),light(y))+.05)
function legible(x,paper){
 for(let i=0;i<=10;i++){
  const v=mix(x,'#000000',i/10)
  if(contrast(v,paper)>=4.5)return v
 }
 return '#111111'
}
const systems={
 dental:{ink:'#164864',priority:['product','deck','poster','web','print','social'],term:['牙科材料','Dental materials']},
 health:{ink:'#005958',priority:['print','web','deck','poster'],term:['医疗健康','Healthcare']},
 tech:{ink:'#213987',priority:['web','product','deck','social'],term:['科技','Technology']},
 industrial:{ink:'#304858',priority:['product','booth','deck','print'],term:['工业制造','Industrial']},
 retail:{ink:'#54342C',priority:['pack','social','poster','web'],term:['消费品牌','Consumer']},
 general:{ink:'#283F55',priority:['deck','product','web','poster'],term:['通用','General']}
}
function category(text){
 return /口腔|牙科|dent(al|ist)|orthodon/i.test(text)?'dental':/医|健康|health|pharma|medic/i.test(text)?'health':
 /软件|科技|saas|software|technology/i.test(text)?'tech':/工业|制造|机械|manufactur|industrial/i.test(text)?'industrial':
 /消费|零售|家居|retail|consumer|furniture/i.test(text)?'retail':'general'
}
function makeBrand(c,settings){
 const cfg=c.identity||(c.website?{}:null)
 if(!cfg)return null
 const offline=c.intake?.mode==='none'&&!c.website
 const site=offline?null:urlOf(c.website).href
 const web=offline?{pages:[],evidence:{colors:[],headings:[],body:[]}}:rank(site,c.observations||[])
 const sector=cfg.sector||category(c.industry),system=systems[sector]
 if(!system?.priority)throw Error('Unknown sector')
 const primary=hex(cfg.primary||web.primary)
 if(!primary||cfg.primary&&!['brief','guide','proposal'].includes(cfg.source))throw Error('Identify the primary color and its source')
 const secondary=hex(cfg.secondary||web.secondary||system.ink)
 if(!secondary)throw Error('Invalid companion color')
 const safeFont=x=>{if(!/^[\p{L}\p{N} _.-]{1,65}$/u.test(x))throw Error('Invalid font name');return x}
 const heading=safeFont(cfg.heading||web.heading||'Arial'),body=safeFont(cfg.body||web.body||'Arial')
 const source=cfg.source&&cfg.primary?cfg.source:'observed'
 const fonts={heading,body,headingSource:cfg.heading?'brief':web.heading?'observed':'proposal',bodySource:cfg.body?'brief':web.body?'observed':'proposal'}
 const palette=(base,ink)=>({base,ink:legible(ink,base),accent:legible(primary,base)})
 const opposite=color(rgb(primary).map(n=>255-n))
 const schemes={
  neutral:palette('#FFFFFF','#303337'),
  companion:palette(mix(secondary,'#FFFFFF',.93),secondary),
  tonal:palette(mix(primary,'#FFFFFF',.86),mix(primary,'#161616',.71)),
  contrast:palette(mix(opposite,'#FFFFFF',.88),mix(opposite,system.ink,.55))
 }
 if(cfg.schemes){
   for(const [k,v] of Object.entries(cfg.schemes)){
     if(!Object.hasOwn(schemes,k)||!hex(v.base)||!hex(v.ink)||light(hex(v.base))<.52)throw Error('Use known scheme names and light paper')
     schemes[k]=palette(hex(v.base),hex(v.ink))
   }
 }
 const choices=cfg.allowedSchemes||Object.keys(schemes)
 if(!choices.length||choices.some(x=>!Object.hasOwn(schemes,x))||new Set(choices).size!==choices.length)throw Error('Invalid allowedSchemes')
 const names={
 coverage:['品牌色用量','Brand coverage'],pin:['细线点缀','Fine rule'],panel:['局部色块','Color panel'],field:['大面积色块','Large field'],
 scheme:['配色','Palette'],neutral:['白底＋深灰','White + charcoal'],companion:['辅助色搭配','Companion'],tonal:['同色系','Tonal'],contrast:['互补色搭配','Complementary'],
 weight:['标题字重','Title weight'],regular:['常规标题','Regular title'],heavy:['加粗标题','Bold title'],
 scale:['标题大小','Title scale'],quiet:['常规字号','Standard size'],large:['大字号','Large title'],
 tracking:['标题字距','Title spacing'],tight:['紧凑字距','Tight tracking'],open:['宽松字距','Loose tracking']
 }
 if(!web.pages.length&&!cfg.primary)throw Error('Supply observed web styles or a verified override')
 const alt=cfg.alternateHeading?safeFont(cfg.alternateHeading):null
 if(alt&&alt.toLowerCase()===heading.toLowerCase())throw Error('Use two different approved fonts')
 if(alt&&(!cfg.compareFonts||!cfg.fontsVerified))throw Error('Confirm comparison permission and availability of both font families')
 if(alt)Object.assign(names,{family:['标题字体组合','Title pairing'],baseface:[heading+' + '+body,heading+' + '+body],altface:[alt+' + '+body,alt+' + '+body]})
 const profile={site,web,alt,onBrand:contrast('#111111',primary)>=4.5?'#111111':'#FFFFFF',primary,secondary,source,fonts,schemes:Object.fromEntries(choices.map(k=>[k,schemes[k]])),sector,sectorName:system.term,
    secondarySource:cfg.secondary?'brief':web.secondary?'observed':'proposal',fixedWeight:cfg.fixedWeight||null}
 const axes={coverage:['pin','field'],scheme:choices.slice(0,2),weight:['regular','heavy'],scale:['quiet','large'],layout:['split','stack'],align:['left','center']}
 if(choices.length<2)delete axes.scheme
 if(cfg.fixedWeight&&!['regular','heavy'].includes(cfg.fixedWeight))throw Error('fixedWeight should be regular or heavy')
 if(cfg.fixedWeight||heading.match(/bold|black|heavy|medium|regular|light/i))delete axes.weight
 if(alt){delete axes.scale;axes.family=['baseface','altface']}
 if(!axes.weight||!axes.scheme)axes.tracking=['tight','open']
 if(Object.keys(axes).length<6)axes.frame=['square','round']
 const keys=Object.keys(axes)
 const sceneOrder=[...new Set([...system.priority,...settings])].filter(k=>settings.includes(k))
 const main={scheme:choices[0],weight:cfg.fixedWeight||(/bold|black|heavy/i.test(heading)?'heavy':'regular'),scale:'large',layout:'split',align:'left',coverage:'pin',tracking:'tight',frame:'square'}
 if(alt)main.family='baseface'
 function rate(i){
   const tags={...main}
   const cycle=Math.floor(i/choices.length)
   tags.scheme=choices[i%choices.length]
   tags.coverage=['pin','panel','field'][(i+Math.floor(i/12))%3]
   for(const [j,k] of keys.entries()){
    if(['scheme','coverage'].includes(k))continue
    tags[k]=axes[k][((i*[5,7,11,13,17,19][j]+cycle+j*2)%23)<11?0:1]
   }
   if(i===0)Object.assign(tags,main)
   return tags
 }
 function pair(i){
   const j=i%6,r=Math.floor(i/6),axis=keys[j],scene=sceneOrder[(j+r)%sceneOrder.length]
   const base={...main,scheme:choices[(r+j)%choices.length],coverage:j%2?'pin':'panel',layout:j===2&&r===1?'stack':'split'}
   const values=axes[axis].map(v=>({...base,[axis]:v}))
   if((r+j)%2)values.reverse()
   return {axis,scene,values}
 }
 function final(i){
   const options=[main,{...main,layout:'stack',align:'center',coverage:'field'}, {...main,coverage:'panel',scale:'quiet',layout:'stack'}, {...main,coverage:'field',align:'center',scale:'quiet'}]
   return options.map((_,idx)=>{
     const j=(idx+i)%4,o={...options[j],scheme:choices[(j+Math.floor(i/2))%choices.length]}
     if(alt)o.family=(j+i)%2?'altface':'baseface'
     if(axes.weight)o.weight=(j+i)%2?'heavy':'regular'
     if(axes.tracking)o.tracking=(j+i)%2?'open':'tight'
     return o
   })
 }
 return {profile,names,rate,pair,final,sceneOrder}
}
module.exports={makeBrand,contrast,category}
