export function buildChapterFiles(scenes=[]){
 const list=Array.isArray(scenes)?scenes:[];
 const entries=list.filter(s=>String(s.chapterTitle||'').trim()).map(s=>({
  start:Math.max(0,Number(s.start)||0),
  title:String(s.chapterTitle).trim().replace(/[\r\n]+/g,' ').slice(0,90),
  url:String(s.chapterSourceUrl||'').trim()
 })).sort((a,b)=>a.start-b.start);
 if(!entries.length)return {chapters:'',sources:'',count:0,warnings:['Add a chapter title to at least one scene.']};
 if(entries[0].start>0)entries.unshift({start:0,title:'Introduction',url:''});
 const stamp=seconds=>{const n=Math.max(0,Math.floor(seconds)),h=Math.floor(n/3600),m=Math.floor((n%3600)/60),sec=n%60;return h>0?[h,m,sec].map(v=>String(v).padStart(2,'0')).join(':'):[m,sec].map(v=>String(v).padStart(2,'0')).join(':');};
 const chapters=entries.map(e=>stamp(e.start)+' '+e.title).join('\n');
 const sources=entries.filter(e=>e.url).map(e=>stamp(e.start)+' | '+e.title+'\n'+e.url).join('\n\n');
 const duration=list.reduce((sum,s)=>sum+(Number(s.duration)||0),0);
 const warnings=[];
 if(entries.length<3)warnings.push('YouTube chapters generally require at least three timestamps.');
 if(entries.some((e,i)=>i<entries.length-1&&entries[i+1].start-e.start<10))warnings.push('One or more chapters are less than 10 seconds apart.');
 if(duration-entries[entries.length-1].start<10)warnings.push('The final chapter has less than 10 seconds remaining.');
 return {chapters,sources,count:entries.length,warnings};
}
