/* Organizer intake only. This module performs no network or storage operations. */
const {urlOf}=require('./website.cjs')
const filled=x=>typeof x==='string'&&x.trim().length>0
function intake(c={}){
 const fields=[]
 const s=c.intake||{}
 if(!filled(c.company))fields.push('company')
 if(!s.mode)fields.push('website')
 if(fields.length){
   if(!c.scenes?.length)fields.push('formats')
   return {stage:'ask',fields}
 }
 if(s.mode==='lookup')return {stage:'search',company:c.company}
 if(s.mode==='none'){
   if(c.website||c.observations?.length)return {stage:'resolve',fields:['website']}
   if(!filled(c.industry))return {stage:'ask',fields:['industry']}
   if(!c.identity?.primary&&!filled(c.unbrandedReason))return {stage:'ask',fields:['brandMaterialsOrUnbranded']}
   if(c.identity&&!c.identity.primary)return {stage:'resolve',fields:['identity']}
   return {stage:'ready',source:'offline'}
 }
 if(!['candidate','provided','confirmed'].includes(s.mode)||!filled(c.website))
   return {stage:'ask',fields:['website']}
 let target
 try{target=urlOf(c.website).href}catch{return {stage:'resolve',fields:['website']}}
 if(s.mode==='candidate'||s.selectedUrl!==target)return {stage:'confirm',url:target}
 return {stage:'ready',source:s.mode,url:target}
}
if(require.main===module){
 const file=process.argv[2]
 const data=file?JSON.parse(require('node:fs').readFileSync(file,'utf8').replace(/^\uFEFF/,'')):{}
 console.log(JSON.stringify(intake(data)))
}
module.exports={intake}
