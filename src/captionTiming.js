const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

function syllableWeight(word){
 const clean=String(word||'').toLowerCase().replace(/[^a-z0-9']/g,'');
 if(!clean)return 1;
 const groups=clean.match(/[aeiouy]+/g)||[];
 let syllables=Math.max(1,groups.length);
 if(clean.length>3&&/(e)$/.test(clean)&&!/(le)$/.test(clean))syllables=Math.max(1,syllables-1);
 if(/\b\d+(?:[.,]\d+)*%?\b/.test(clean))syllables=Math.max(2,clean.length*.45);
 return Math.max(1,syllables)+Math.min(1.2,clean.length*.035);
}

export function getCaptionWordIndex(text,progress){
 const words=String(text||'').trim().split(/\s+/).filter(Boolean);
 if(!words.length)return -1;
 if(words.length===1)return 0;
 const weights=words.map((word,index)=>{
  const punctuation=(word.match(/[,.!?;:]+$/)||[])[0]||'';
  const sentenceEnd=punctuation.includes('.')||punctuation.includes('!')||punctuation.includes('?');
  const phraseEnd=punctuation.includes(',')||punctuation.includes(';')||punctuation.includes(':');
  const pause=sentenceEnd?0.9:phraseEnd?0.35:0;
  return syllableWeight(word)+pause;
 });
 const total=weights.reduce((sum,weight)=>sum+weight,0);
 const target=clamp(Number(progress)||0,0,.999999)*total;
 let elapsed=0;
 for(let i=0;i<weights.length;i++){elapsed+=weights[i];if(target<elapsed)return i;}
 return words.length-1;
}
