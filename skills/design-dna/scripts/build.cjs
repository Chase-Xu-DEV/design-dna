/* Node 18+, no packages. All files referenced in a brief are local. */
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto')
const assets=path.join(__dirname,'../assets')
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')
const check=(ok,msg)=>{if(!ok)throw Error(msg)}
const hash=x=>crypto.createHash('sha256').update(x).digest('hex').slice(0,20)
const scenes={deck:['公司介绍','Corporate deck'],product:['产品介绍','Product deck'],poster:['活动海报','Event poster'],social:['社媒配图','Social post'],web:['官网首屏','Website'],print:['宣传册','Brochure'],mail:['邮件横幅','Email banner'],booth:['展会背板','Booth wall'],pack:['产品包装','Packaging']}
const axes={tone:['light','dark'],type:['sans','serif'],frame:['square','round'],align:['left','center'],layout:['split','stack'],hue:['cool','warm']}
const normal={tone:'light',type:'sans',frame:'square',align:'left',layout:'split',hue:'cool'}
const defaults=[
 ['An open|invitation','Come inside our design studio.','OPEN STUDIO'],
 ['Form in|focus','A closer look at the collection.','COLLECTION'],
 ['A new|perspective','An evening of ideas and conversation.','DESIGN FORUM'],
 ['Made by|hand','Meet the people behind the craft.','PEOPLE'],
 ['Beyond|the studio','Explore our international network.','ABOUT US'],
 ['Material|studies','An exploration of texture and colour.','FIELD NOTES']
]
function build(c,dir,mode){
 if(!c.demo){
   const gate=require('./intake.cjs').intake(c)
   if(gate.stage!=='ready')throw Error('Organizer intake / 请完成发起人询问 · '+gate.stage+' · '+(gate.fields||['website']).join(', '))
 }
 const size=c.size??40
 check([20,40,60].includes(size),'size = 20, 40 or 60')
 const n=size/10, media={}, questions=[]
 const {company,industry}=c
 check(company?.trim()&&industry?.trim(),'company + industry required')
 const settings=c.scenes||Object.keys(scenes).slice(0,6)
 check(settings.length&&settings.length<=6*n&&settings.every(s=>scenes[s]||c.labels?.[s]?.length===2),'Unknown scene. Add labels.')
 const labels={...scenes,...c.labels}
 const brandKit=require('./brand.cjs').makeBrand(c,settings)
 if(!c.demo&&!brandKit&&!c.unbrandedReason)throw Error('Use website + identity or record unbrandedReason')
 if(brandKit&&!c.topics?.length)throw Error('Add company or industry-specific topics to a branded study')
 if(brandKit&&c.sceneTopics)for(const ids of Object.values(c.sceneTopics))if(!Array.isArray(ids)||!ids.length||ids.some(j=>!Number.isInteger(j)||!c.topics[j]))throw Error('Invalid sceneTopics')
 const topicFor=(s,i)=>c.sceneTopics?.[s]?.[i%c.sceneTopics[s].length]??i
 const topics=c.topics||defaults
 check(topics.length&&topics.every(a=>a.length===3&&a.every(s=>typeof s==='string')),'topics = [[headline, subline, kicker]]')
 function embed(f){
   const loc=fs.realpathSync(path.resolve(dir,f)),rel=path.relative(fs.realpathSync(dir),loc)
   check(!rel.startsWith('..')&&!path.isAbsolute(rel),'Keep images inside the brief directory')
   const b=fs.readFileSync(loc)
   const kind=b[0]===255&&b[1]===216?'jpeg':b.toString('hex',0,8)==='89504e470d0a1a0a'?'png':b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP'?'webp':null
   check(kind&&b.length<=10*1024*1024,'Use a PNG, JPEG or WebP up to 10 MiB')
   const key=hash(b)
   media[key]='data:image/'+kind+';base64,'+b.toString('base64')
   return key
 }
 const sheet=c.sheet?embed(c.sheet):null,photos=(c.photos||[]).map(embed)
 check(!photos.length||photos.length===topics.length,'Use one photo per topic')
 check(!sheet||topics.length===6,'A 3 by 2 sheet requires six topics')
 check(!c.brand||typeof c.brand==='string','brand should be a string')
 const cases=c.cases||[]
 check(cases.length<=6*n,'Too many rating cases')
 const seen=new Set()
 function add(kind,scene,items,axis){
   check(settings.includes(scene),'Scene not requested: '+scene)
   questions.push({id:'Q'+String(questions.length+1).padStart(2,'0'),kind,scene,items,axis})
 }
 function custom(o){
   check(o.file&&o.origin&&o.tags&&Object.keys(o.tags).length,'Missing file, origin or tags')
   check(Object.entries(o.tags).every(([k,v])=>/^[a-z][a-z0-9_-]{0,39}$/.test(k)&&k!=='constructor'&&typeof v==='string'&&/^[a-z0-9_-]{1,48}$/.test(v)),'Use lowercase keys and values')
   if(o.origin==='real'){
     check(/^https:\/\/[^\s]+$/.test(o.url)&&o.company&&o.page&&o.rights&&o.title,'Real cases require HTTPS URL, company, page, title and rights basis')
   }else check(['original','provided'].includes(o.origin),'Invalid origin')
   const key=embed(o.file)
   check(!seen.has(key),'Repeated visual: '+o.file)
   seen.add(key)
   return {key,origin:o.origin,tags:o.tags,source:o.origin==='real'?{url:o.url,company:o.company,title:o.title,page:o.page,year:o.year||'—',group:o.group||'other'}:null}
 }
 function art(i,tags){
   return {origin:'original',topic:topics[i%topics.length],index:i%6,photo:photos.length?photos[i%photos.length]:null,tags}
 }
 // Balanced main effects with deterministic variation across formats.
 for(let i=0;i<6*n;i++){
   const o=cases[i],s=o?.scene||settings[i%settings.length]
   if(brandKit&&!o){
     add('rate',s,[art(topicFor(s,i+Math.floor(i/settings.length)),brandKit.rate(i))]); continue
   }
   const tags={}
   Object.keys(axes).forEach((a,j)=>{tags[a]=axes[a][((i*([7,11,5,13,17,19][j])+j*3)%23)<11?0:1]})
   if(!i)tags.layout='split'
   const sample=o?custom(o):art((i+Math.floor(i/6))%topics.length,tags)
   if(!o){
     const family=['clean','bold','editorial','band','clean','editorial','bold','band'][i%8]
     sample.tags.style=family
     if(family==='bold'){sample.tags.layout='split';sample.tags.frame='round';sample.tags.tone='dark'}
     if(family==='editorial')sample.tags.type='serif'
   }
   add('rate',s,[sample])
 }
 for(let i=0;i<3*n;i++){
   const p=c.pairs?.[i]
   if(p){
     const items=p.items.map(custom),[a,b]=items.map(v=>v.tags)
     const diff=[...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>a[k]!==b[k])
     check(items.length===2&&diff.length===1&&diff[0]===p.axis&&a[p.axis]&&b[p.axis],'A/B must vary one tagged axis')
     add('pair',p.scene,items,p.axis)
   }else{
     if(brandKit){
       const {axis,scene,values}=brandKit.pair(i)
       add('pair',scene,values.map(tags=>art(topicFor(scene,i+1),tags)),axis)
       continue
     }
     const axis=Object.keys(axes)[i%6],round=Math.floor(i/6)
     const base={...normal,hue:i%2?'warm':'cool',type:round%2?'serif':'sans',layout:i%3===1?'stack':'split',tone:i%3===2?'dark':'light'}
     const items=axes[axis].map(v=>art(i+1+round,{...base,[axis]:v}))
     if((round+i)%2)items.reverse()
     add('pair',settings[(i+round+1)%settings.length],items,axis)
   }
 }
 for(let i=0;i<n;i++){
   const p=c.finals?.[i]
   if(p){check(p.items.length===4,'Four final options required');add('final',p.scene,p.items.map(custom));continue}
   if(brandKit){
     const s=brandKit.sceneOrder[i%settings.length]
     add('final',s,brandKit.final(i).map(tags=>art(topicFor(s,i+2),tags))); continue
   }
   const opts=[normal,{...normal,tone:'dark',align:'center',layout:'stack'}, {...normal,type:'serif',hue:'warm',layout:'stack'}, {...normal,type:'serif',frame:'round',tone:'dark',hue:'warm',align:'center'}]
   add('final',settings[i%settings.length],opts.map((_,k)=>art(i+2,opts[(k+i)%4])))
 }
 check((c.pairs||[]).length<=3*n&&(c.finals||[]).length<=n,'Too many pairs or finals')
 const total=questions.filter(q=>q.kind==='rate'&&q.items[0].origin==='real').length
 if(!total&&!c.demo&&!c.originalOnly)throw Error('No real sources. Research first or explicitly mark originalOnly.')
 const data={version:1,company,industry,labels,questions,media,sheet,brand:c.brand||company,lang:c.lang==='en'?'en':'zh',real:total,demo:!!c.demo,
   audience:c.audience||'',terms:{...brandKit?.names,...c.terms},identity:brandKit?.profile,rules:c.rules||[],references:c.references||[],slug:c.slug||'studio',report:mode||c.report||'organizer'}
 if(brandKit){
   data.version=2
   data.fonts=[]
   for(const f of c.fonts||[]){
     if(!f.rights||!['heading','body','alt'].includes(f.role)||![400,700].includes(f.weight))throw Error('Font role, weight and rights required')
     const p=fs.realpathSync(path.resolve(dir,f.file)),rel=path.relative(fs.realpathSync(dir),p)
     if(rel.startsWith('..')||path.isAbsolute(rel))throw Error('Keep fonts inside brief folder')
     const b=fs.readFileSync(p)
     if(b.toString('ascii',0,4)!=='wOF2'||b.length>4*1024*1024)throw Error('Expected WOFF2 up to 4 MiB')
     data.fonts.push({role:f.role,weight:f.weight,src:'data:font/woff2;base64,'+b.toString('base64')})
   }
 }
 check(!data.slug.includes('--')&&!data.slug.endsWith('-')&&/^[a-z][a-z0-9-]{0,44}$/.test(data.slug)&&['organizer','visible'].includes(data.report),'Invalid slug or report mode')
 check(data.references.every(r=>/^https:\/\/[^\s]+$/.test(r.url)),'Invalid reference')
 data.id=hash(JSON.stringify({...data,media:Object.keys(media),report:null}))
 return data
}
function render(data){
 const raw=JSON.stringify(data).replace(/</g,'\\u003c')
 return read(path.join(assets,'survey.html')).replace('/*ENGINE*/',()=>read(path.join(assets,'engine.js'))+'\n'+read(path.join(assets,'identity.js'))).replace('/*APP*/',()=>read(path.join(assets,'app.js'))).replace('/*BRIEF*/',()=>raw)
}
if(require.main===module){
 const [file,out,mode]=process.argv.slice(2)
 check(file&&out,'node build.cjs brief.json survey.html [visible|organizer]')
 const d=build(JSON.parse(read(file)),path.dirname(path.resolve(file)),mode)
 const html=render(d)
 fs.writeFileSync(out,html,{flag:'wx'})
 console.log(d.id,d.questions.length,'questions,',d.real,'real,',Math.round(Buffer.byteLength(html)/1024),'KiB',d.report)
}
module.exports={build,render}
