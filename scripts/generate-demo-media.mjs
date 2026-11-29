import { createEspeak } from '@spelling-creator/spellophone';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { DEMO_SCRIPT } from '../src/demoMedia.js';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'public','demo-assets');
await mkdir(out,{recursive:true});
const duration=61;
const engine=await createEspeak();
engine.setVoice('en-us');
const spoken=engine.synthesize(DEMO_SCRIPT);
if(!spoken?.samples?.length)throw new Error('Local eSpeak NG did not return demo voice samples.');
const rate=Number(spoken.sampleRate)||22050;
const targetCount=Math.round(rate*duration);
const source=spoken.samples;
let peak=0;
for(let i=0;i<source.length;i++)peak=Math.max(peak,Math.abs(source[i]));
const normalization=peak>1?1/peak:1;
const voice=new Float32Array(targetCount);
for(let i=0;i<targetCount;i++){
 const pos=i*(source.length-1)/Math.max(1,targetCount-1),a=Math.floor(pos),f=pos-a;
 voice[i]=((source[a]||0)*(1-f)+(source[Math.min(a+1,source.length-1)]||0)*f)*normalization;
}
function wav(samples,sampleRate){
 const buffer=new ArrayBuffer(44+samples.length*2),view=new DataView(buffer);
 const write=(offset,value)=>{for(let i=0;i<value.length;i++)view.setUint8(offset+i,value.charCodeAt(i))};
 write(0,'RIFF');view.setUint32(4,36+samples.length*2,true);write(8,'WAVE');write(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,sampleRate,true);view.setUint32(28,sampleRate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);write(36,'data');view.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++)view.setInt16(44+i*2,Math.max(-1,Math.min(1,samples[i]))*32767,true);
 return Buffer.from(buffer);
}
const music=new Float32Array(targetCount);
for(let i=0;i<targetCount;i++){
 const t=i/rate,envelope=Math.min(1,t/2,(duration-t)/3);
 music[i]=envelope*(.035*Math.sin(2*Math.PI*55*t)+.018*Math.sin(2*Math.PI*82.41*t)+.012*Math.sin(2*Math.PI*110*t)+.006*Math.sin(2*Math.PI*164.8*t));
}
await Promise.all([writeFile(path.join(out,'voice.wav'),wav(voice,rate)),writeFile(path.join(out,'music.wav'),wav(music,rate))]);
process.stdout.write('Generated local demo voice and score: '+duration+' seconds at '+rate+' Hz.\n');
