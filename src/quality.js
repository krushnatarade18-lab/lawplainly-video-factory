export function inspectProject({script='',scenes=[],assets=[],totalDuration}={}) {
 const errors=[],warnings=[],info=[];
 const linkedIds=new Set((scenes||[]).flatMap(s=>s.assetIds||[]));
 const linked=(assets||[]).filter(a=>linkedIds.has(a.id));
 if(!scenes.length)errors.push('No scenes are available to render.');
 if(!String(script).trim())errors.push('The narration script is empty.');
 if(linked.some(a=>a.rights==='restricted'))errors.push('A linked asset is marked DO NOT PUBLISH.');
 if(scenes.some(s=>!String(s.narration||'').trim()))errors.push('At least one scene has no narration text.');
 if(scenes.some(s=>Number(s.duration)<1||!Number.isFinite(Number(s.duration))))errors.push('A scene has an invalid duration.');
 if(scenes.some(s=>Number(s.sourceOut)>0&&Number(s.sourceOut)<=Number(s.sourceIn||0)))errors.push('A visual clip OUT point must be later than its IN point.');
 if(scenes.some(s=>Number(s.audioSourceOut)>0&&Number(s.audioSourceOut)<=Number(s.audioSourceIn||0)))errors.push('An audio clip OUT point must be later than its IN point.');
 if(scenes.some(s=>Number(s.videoSpeed)<.5||Number(s.videoSpeed)>2))errors.push('A clip speed is outside the supported 0.5×–2× range.');
 if(linked.some(a=>!a.rights||a.rights==='unverified'))warnings.push('Some linked media usage rights are unverified.');
 if(scenes.some(s=>!String(s.sourceNotes||'').trim()))warnings.push('Some scenes are missing official-source or fact-check notes.');
 if(!linked.some(a=>a.kind==='video'||a.kind==='image'))warnings.push('No linked visual media: the export will use editorial graphic placeholders.');
 const linkedAudio=linked.filter(a=>a.kind==='audio');if(!linkedAudio.some((a,i)=>(a.role||(i===0?'voice':'music'))==='voice'))warnings.push('No voiceover audio is linked. Narration text is not converted into speech by this renderer.');
 if(scenes.some(s=>String(s.caption||s.narration||'').length>58))warnings.push('Some captions may be too long for comfortable mobile reading.');
 if(scenes.some(s=>['lower-third','stat-card','chapter-card','key-quote'].includes(s.overlayStyle)&&!String(s.overlayText||'').trim()&&s.overlayStyle!=='stat-card'))warnings.push('An editorial overlay has no custom text; check that its fallback text is appropriate.');
 if(scenes.some(s=>Number(s.musicDuck)<0||Number(s.musicDuck)>100))errors.push('Music-under-voice ducking must be between 0% and 100%.');
 const narration=(scenes||[]).map(s=>String(s.narration||'')).join(' ').replace(/\s+/g,' ').trim();
 const expected=String(script).replace(/\s+/g,' ').trim();
 if(expected&&narration!==expected)warnings.push('Scene narration does not exactly match the full script. Check for missing, duplicated or reordered words.');
 const missing=Array.from(linkedIds).filter(id=>!(assets||[]).some(a=>a.id===id));
 if(missing.length)errors.push('One or more scene links point to media that is missing from the library.');
 const duration=Number(totalDuration)||scenes.reduce((n,s)=>n+Math.max(0,Number(s.duration)||0),0);
 if(duration>480)warnings.push('Long mobile render: export shorter scene ranges to reduce memory pressure.');
 if(duration>0&&duration<10)info.push('Short-form section selected; confirm the exported duration is intentional.');
 return {errors,warnings,info,passed:errors.length===0,sceneCount:scenes.length,duration};
}

export async function verifyRenderBlob(blob, expected={}) {
 if(!blob||!blob.size)throw new Error('The test export is empty.');
 const url=URL.createObjectURL(blob),video=document.createElement('video');
 video.muted=true;video.playsInline=true;video.preload='auto';video.src=url;
 const metadata=await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(new Error('Timed out while reading exported video metadata.')),8000);
  video.onloadedmetadata=()=>{clearTimeout(timer);resolve({width:video.videoWidth,height:video.videoHeight,duration:video.duration});};
  video.onerror=()=>{clearTimeout(timer);reject(new Error('The browser could not decode the exported video.'));};
  video.load();
 });
 const checks=[];
 checks.push({label:'Video file is non-empty',passed:blob.size>0,detail:(blob.size/1048576).toFixed(2)+' MB'});
 checks.push({label:'Video dimensions match selected export',passed:metadata.width===expected.width&&metadata.height===expected.height,detail:metadata.width+' × '+metadata.height});
 const durationTolerance=Math.max(1.25,(Number(expected.duration)||0)*.03);const durationReadable=Number.isFinite(metadata.duration)&&metadata.duration>=1;const durationMatches=expected.duration===undefined||(durationReadable&&Math.abs(metadata.duration-Number(expected.duration))<=durationTolerance);checks.push({label:expected.duration===undefined?'Video duration is readable':'Export duration matches selected scene range',passed:durationReadable&&durationMatches,detail:metadata.duration.toFixed(2)+' seconds'+(expected.duration===undefined?'':' decoded · '+Number(expected.duration).toFixed(2)+' seconds expected · ±'+durationTolerance.toFixed(2)+'s tolerance')});
 if(expected.playbackTest!==false){let playback='not tested';
 try{
  const ended=new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Playback test timed out.')),9000);video.onended=()=>{clearTimeout(timer);resolve()};video.onerror=()=>{clearTimeout(timer);reject(new Error('Playback decode failed.'))};});
  await video.play();await ended;playback='passed';
 }catch(error){playback='warning: '+(error?.message||'Playback unavailable');}
 checks.push({label:'Muted browser playback decode',passed:playback==='passed',detail:playback});}else{checks.push({label:'Full-duration playback test',passed:true,detail:'Skipped to avoid replaying the complete export; metadata and duration were checked.'});}
 URL.revokeObjectURL(url);video.pause();video.removeAttribute('src');video.load();
 return {checks,passed:checks.every(c=>c.passed),metadata,bytes:blob.size};
}
