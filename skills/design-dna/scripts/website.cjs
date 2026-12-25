/* Accept rendered-page observations only. No cookies, screenshots, page text or identifiers. */
const fs=require('node:fs')
function sampleVisibleStyles(){
 const rows=new Map()
 for(const e of document.querySelectorAll('h1,h2,h3,h4,button,a,p,li,span,div,strong')){
  const box=e.getBoundingClientRect(),s=getComputedStyle(e)
  if(!box.width||!box.height||s.visibility!=='visible'||s.opacity==='0'||!e.innerText?.trim())continue
  if((e.tagName==='DIV'||e.tagName==='LI')&&e.childElementCount>1)continue
  const size=parseFloat(s.fontSize),bg=s.backgroundColor,fg=s.color
  const role=e.matches('button,[role="button"]')||(e.matches('a')&&!bg.includes('rgba')&&bg!=='rgb(255, 255, 255)')?'button':
    e.matches('h1,h2,h3,h4')||size>=22?'heading':e.matches('a')?'link':'body'
  const font=s.fontFamily.split(',')[0].replace(/["']/g,'').trim()
  const row={role,font,fg,bg,size,weight:s.fontWeight},key=JSON.stringify(row)
  if(!rows.has(key))rows.set(key,{...row,count:0})
  rows.get(key).count++
 }
 return {url:location.origin+location.pathname,styles:[...rows.values()]}
}
function urlOf(input){
 const u=new URL(input)
 if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.search||u.hash)
   throw Error('Use a verified public website URL without credentials or query parameters')
 return u
}
function hex(value){
 if(/^#[a-f0-9]{6}$/i.test(value))return value.toUpperCase()
 const m=/^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*1(?:\.0+)?)?\s*\)$/.exec(value||'')
 if(!m||m.slice(1).some(n=>Number(n)>255))return null
 return '#'+m.slice(1).map(n=>Number(n).toString(16).padStart(2,'0')).join('').toUpperCase()
}
function rank(site,pages){
 const origin=urlOf(site).origin,colors=new Map(),headings=new Map(),bodies=new Map()
 const record=(table,x,w,page,role)=>{
   if(!x)return
   if(!table.has(x))table.set(x,{value:x,score:0,pages:new Set(),roles:new Set()})
   const a=table.get(x)
   a.pages.add(page);a.roles.add(role);a.score+=w
 }
 for(const {url,styles} of pages){
   if(urlOf(url).origin!==origin)throw Error('Review cross-domain sources separately')
   for(const s of styles){
     const n=Math.min(4,Math.max(1,Number(s.count)||1))
     for(const token of ['fg','bg']){
       const x=hex(s[token]);if(!x)continue
       const c=x.slice(1).match(/../g).map(a=>parseInt(a,16))
       if(Math.max(...c)-Math.min(...c)<38||Math.min(...c)>205)continue
       const weight=s.role==='button'&&token==='bg'?9:s.role==='heading'?4:s.role==='link'?2:1
       record(colors,x,n*weight,url,s.role+' '+token)
     }
     if(!/^[\p{L}\p{N} _.-]{1,65}$/u.test(s.font||'')||/icon|symbol|awesome|^inherit$/i.test(s.font))continue
     if(s.role==='heading')record(headings,s.font,n*(/bold/i.test(s.font)||+s.weight>=600?2:1),url,s.role)
     if(s.role==='body')record(bodies,s.font,n,url,s.role)
   }
 }
 const sort=t=>[...t.values()].map(x=>({...x,pages:[...x.pages],roles:[...x.roles]})).sort((a,b)=>b.pages.length-a.pages.length||b.score-a.score)
 const result={colors:sort(colors),headings:sort(headings),body:sort(bodies)}
 return {website:site,pages:pages.map(p=>p.url),primary:result.colors[0]?.value,secondary:result.colors[1]?.value,
         heading:result.headings[0]?.value,body:result.body[0]?.value,evidence:result}
}
if(require.main===module){
 const [file,output]=process.argv.slice(2)
 const c=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))
 fs.writeFileSync(output,JSON.stringify(rank(c.website,c.pages),null,2),{flag:'wx'})
}
module.exports={rank,sampleVisibleStyles,urlOf,hex}
