import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'public','demo-assets');
await mkdir(out,{recursive:true});
const rate=24000,duration=120,count=rate*duration,music=new Float32Array(count);
for(let i=0;i<count;i++){
 const t=i/rate,envelope=Math.min(1,t/2,(duration-t)/3);
 music[i]=envelope*(.035*Math.sin(2*Math.PI*55*t)+.018*Math.sin(2*Math.PI*82.41*t)+.012*Math.sin(2*Math.PI*110*t)+.006*Math.sin(2*Math.PI*164.8*t));
}
const buffer=new ArrayBuffer(44+count*2),view=new DataView(buffer);
const write=(offset,value)=>{for(let i=0;i<value.length;i++)view.setUint8(offset+i,value.charCodeAt(i))};
write(0,'RIFF');view.setUint32(4,36+count*2,true);write(8,'WAVE');write(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);write(36,'data');view.setUint32(40,count*2,true);
for(let i=0;i<count;i++)view.setInt16(44+i*2,Math.max(-1,Math.min(1,music[i]))*32767,true);
await writeFile(path.join(out,'music.wav'),Buffer.from(buffer));
process.stdout.write('Generated original local 120-second ambient score.\n');
