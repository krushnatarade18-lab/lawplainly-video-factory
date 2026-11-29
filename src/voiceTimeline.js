const normalize = value => String(value || '').toLowerCase().replace(/[’']/g,"'").match(/[a-z0-9]+(?:'[a-z0-9]+)*/g) || [];

function getAudioBuffer(message){
 const audio=message?.data?.audio;
 if(!audio || typeof audio.getChannelData!=='function' || !Number.isFinite(audio.sampleRate))return null;
 return audio;
}

export function encodeMonoWav(samples,sampleRate=24000){
 const bytes=new ArrayBuffer(44+samples.length*2),view=new DataView(bytes);
 const write=(offset,value)=>{for(let i=0;i<value.length;i++)view.setUint8(offset+i,value.charCodeAt(i))};
 write(0,'RIFF');view.setUint32(4,36+samples.length*2,true);write(8,'WAVE');write(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,sampleRate,true);view.setUint32(28,sampleRate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);write(36,'data');view.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++)view.setInt16(44+i*2,Math.max(-1,Math.min(1,samples[i]))*32767,true);
 return new Blob([bytes],{type:'audio/wav'});
}

export function buildVoiceTimeline(messages,scenes,gapSeconds=.16){
 const valid=(messages||[]).filter(message=>message?.type==='audio'&&getAudioBuffer(message));
 if(!valid.length)throw new Error('The local voice engine returned no decoded audio chunks.');
 const sampleRate=getAudioBuffer(valid[0]).sampleRate;
 if(valid.some(message=>getAudioBuffer(message).sampleRate!==sampleRate))throw new Error('Voice chunks use inconsistent sample rates.');
 const gapSamples=Math.max(0,Math.round(gapSeconds*sampleRate));
 const totalSamples=valid.reduce((sum,message)=>sum+getAudioBuffer(message).length,0)+Math.max(0,valid.length-1)*gapSamples;
 const samples=new Float32Array(totalSamples),words=[],visemes=[];
 let sampleCursor=0;
 for(const message of valid){
  const audio=getAudioBuffer(message),chunkOffset=sampleCursor/sampleRate,channel=audio.getChannelData(0);
  samples.set(channel,sampleCursor);
  const data=message.data||{};
  for(let i=0;i<(data.words||[]).length;i++){
   const start=chunkOffset+(Number(data.wtimes?.[i])||0)/1000;
   const duration=Math.max(0,Number(data.wdurations?.[i])||0)/1000;
   words.push({word:String(data.words[i]),normalized:normalize(data.words[i])[0]||'',start,end:start+duration});
  }
  for(let i=0;i<(data.visemes||[]).length;i++){
   const start=chunkOffset+(Number(data.vtimes?.[i])||0)/1000;
   const duration=Math.max(0,Number(data.vdurations?.[i])||0)/1000;
   visemes.push({viseme:String(data.visemes[i]),start,duration});
  }
  sampleCursor+=audio.length+gapSamples;
 }
 const totalDuration=samples.length/sampleRate;let energy=0;for(let i=0;i<samples.length;i++)energy+=samples[i]*samples[i];const rms=samples.length?Math.sqrt(energy/samples.length):0;if(rms<0.0001)throw new Error('The generated voice audio is silent or too quiet. Retry voice generation before exporting.');
 const sceneWords=(scenes||[]).map(scene=>normalize(scene.narration));
 const boundaries=[];let wordCursor=0;
 for(const tokens of sceneWords){
  let first=-1,last=-1;
  for(const token of tokens){
   let found=-1;
   for(let i=wordCursor;i<Math.min(words.length,wordCursor+18);i++){if(words[i].normalized===token){found=i;break}}
   if(found<0){for(let i=wordCursor;i<words.length;i++){if(words[i].normalized===token){found=i;break}}}
   if(found<0)throw new Error('Could not align the word "'+token+'" in scene '+(boundaries.length+1)+'. Regenerate the voiceover or check the scene narration.');
   if(first<0)first=found;last=found;wordCursor=found+1;
  }
  boundaries.push({first,last});
 }
 if(!boundaries.length||boundaries.some(x=>x.first<0))throw new Error('Could not align generated speech timings with every scene.');
 const starts=boundaries.map((item,index)=>{
  if(item.first>=0)return words[item.first].start;
  const previous=boundaries.slice(0,index).reverse().find(x=>x.last>=0);
  const next=boundaries.slice(index+1).find(x=>x.first>=0);
  if(previous&&next)return (words[previous.last].end+words[next.first].start)/2;
  if(next)return words[next.first].start;
  if(previous)return words[previous.last].end;
  return 0;
 });
 let timelineCursor=0;
 const updated=(scenes||[]).map((scene,index)=>{
  const sourceIn=index===0?0:Math.max(0,Math.min(totalDuration,starts[index]));
  const minimumEnd=Math.min(totalDuration,sourceIn+.25);const sourceOut=index===scenes.length-1?totalDuration:Math.max(minimumEnd,Math.min(totalDuration,starts[index+1]));
  const duration=Math.max(.25,sourceOut-sourceIn);
  const visemeTrack=visemes.filter(item=>item.start+item.duration>=sourceIn&&item.start<=sourceOut).map(item=>({...item,start:Math.max(0,item.start-sourceIn)}));
  const next={...scene,start:timelineCursor,duration,audioSourceIn:sourceIn,audioSourceOut:sourceOut,visemeTrack};
  timelineCursor+=duration;
  return next;
 });
 return {samples,sampleRate,blob:encodeMonoWav(samples,sampleRate),scenes:updated,duration:totalDuration,wordCount:words.length,visemeCount:visemes.length,audioRms:Number(rms.toFixed(6))};
}
