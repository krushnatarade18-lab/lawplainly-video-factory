import { generateLocalNeuralVoice } from './localVoice.js';
export const DEMO_SCRIPT = `Imagine opening your mailbox and finding a letter that could change your finances.
The headline may sound alarming, but the details matter much more.
Before reacting, identify the government agency behind the announcement.
Read the original notice instead of relying on a social media summary.
Look closely at the date, because legal rules can change over time.
A rule announced today may not apply to every person immediately.
Next, identify who the rule actually covers and who it leaves out.
Small differences in income, location, or timing can change the result.
That is why a headline rarely tells the complete story.
Official documents explain definitions, deadlines, exceptions, and required next steps.
Keep the original notice and any related correspondence together.
If a number appears in the announcement, verify how it was calculated.
A large dollar figure does not automatically mean every person receives money.
A settlement also does not guarantee that an individual can file a claim.
Check whether a claims process has officially opened.
Look for eligibility rules, filing dates, and the administrator's instructions.
Do not pay an unfamiliar person who promises special access.
Use the agency's official website to confirm important updates.
Compare the announcement with the actual legal document when possible.
If the wording is unclear, seek qualified advice before making a decision.
Remember that general information is not a substitute for personal legal advice.
The safest approach is to verify the source and record the effective date.
Separate confirmed facts from predictions, opinions, and unanswered questions.
Do not assume that an online post describes your personal situation.
Take time to understand the rule before taking action.
LawPlainly explains the process so you can make more informed decisions.`;

const DB='lawplainly-media-v1';
const demoBlobs=new Map();
export const getDemoBlob=id=>demoBlobs.get(id)||null;
const escapeXml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
function visualSvg(scene,index){
 const title=escapeXml(scene.visual||'DOCUMENTARY VISUAL'),caption=escapeXml((scene.narration||'').slice(0,100));
 const type=String(scene.visual||'').toLowerCase();
 let art='';
 if(/court|legal|law|judge/.test(type)) art='<path d="M130 270h540M170 270V235h460v35M190 235l210-125 210 125M220 250v-95m90 95v-95m90 95v-95m90 95v-95m90 95v-95" stroke="#d9b16f" stroke-width="15" fill="none"/><path d="M110 290h580" stroke="#91a4bd" stroke-width="8"/>';
 else if(/money|financial|tax|dollar|number/.test(type)) art='<rect x="150" y="95" width="500" height="210" rx="20" fill="#14263b" stroke="#d9b16f" stroke-width="4"/><text x="400" y="220" text-anchor="middle" font-size="88" font-weight="700" fill="#f4f6fb">$</text><path d="M205 260h390M245 285h310" stroke="#d9b16f" stroke-width="8" opacity=".8"/>';
 else if(/document|government|notice|source|letter/.test(type)) art='<rect x="260" y="55" width="280" height="300" rx="10" fill="#e8e5dc"/><path d="M300 110h200M300 150h180M300 190h200M300 230h150M300 270h190" stroke="#40516a" stroke-width="9"/><rect x="290" y="295" width="160" height="24" fill="#d9b16f" opacity=".8"/>';
 else if(/timeline|date|year/.test(type)) art='<path d="M130 210h540" stroke="#9aabc1" stroke-width="8"/>'+[0,1,2,3,4].map((v)=>'<circle cx="'+(150+v*125)+'" cy="210" r="18" fill="#d9b16f"/><path d="M'+(150+v*125)+' 230v65" stroke="#9aabc1" stroke-width="5"/>').join('');
 else if(/map|location|state/.test(type)) art='<path d="M170 120l90-35 80 22 90-17 115 40 55 75-45 85-105 30-90-25-80 20-95-65z" fill="#284765" stroke="#d9b16f" stroke-width="7"/><circle cx="405" cy="205" r="16" fill="#f0c879"/>';
 else art='<rect x="170" y="95" width="460" height="210" rx="18" fill="#13243a" stroke="#d9b16f" stroke-width="3"/><path d="M220 145h360M220 190h280M220 235h330" stroke="#8398b4" stroke-width="10" stroke-linecap="round"/><circle cx="565" cy="260" r="24" fill="#d9b16f"/>';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#172a42"/><stop offset="1" stop-color="#070c15"/></linearGradient></defs><rect width="800" height="450" fill="url(#bg)"/><circle cx="'+(80+(index*79)%650)+'" cy="'+(55+(index*31)%300)+'" r="115" fill="#d9b16f" opacity=".055"/>'+art+'<text x="55" y="390" fill="#d9b16f" font-family="Arial" font-size="17" letter-spacing="3">LAWPLAINLY · ORIGINAL DEMO ART</text><text x="55" y="425" fill="#fff" font-family="Arial" font-size="14">'+title.slice(0,62)+'</text><title>'+caption+'</title></svg>';
 return new Blob([svg],{type:'image/svg+xml'});
}
function pcmToWav(samples,rate){
 const buffer=new ArrayBuffer(44+samples.length*2),view=new DataView(buffer);
 const write=(offset,str)=>{for(let i=0;i<str.length;i++)view.setUint8(offset+i,str.charCodeAt(i))};
 write(0,'RIFF');view.setUint32(4,36+samples.length*2,true);write(8,'WAVE');write(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);write(36,'data');view.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++)view.setInt16(44+i*2,Math.max(-1,Math.min(1,samples[i]))*32767,true);
 return new Blob([buffer],{type:'audio/wav'});
}
function fitSamples(input,rate,seconds){
 const count=Math.round(rate*seconds),out=new Float32Array(count);
 if(!input?.length)return out;
 for(let i=0;i<count;i++){const pos=i*(input.length-1)/Math.max(1,count-1),a=Math.floor(pos),f=pos-a;out[i]=input[a]*(1-f)+(input[Math.min(a+1,input.length-1)]||0)*f;}
 return out;
}
function makeMusic(rate,seconds){
 const count=Math.round(rate*seconds),out=new Float32Array(count);
 for(let i=0;i<count;i++){const t=i/rate,envelope=Math.min(1,t/2,(seconds-t)/3);out[i]=envelope*(.035*Math.sin(2*Math.PI*55*t)+.018*Math.sin(2*Math.PI*82.41*t)+.012*Math.sin(2*Math.PI*110*t)+.006*Math.sin(2*Math.PI*164.8*t));}
 return out;
}
export function createDemoProject(){
 const lines=DEMO_SCRIPT.split(/\n+/).map(s=>s.trim()).filter(Boolean),duration=61/lines.length;
 let cursor=0;
 const scenes=lines.map((narration,i)=>{
  const words=narration.toLowerCase();
  const visual=/court|legal|law|judge/.test(words)?'COURTHOUSE ILLUSTRATION':/money|dollar|finances|income/.test(words)?'FINANCIAL DATA VISUAL':/government|agency|official|notice|document|letter|source/.test(words)?'GOVERNMENT DOCUMENT VISUAL':/date|today|time|deadline|year/.test(words)?'LEGAL TIMELINE VISUAL':/location|state|website/.test(words)?'U.S. MAP ILLUSTRATION':'DOCUMENTARY CONTEXT VISUAL';
  const scene={id:i+1,start:cursor,duration,videoSpeed:1,narration,visual,visualTreatment:'emerald-2.5d',direction:'Original vector documentary illustration with slow camera movement; clearly illustrative, never represented as real footage.',motion:['slow-push-in','pan-left','slow-pull-out','pan-right'][i%4],overlayStyle:/\$|\d/.test(narration)?'stat-card':'none',overlayLabel:'DEMO EXPLAINER',overlayText:'',asset:'Built-in original SVG demo visual',caption:narration.length>56?narration.slice(0,53)+'…':narration,audio:'Built-in local synthetic narration and subtle score',sfx:'None',sfxOffset:.2,transition:i===0?'Fade in':'Cross dissolve',fadeIn:.12,fadeOut:.12,voiceGain:100,musicGain:18,musicDuck:42,sfxGain:0,captionSize:'large',captionPosition:'bottom',captionEmphasis:'key-words',status:'approved',sourceNotes:'DEMO ONLY: illustrative educational sample; no real legal claim or official source is represented.',assetIds:['demo-visual-'+(i+1),'demo-voice','demo-music'],audioSourceIn:cursor,audioSourceOut:cursor+duration};
  cursor+=duration;return scene;
 });
 const assets=lines.map((_,i)=>({id:'demo-visual-'+(i+1),name:'Demo visual '+String(i+1).padStart(2,'0'),type:'image/svg+xml',kind:'image',size:0,sourceUrl:'local-demo://original-vector-art',rights:'owned',notes:'Original illustrative SVG artwork generated locally; not authentic footage or an official document.',role:'visual'}));
 assets.push({id:'demo-voice',name:'Kokoro local neural American English narration.wav',type:'audio/wav',kind:'audio',size:0,sourceUrl:'local-demo://kokoro-neural',rights:'owned',notes:'Generated locally in the browser with the Kokoro neural TTS model. No narration text is sent to a speech API.',role:'voice'});
 assets.push({id:'demo-music',name:'Built-in documentary ambient score.wav',type:'audio/wav',kind:'audio',size:0,sourceUrl:'local-demo://generated-score',rights:'owned',notes:'Original low-volume procedural ambient music generated locally.',role:'music'});
 return {isDemo:true,project:'LawPlainly — Self-contained 61-second Demo',script:DEMO_SCRIPT,style:'Premium American legal documentary · deep emerald-green technical grid · layered 2.5D paper/photo cutouts · dimensional shadows and parallax · kinetic typography with warm-yellow highlights · continuous narration and restrained score.',scenes,assets};
}
export async function ensureDemoMedia(scenes,onProgress=()=>{}){
 if(new URLSearchParams(window.location.search).get('e2e')==='1'){
  const duration=Math.max(1,(scenes||[]).reduce((sum,scene)=>sum+Math.max(0,Number(scene.duration)||0),0));
  const sampleRate=24000,samples=new Float32Array(Math.ceil(sampleRate*duration));
  for(let i=0;i<samples.length;i++){
   const t=i/sampleRate,envelope=Math.min(1,t/0.35,(duration-t)/0.6);
   const pulse=.72+.28*Math.sin(2*Math.PI*.8*t);
   samples[i]=envelope*pulse*(.055*Math.sin(2*Math.PI*220*t)+.018*Math.sin(2*Math.PI*330*t));
  }
  const qaVoice=pcmToWav(samples,sampleRate);
  for(let i=0;i<(scenes||[]).length;i++)demoBlobs.set('demo-visual-'+(i+1),visualSvg(scenes[i],i));
  demoBlobs.set('demo-voice',qaVoice);
  const musicResponse=await fetch((import.meta.env?.BASE_URL||'/')+'demo-assets/music.wav');
  if(!musicResponse.ok)throw new Error('Built-in demo music is missing.');
  demoBlobs.set('demo-music',await musicResponse.blob());
  onProgress(1);
  return {qaFixture:true,voiceDuration:duration,voiceSize:qaVoice.size,scenes,wordCount:0,visemeCount:0,speakingRateWpm:0};
 }
 const base=import.meta.env?.BASE_URL||'/';
 const response=await fetch(base+'demo-assets/music.wav');
 if(!response.ok)throw new Error('Built-in demo music is missing.');
 const music=await response.blob();
 const generated=await generateLocalNeuralVoice(DEMO_SCRIPT,scenes,onProgress);
 for(let i=0;i<(scenes||[]).length;i++)demoBlobs.set('demo-visual-'+(i+1),visualSvg(generated.scenes[i]||scenes[i],i));
 demoBlobs.set('demo-voice',generated.blob);
 demoBlobs.set('demo-music',music);
 return {voiceDuration:generated.duration,musicDuration:120,assetCount:demoBlobs.size,scenes:generated.scenes,wordCount:generated.wordCount,visemeCount:generated.visemeCount,voiceSize:generated.blob.size,speakingRateWpm:generated.speakingRateWpm};
}
