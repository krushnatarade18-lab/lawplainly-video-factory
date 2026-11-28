const DB='lawplainly-media-v1';
const openDB=()=>new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
async function readBlob(id){const db=await openDB();try{return await new Promise((resolve,reject)=>{const r=db.transaction('files').objectStore('files').get(id);r.onsuccess=()=>resolve(r.result?.blob||null);r.onerror=()=>reject(r.error)})}finally{db.close()}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function drawCover(ctx,source,w,h,zoom=1){
 const sw=source.videoWidth||source.naturalWidth||w,sh=source.videoHeight||source.naturalHeight||h;
 if(!sw||!sh)return;
 const scale=Math.max(w/sw,h/sh)*zoom,cw=w/scale,ch=h/scale,sx=(sw-cw)/2,sy=(sh-ch)/2;
 ctx.drawImage(source,sx,sy,cw,ch,0,0,w,h);
}
function drawCaption(ctx,text,position,size,emphasis,w,h,scale=1){
 if(!text)return;
 const font=(size==='small'?30:size==='medium'?38:48)*scale;
 ctx.save();ctx.font='700 '+font+'px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 const words=String(text).split(/\s+/);const lines=[];let line='';
 for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>w*.82&&line){lines.push(line);line=word}else line=test}
 if(line)lines.push(line);
 const lineH=font*1.25,blockH=lines.length*lineH,pad=22;
 const y=position==='top'?h*.12+blockH/2:position==='middle'?h/2:h*.84-blockH/2;
 const widest=Math.min(w*.9,Math.max(...lines.map(x=>ctx.measureText(x).width))+pad*2);
 ctx.fillStyle='rgba(4,8,16,.78)';ctx.fillRect((w-widest)/2,y-blockH/2-pad/2,widest,blockH+pad);
 ctx.fillStyle='#fff';lines.forEach((line,i)=>ctx.fillText(line,w/2,y-blockH/2+lineH*(i+.5),w*.86));
 if(emphasis==='full-line'){ctx.strokeStyle='rgba(245,183,76,.9)';ctx.lineWidth=3;ctx.strokeRect((w-widest)/2,y-blockH/2-pad/2,widest,blockH+pad)}
 ctx.restore();
}
export async function renderProject({scenes,assets,title='LawPlainly Documentary',quality='1080p',onProgress=()=>{}}){
 if(!scenes?.length)throw new Error('Add at least one scene before rendering.');
 if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)throw new Error('This browser does not support local video recording. Try an updated Chrome browser.');
 const mimeCandidates=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
 const mimeType=mimeCandidates.find(t=>MediaRecorder.isTypeSupported(t));
 if(!mimeType)throw new Error('No supported MP4 or WebM recording format was found in this browser.');
 const width=quality==='720p'?1280:1920,height=quality==='720p'?720:1080,scale=width/1280,canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const ctx=canvas.getContext('2d',{alpha:false});const videoStream=canvas.captureStream(30);
 const AudioCtx=window.AudioContext||window.webkitAudioContext;let audioCtx=null,audioDest=null;
 if(AudioCtx){audioCtx=new AudioCtx();audioDest=audioCtx.createMediaStreamDestination();await audioCtx.resume()}
 const stream=new MediaStream([...videoStream.getVideoTracks(),...(audioDest?.stream.getAudioTracks()||[])]);
 const chunks=[];const recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:quality==='720p'?6500000:12000000,audioBitsPerSecond:192000});
 const done=new Promise((resolve,reject)=>{recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};recorder.onerror=()=>reject(new Error('Recording failed. Check available device memory and try a shorter project.'));recorder.onstop=()=>resolve(new Blob(chunks,{type:mimeType}))});
 const assetMap=new Map((assets||[]).map(a=>[a.id,a]));let elapsed=0;const total=scenes.reduce((n,s)=>n+Math.max(1,Number(s.duration)||1),0);
 const stopMedia=[];const persistentMusic=new Map();
 try{
  recorder.start(1000);
  for(let i=0;i<scenes.length;i++){
   const scene=scenes[i],duration=Math.max(1,Number(scene.duration)||1),linked=(scene.assetIds||[]).map(id=>assetMap.get(id)).filter(Boolean);
   let visual=null,visualUrl=null;
   const visualAsset=linked.find(a=>a.kind==='video'||a.kind==='image');
   if(visualAsset){const blob=await readBlob(visualAsset.id);if(blob){visualUrl=URL.createObjectURL(blob);if(visualAsset.kind==='image'){visual=new Image();visual.src=visualUrl;await new Promise((res,rej)=>{visual.onload=res;visual.onerror=rej}).catch(()=>{visual=null})}else{visual=document.createElement('video');visual.src=visualUrl;visual.muted=true;visual.playsInline=true;visual.preload='auto';await new Promise(res=>{visual.onloadeddata=res;visual.onerror=res;visual.load()});visual.play().catch(()=>{})}}}
   const audioAssets=linked.filter(a=>a.kind==='audio'&&a.rights!=='restricted');const audioNodes=[];
   for(let j=0;j<audioAssets.length;j++){const asset=audioAssets[j],role=asset.role||(j===0?'voice':'music');if(role==='music'&&persistentMusic.has(asset.id)){const existing=persistentMusic.get(asset.id);existing.gain.gain.setTargetAtTime(clamp((scene.musicGain??18)/100,0,1.5),audioCtx.currentTime,.18);continue;}const blob=await readBlob(asset.id);if(!blob||!audioCtx)continue;const url=URL.createObjectURL(blob),el=new Audio();el.src=url;el.preload='auto';await new Promise(resolve=>{if(el.readyState>=1)return resolve();el.addEventListener('loadedmetadata',resolve,{once:true});el.addEventListener('error',resolve,{once:true});el.load()});const sourceIn=Math.max(0,Number(scene.audioSourceIn)||0);try{el.currentTime=Math.min(sourceIn,Math.max(0,(el.duration||sourceIn)-0.05))}catch{}const source=audioCtx.createMediaElementSource(el),gain=audioCtx.createGain();const base=(role==='voice'?(scene.voiceGain??100):role==='sfx'?(scene.sfxGain??35):(scene.musicGain??18))/100;gain.gain.setValueAtTime(0,audioCtx.currentTime);gain.gain.linearRampToValueAtTime(clamp(base,0,1.5),audioCtx.currentTime+Math.max(.05,Number(scene.fadeIn)||.05));source.connect(gain);gain.connect(audioDest);if(role==='music'){el.loop=true;persistentMusic.set(asset.id,{el,gain,url});el.play().catch(()=>{});}else{const sourceOut=Math.max(0,Number(scene.audioSourceOut)||0);if(sourceOut>sourceIn)el.addEventListener('timeupdate',()=>{if(el.currentTime>=sourceOut)el.pause()});audioNodes.push({el,gain,url,base,role});}}
   audioNodes.forEach(n=>n.el.play().catch(()=>{}));
   if(visual?.tagName==='VIDEO'){try{const clipIn=Math.max(0,Number(scene.sourceIn)||0);visual.currentTime=Math.min(clipIn,Math.max(0,(visual.duration||clipIn)-0.05));await visual.play()}catch{}}
   const started=performance.now(),durationMs=duration*1000;const transitionText=String(scene.transition||'').toLowerCase();const fadeSeconds=Math.min(0.8,duration/3);
   while(performance.now()-started<durationMs){
    const local=(performance.now()-started)/durationMs,zoom=1+local*.035;if(visual?.tagName==='VIDEO'&&Number(scene.sourceOut)>Number(scene.sourceIn||0)&&visual.currentTime>=Number(scene.sourceOut))visual.pause();
    const grad=ctx.createLinearGradient(0,0,width,height);grad.addColorStop(0,'#101c31');grad.addColorStop(1,'#070a11');ctx.fillStyle=grad;ctx.fillRect(0,0,width,height);
    if(visual){try{if(visual.tagName==='VIDEO'&&visual.readyState>=2)drawCover(ctx,visual,width,height,zoom);else if(visual.tagName==='IMG')drawCover(ctx,visual,width,height,zoom)}catch{}}
    ctx.fillStyle='rgba(3,7,14,.42)';ctx.fillRect(0,0,width,height);
    const fadeIn=transitionText.includes('fade')||transitionText.includes('dissolve')||i===0;const fadeOut=transitionText.includes('fade')||transitionText.includes('dissolve');const fadeAlpha=fadeIn&&local<fadeSeconds/duration?1-Math.max(0,local)/(fadeSeconds/duration):fadeOut&&local>1-fadeSeconds/duration?(local-(1-fadeSeconds/duration))/(fadeSeconds/duration):0;if(fadeAlpha>0){ctx.fillStyle='rgba(0,0,0,'+clamp(fadeAlpha,0,1)+')';ctx.fillRect(0,0,width,height)}
    ctx.fillStyle='#dcae65';ctx.font='600 '+(18*scale)+'px Arial';ctx.textAlign='left';ctx.fillText('LAWPLAINLY  /  DOCUMENTARY',64*scale,68*scale);
    ctx.fillStyle='#fff';ctx.font='700 '+(34*scale)+'px Arial';ctx.textAlign='left';const heading=String(scene.visual||'DOCUMENTARY SCENE').toUpperCase();ctx.fillText(heading.slice(0,54),64*scale,height*.72, width-128*scale);
    drawCaption(ctx,scene.caption||scene.narration,scene.captionPosition||'bottom',scene.captionSize||'large',scene.captionEmphasis||'key-words',width,height,scale);
    ctx.fillStyle='rgba(255,255,255,.65)';ctx.font=(16*scale)+'px Arial';ctx.fillText(String(title||'LAWPLAINLY').slice(0,72),64*scale,height-66*scale,width-128*scale);ctx.fillText('SCENE '+String(i+1).padStart(2,'0')+' / '+scenes.length,64*scale,height-34*scale);ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(64*scale,height-18*scale,width-128*scale,4*scale);ctx.fillStyle='#dcae65';ctx.fillRect(64*scale,height-18*scale,(width-128*scale)*((elapsed+(performance.now()-started)/1000)/total),4*scale);
    await sleep(33);
    onProgress(Math.min(99,Math.round((elapsed+(performance.now()-started)/1000)/total*100)));
   }
   const fade=Math.max(0,Math.min(Number(scene.fadeOut)||0,duration));audioNodes.forEach(n=>{try{n.gain.gain.cancelScheduledValues(audioCtx.currentTime);n.gain.gain.setValueAtTime(n.gain.gain.value,audioCtx.currentTime);n.gain.gain.linearRampToValueAtTime(0,audioCtx.currentTime+fade);setTimeout(()=>{try{n.el.pause();n.el.removeAttribute('src');n.el.load();URL.revokeObjectURL(n.url)}catch{}},fade*1000+80)}catch{}});
   if(visual?.tagName==='VIDEO'){visual.pause();visual.removeAttribute('src');visual.load()}
   if(visualUrl)URL.revokeObjectURL(visualUrl);elapsed+=duration;onProgress(Math.round(elapsed/total*100));
  }
  recorder.stop();const blob=await done;onProgress(100);return {blob,extension:mimeType.includes('mp4')?'mp4':'webm',mimeType};
 }catch(error){if(recorder.state!=='inactive')recorder.stop();await done.catch(()=>{});throw error}
 finally{persistentMusic.forEach(n=>{try{n.gain.gain.setTargetAtTime(0,audioCtx.currentTime,.12);n.el.pause();n.el.removeAttribute('src');n.el.load();URL.revokeObjectURL(n.url)}catch{}});stream.getTracks().forEach(t=>t.stop());if(audioCtx)await audioCtx.close().catch(()=>{})}
}
