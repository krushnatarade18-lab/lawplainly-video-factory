import { getDemoBlob } from './demoMedia.js';
import { getCaptionWordIndex, getCaptionMotionState } from './captionTiming.js';

const DB='lawplainly-media-v1';
const openDB=()=>new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
async function readBlob(id){const demo=getDemoBlob(id);if(demo)return demo;const db=await openDB();try{return await new Promise((resolve,reject)=>{const r=db.transaction('files').objectStore('files').get(id);r.onsuccess=()=>resolve(r.result?.blob||null);r.onerror=()=>reject(r.error)})}finally{db.close()}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// Resolve one continuous narration recording across multiple scene clips.
// Explicit source IN/OUT values always win; auto-slicing is used only when a
// shared voice file spans the full project and the scene has untouched defaults.
export function resolveVoiceAudioRange({scene,elapsed,total,sourceDuration,sharedUsageCount=1}={}){
 const sourceIn=Math.max(0,Number(scene?.audioSourceIn)||0);
 const sourceOut=Math.max(0,Number(scene?.audioSourceOut)||0);
 const sceneDuration=Math.max(1,Number(scene?.duration)||1);
 const tolerance=Math.max(.75,(Number(total)||0)*.01);
 const canAutoSlice=sharedUsageCount>1&&sourceIn===0&&sourceOut===0&&
  Number.isFinite(Number(sourceDuration))&&Number(sourceDuration)>=(Number(total)||0)-tolerance;
 if(!canAutoSlice)return {sourceIn,sourceOut,automatic:false};
 const start=clamp(Number(elapsed)||0,0,Number(sourceDuration));
 const end=clamp((Number(elapsed)||0)+sceneDuration,0,Number(sourceDuration));
 return {sourceIn:start,sourceOut:end,automatic:true};
}
function cameraMotion(name,p){const t=clamp(p,0,1),ease=t*t*(3-2*t);switch(name){case 'slow-pull-out':return {zoom:1.12-.12*ease,x:0,y:0};case 'pan-left':return {zoom:1.12,x:-.7*ease,y:0};case 'pan-right':return {zoom:1.12,x:.7*ease,y:0};case 'drift-up':return {zoom:1.12,x:0,y:-.65*ease};case 'drift-down':return {zoom:1.12,x:0,y:.65*ease};case 'subtle-handheld':return {zoom:1.045+Math.sin(t*19)*.008,x:Math.sin(t*23)*.035,y:Math.cos(t*17)*.025};case 'static':return {zoom:1,x:0,y:0};default:return {zoom:1+.12*ease,x:0,y:0}}}
export function resolveParallaxState(progress=0,settings={}){
 const t=clamp(Number(progress)||0,0,1),depth=clamp(Number(settings.parallaxDepth??55),0,100)/100,speed=clamp(Number(settings.parallaxSpeed??100),25,200)/100;
 const phase=t*Math.PI*2*speed,mode=settings.parallaxDirection||'diagonal',wave=Math.sin(phase),cross=Math.cos(phase*.72);
 const horizontal=mode!=='vertical',vertical=mode!=='horizontal';
 return {depth,backgroundX:horizontal?(wave*2.5*depth||0):0,backgroundY:vertical?(cross*2*depth||0):0,foregroundX:horizontal?(wave*8*depth||0):0,foregroundY:vertical?(cross*6*depth||0):0,characterX:horizontal?(wave*13*depth||0):0,characterY:vertical?(cross*9*depth||0):0,foregroundScale:1+depth*.008,characterScale:1+depth*.012,progress:t};
}
export function resolveCameraMotionState(name='slow-push-in',progress=0,settings={}){
 const t=clamp(Number(progress)||0,0,1),ease=t*t*(3-2*t),base=cameraMotion(name,t);
 const start=Number.isFinite(Number(settings.cameraStartZoom))?clamp(Number(settings.cameraStartZoom)/100,1,1.35):cameraMotion(name,0).zoom;
 const end=Number.isFinite(Number(settings.cameraEndZoom))?clamp(Number(settings.cameraEndZoom)/100,1,1.35):cameraMotion(name,1).zoom;
 const hasStart=settings.cameraStartZoom!==undefined&&settings.cameraStartZoom!==null;
 const hasEnd=settings.cameraEndZoom!==undefined&&settings.cameraEndZoom!==null;
 const zoom=hasStart||hasEnd?start+(end-start)*ease:base.zoom;
 const intensity=clamp(Number.isFinite(Number(settings.cameraMotionIntensity))?Number(settings.cameraMotionIntensity):1,0,1);
 const panX=clamp(Number(settings.cameraPanX)||0,-100,100)/100,panY=clamp(Number(settings.cameraPanY)||0,-100,100)/100;
 return {zoom:clamp(1+(zoom-1)*intensity,1,1.35),x:clamp((base.x+panX)*intensity,-1,1),y:clamp((base.y+panY)*intensity,-1,1),progress:t,easedProgress:ease,intensity};
}
function drawCover(ctx,source,w,h,zoom=1,panX=0,panY=0){
 const sw=source.videoWidth||source.naturalWidth||w,sh=source.videoHeight||source.naturalHeight||h;
 if(!sw||!sh)return;
 const scale=Math.max(w/sw,h/sh)*zoom,cw=w/scale,ch=h/scale,sx=(sw-cw)/2+(sw-cw)*clamp(panX,-1,1)/2,sy=(sh-ch)/2+(sh-ch)*clamp(panY,-1,1)/2;
 ctx.drawImage(source,sx,sy,cw,ch,0,0,w,h);
}
function drawReferenceBackdrop(ctx,w,h,t,scale=1,parallax={}){
 const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#073b2d');g.addColorStop(.48,'#07513a');g.addColorStop(1,'#021d18');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.globalAlpha=.16;ctx.strokeStyle='#b7d7bd';ctx.lineWidth=1*scale;
 const step=34*scale,shift=(t*9*scale+(parallax.x||0))%step,shiftY=(t*9*scale+(parallax.y||0))%step;
 for(let x=-step+shift;x<w+step;x+=step){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
 for(let y=-step;y<h+step;y+=step){ctx.beginPath();ctx.moveTo(0,y+shiftY);ctx.lineTo(w,y+shiftY);ctx.stroke()}
 const beam=ctx.createLinearGradient(w*(.15+t*.12),0,w*(.65+t*.12),h);beam.addColorStop(0,'rgba(180,225,184,0)');beam.addColorStop(.5,'rgba(180,225,184,.10)');beam.addColorStop(1,'rgba(180,225,184,0)');ctx.fillStyle=beam;ctx.fillRect(0,0,w,h);
 const vignette=ctx.createRadialGradient(w*.5,h*.45,Math.min(w,h)*.12,w*.5,h*.45,Math.max(w,h)*.72);vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,0,0,.42)');ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);ctx.restore();
}
function roundedRect(ctx,x,y,w,h,r){
 const q=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+q,y);ctx.arcTo(x+w,y,x+w,y+h,q);ctx.arcTo(x+w,y+h,x,y+h,q);ctx.arcTo(x,y+h,x,y,q);ctx.arcTo(x,y,x+w,y,q);ctx.closePath();
}
function drawMotionIcon(ctx,kind,cx,cy,size,progress,scale=1){
 const gold='#e9c84b',mint='#a7d7b7',line='#e6eee6',s=size;
 ctx.save();ctx.translate(cx,cy);ctx.scale(s/100,s/100);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=mint;ctx.lineWidth=4;
 if(kind==='money'){
  ctx.beginPath();ctx.arc(0,0,34,0,Math.PI*2);ctx.stroke();ctx.fillStyle=gold;ctx.font='700 48px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String.fromCharCode(36),0,2);
  ctx.strokeStyle=gold;ctx.beginPath();ctx.arc(0,0,45,-Math.PI*.8,-Math.PI*.8+Math.PI*(.4+progress*.5));ctx.stroke();
 }else if(kind==='court'){
  ctx.strokeStyle=line;ctx.beginPath();ctx.moveTo(-42,-20);ctx.lineTo(0,-44);ctx.lineTo(42,-20);ctx.moveTo(-47,-17);ctx.lineTo(47,-17);ctx.moveTo(-45,34);ctx.lineTo(45,34);for(let x of [-35,-12,12,35]){ctx.moveTo(x,26);ctx.lineTo(x,-12)}ctx.stroke();ctx.strokeStyle=gold;ctx.beginPath();ctx.moveTo(-48,40);ctx.lineTo(48,40);ctx.stroke();
 }else if(kind==='timeline'){
  ctx.strokeStyle=line;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-44,0);ctx.lineTo(44,0);ctx.stroke();for(let i=0;i<4;i++){ctx.fillStyle=i/3<=progress?gold:mint;ctx.beginPath();ctx.arc(-42+i*28,0,7,0,Math.PI*2);ctx.fill()}
 }else if(kind==='check'){
  ctx.strokeStyle=line;roundedRect(ctx,-35,-43,70,86,8);ctx.stroke();for(let i=0;i<3;i++){ctx.strokeStyle=i/3<=progress?gold:mint;ctx.beginPath();ctx.moveTo(-20,-20+i*23);ctx.lineTo(-12,-12+i*23);ctx.lineTo(0,-27+i*23);ctx.stroke();ctx.strokeStyle=line;ctx.beginPath();ctx.moveTo(9,-18+i*23);ctx.lineTo(23,-18+i*23);ctx.stroke()}
 }else if(kind==='map'){
  ctx.strokeStyle=line;ctx.beginPath();ctx.moveTo(-40,-30);ctx.lineTo(-12,-42);ctx.lineTo(14,-27);ctx.lineTo(40,-40);ctx.lineTo(40,30);ctx.lineTo(14,42);ctx.lineTo(-12,27);ctx.lineTo(-40,40);ctx.closePath();ctx.stroke();ctx.strokeStyle=gold;ctx.beginPath();ctx.arc(5,-4,13,0,Math.PI*2);ctx.stroke();
 }else{
  ctx.strokeStyle=line;ctx.beginPath();ctx.arc(0,-23,15,0,Math.PI*2);ctx.moveTo(-32,40);ctx.quadraticCurveTo(-30,-2,0,-2);ctx.quadraticCurveTo(30,-2,32,40);ctx.stroke();ctx.strokeStyle=gold;ctx.beginPath();ctx.moveTo(-42,42);ctx.lineTo(42,42);ctx.stroke();
 }
 ctx.restore();
}
function drawReferenceMotionPack(ctx,scene,t,w,h,scale=1){
 const type=String(scene.visual||'').toLowerCase(),narration=String(scene.narration||'');
 const kind=/money|financial|tax|dollar|cost|number|payment|refund|insurance|loan/.test(type)?'money':/court|judge|legal|law/.test(type)?'court':/timeline|date|year|deadline/.test(type)?'timeline':/eligib|process|step|warning|check|consumer/.test(type)?'check':/map|state|country|border|location/.test(type)?'map':'person';
 const title=kind==='money'?'THE MONEY':kind==='court'?'THE LAW':kind==='timeline'?'KEY DATES':kind==='check'?'WHAT TO CHECK':kind==='map'?'WHERE IT APPLIES':'THE BIG PICTURE';
 const ease=1-Math.pow(1-clamp(t/.28,0,1),3),x=w*.08-(1-ease)*w*.12,y=h*.31,width=w*.39,height=h*.34;
 ctx.save();ctx.globalAlpha=.98;ctx.shadowColor='rgba(0,0,0,.42)';ctx.shadowBlur=24*scale;ctx.shadowOffsetX=8*scale;ctx.shadowOffsetY=13*scale;
 roundedRect(ctx,x,y,width,height,18*scale);ctx.fillStyle='rgba(2,26,20,.88)';ctx.fill();ctx.shadowColor='transparent';ctx.strokeStyle='rgba(185,222,190,.5)';ctx.lineWidth=1.5*scale;ctx.stroke();
 ctx.fillStyle='#e9c84b';ctx.fillRect(x+18*scale,y+18*scale,5*scale,22*scale);ctx.font='700 '+(15*scale)+'px Arial';ctx.fillText(title,x+34*scale,y+35*scale,width-50*scale);
 drawMotionIcon(ctx,kind,x+width*.25,y+height*.61,Math.min(width,height)*.48,ease,scale);
 const nums=(narration.match(/\$[\d,]+(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?%?\b/g)||[]).slice(0,2);
 ctx.textAlign='left';ctx.fillStyle='#f4f2e8';ctx.font='700 '+(kind==='money'?27:19)*scale+'px Arial';
 ctx.fillText(kind==='money'?(nums[0]||'FINANCIAL FACT'):kind==='timeline'?(nums[0]||'DATE CHECK'):kind==='court'?'COURT / AGENCY':kind==='check'?'STEP-BY-STEP':'EXPLAINED SIMPLY',x+width*.47,y+height*.56,width*.48);
 ctx.fillStyle='rgba(232,242,231,.68)';ctx.font='400 '+(11*scale)+'px Arial';ctx.fillText(nums[1]||'PRIMARY-FACT VISUAL',x+width*.47,y+height*.73,width*.48);
 const barW=width*.42;ctx.fillStyle='rgba(200,230,205,.18)';roundedRect(ctx,x+width*.47,y+height*.82,barW,5*scale,3*scale);ctx.fill();ctx.fillStyle='#e9c84b';roundedRect(ctx,x+width*.47,y+height*.82,barW*ease,5*scale,3*scale);ctx.fill();
 ctx.restore();
 for(let i=0;i<3;i++){const phase=(t*1.3+i*.34)%1,px=w*(.48+i*.055)+Math.sin(t*2+i)*8*scale,py=h*(.76-phase*.16);ctx.save();ctx.globalAlpha=.22+(1-phase)*.28;ctx.translate(px,py);ctx.rotate((i-1)*.12+Math.sin(t*2+i)*.025);ctx.fillStyle=i===1?'#e9c84b':'#dfe9dd';ctx.fillRect(-20*scale,-13*scale,40*scale,26*scale);ctx.fillStyle='#284334';ctx.fillRect(-13*scale,-5*scale,26*scale,2*scale);ctx.fillRect(-13*scale,1*scale,19*scale,2*scale);ctx.restore()}
}
export function resolveVisemeMouthState(track=[],time=0){
 const t=Math.max(0,Number(time)||0),items=Array.isArray(track)?track:[];
 const active=items.find(item=>t>=Number(item.start||0)&&t<=Number(item.start||0)+Math.max(.025,Number(item.duration)||0));
 if(!active)return {viseme:'sil',open:0,width:1,round:0,speaking:false};
 const key=String(active.viseme||'sil').toLowerCase();
 const shapes={
  pp:{open:.025,width:.68,round:0},mm:{open:.015,width:.65,round:0},ff:{open:.13,width:.78,round:0},vv:{open:.15,width:.82,round:0},
  th:{open:.22,width:.86,round:0},dd:{open:.28,width:.92,round:0},kk:{open:.3,width:.96,round:0},ch:{open:.16,width:.9,round:0},ss:{open:.1,width:1.05,round:0},
  nn:{open:.12,width:.92,round:0},rr:{open:.25,width:.95,round:0},aa:{open:.88,width:1.12,round:0},e:{open:.43,width:1.15,round:0},
  i:{open:.2,width:1.2,round:0},o:{open:.5,width:.72,round:1},u:{open:.28,width:.58,round:1},sil:{open:0,width:1,round:0}
 };
 const shape=shapes[key]||shapes.sil;
 return {...shape,viseme:key,speaking:shape.open>.035};
}

export function resolveCharacterMotionState(profile={},time=0){
 const t=Math.max(0,Number(time)||0);
 const gesture=['explain','point','emphasis','listen'].includes(profile.gesture)?profile.gesture:'explain';
 const expression=['neutral','concerned','confident','serious'].includes(profile.expression)?profile.expression:'neutral';
 const intensity=Math.max(0,Math.min(1,Number.isFinite(Number(profile.motionIntensity))?Number(profile.motionIntensity):.65));
 const phase=(Math.sin(t*2.15)+1)/2;
 const blink=Math.abs(Math.sin(t*3.7+0.4))>.985;
 const measured=Number.isFinite(Number(profile.speakingLevel))?clamp(Number(profile.speakingLevel),0,1):null;
 const viseme=Array.isArray(profile.visemeTrack)?resolveVisemeMouthState(profile.visemeTrack,profile.speechTime):null;
 const speaking=profile.speaking===false?false:viseme?viseme.speaking:measured!==null?measured>.012:Math.sin(t*8.5)+Math.sin(t*17.3)>.25;
 const mouthOpen=profile.speaking===false?0:viseme?viseme.open:measured!==null?clamp((measured-.006)*34,0,1):speaking?(.35+Math.abs(Math.sin(t*8))*.65):0;
 const mouthWidth=viseme?.width??1,mouthRound=viseme?.round??0;
 return {gesture,expression,phase,blink,speaking,mouthOpen,mouthWidth,mouthRound,intensity,breath:Math.sin(t*2.4)*1.4*intensity||0,headTilt:Math.sin(t*1.15)*.012*intensity||0,shoulderSway:Math.sin(t*1.8)*2.2*intensity||0};
}

function drawCharacterIllustration(ctx,profile,t,w,h,scale=1,parallax={}){
 if(!profile)return;
 const palettes={host:['#172b46','#c58e6d'],attorney:['#293a4b','#c9a27b'],judge:['#191e25','#d5aa80'],official:['#243d59','#c58e6d'],'business-owner':['#4b5148','#b8795b'],worker:['#344c48','#a96f50'],family:['#344b60','#d39a72'],consumer:['#314c42','#edc5a0']};
 const [coat,defaultSkin]=palettes[profile.role]||palettes.consumer,skin=profile.skinTone||defaultSkin,cx=w*.78+Math.sin(t*1.1)*w*.005+(parallax.x||0),cy=h*.56+(parallax.y||0),unit=Math.min(w,h)*.0032;
 const motion=resolveCharacterMotionState(profile,t),gestureLift=(motion.gesture==='listen'?0:motion.gesture==='point'?motion.phase*17:motion.gesture==='emphasis'?Math.sin(t*3.8)*11:Math.sin(t*2.2)*8)*motion.intensity;
 ctx.save();ctx.globalAlpha=.98;ctx.translate(cx,cy+motion.shoulderSway);ctx.rotate(motion.headTilt);ctx.scale(unit*(parallax.scale||1),unit*(parallax.scale||1));
 // soft dimensional portrait stage
 ctx.shadowColor='rgba(0,0,0,.42)';ctx.shadowBlur=26/scale;ctx.shadowOffsetY=10/scale;
 ctx.fillStyle='rgba(4,28,22,.78)';roundedRect(ctx,-83,-128,166,260,20);ctx.fill();ctx.shadowColor='transparent';ctx.strokeStyle='rgba(210,226,204,.42)';ctx.lineWidth=1.5;ctx.stroke();
 if(profile.role==='host'){const halo=ctx.createRadialGradient(0,-40,8,0,-40,92);halo.addColorStop(0,'rgba(219,180,103,.22)');halo.addColorStop(1,'rgba(219,180,103,0)');ctx.fillStyle=halo;ctx.beginPath();ctx.arc(0,-40,92,0,Math.PI*2);ctx.fill();ctx.strokeStyle='rgba(225,190,119,.34)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,-40,57,Math.PI*1.12,Math.PI*1.88);ctx.stroke();}
 // torso with gently shaded clothing
 ctx.fillStyle=profile.wardrobeColor||coat;ctx.beginPath();ctx.moveTo(-66,118);ctx.quadraticCurveTo(-60,34,-28,25);ctx.lineTo(28,25);ctx.quadraticCurveTo(60,34,66,118);ctx.closePath();ctx.fill();
 const cloth=ctx.createLinearGradient(-60,30,60,120);cloth.addColorStop(0,'rgba(255,255,255,.16)');cloth.addColorStop(1,'rgba(0,0,0,.32)');ctx.fillStyle=cloth;ctx.fill();
 // Animated arms remain inside the portrait stage and use restrained presenter gestures.
 ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=profile.wardrobeColor||coat;ctx.lineWidth=17;
 ctx.beginPath();ctx.moveTo(-45,48);ctx.quadraticCurveTo(-64,64,-53,100);ctx.stroke();
 ctx.beginPath();ctx.moveTo(45,48);
 if(motion.gesture==='point'){ctx.quadraticCurveTo(66,35-gestureLift,65,8-gestureLift)}
 else if(motion.gesture==='listen'){ctx.quadraticCurveTo(62,68,48,93)}
 else{ctx.quadraticCurveTo(64,47-gestureLift,57,78-gestureLift)}
 ctx.stroke();
 ctx.fillStyle=skin;ctx.beginPath();ctx.arc(-53,101,8,0,Math.PI*2);ctx.fill();
 const handY=motion.gesture==='listen'?91:motion.gesture==='point'?8-gestureLift:78-gestureLift;
 ctx.beginPath();ctx.arc(motion.gesture==='point'?65:57,handY,8,0,Math.PI*2);ctx.fill();
 if(motion.gesture==='point'){ctx.strokeStyle=skin;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(65,handY);ctx.lineTo(74,handY-17);ctx.stroke()}
 // neck and face
 ctx.fillStyle=skin;ctx.fillRect(-12,7,24,27);ctx.beginPath();ctx.ellipse(0,-35,37,48,0,0,Math.PI*2);ctx.fill();
 const faceShade=ctx.createLinearGradient(-35,-35,35,-5);faceShade.addColorStop(0,'rgba(255,255,255,.18)');faceShade.addColorStop(1,'rgba(52,28,20,.18)');ctx.fillStyle=faceShade;ctx.beginPath();ctx.ellipse(0,-35,37,48,0,0,Math.PI*2);ctx.fill();
 // hair silhouette and simple, non-photoreal facial details
 ctx.fillStyle=profile.hairTone||'#29231f';ctx.beginPath();ctx.ellipse(0,-67,38,20,0,Math.PI,Math.PI*2);ctx.lineTo(37,-42);ctx.quadraticCurveTo(23,-55,12,-57);ctx.quadraticCurveTo(-8,-49,-36,-39);ctx.closePath();ctx.fill();
 const blink=motion.blink;
 ctx.fillStyle='rgba(30,27,24,.82)';ctx.beginPath();if(blink){ctx.fillRect(-17,-34,8,2);ctx.fillRect(9,-34,8,2)}else{ctx.ellipse(-13,-34,3,2.5,0,0,Math.PI*2);ctx.ellipse(13,-34,3,2.5,0,0,Math.PI*2)}ctx.fill();
 if(profile.role==='host'){ctx.strokeStyle='#d7bd83';ctx.lineWidth=2;roundedRect(ctx,-25,-43,22,17,5);ctx.stroke();roundedRect(ctx,3,-43,22,17,5);ctx.stroke();ctx.beginPath();ctx.moveTo(-3,-35);ctx.lineTo(3,-35);ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-20,-40);ctx.lineTo(-12,-40);ctx.moveTo(8,-40);ctx.lineTo(16,-40);ctx.stroke();ctx.fillStyle='rgba(90,59,45,.28)';ctx.beginPath();ctx.moveTo(0,-29);ctx.lineTo(-2,-18);ctx.lineTo(3,-18);ctx.fill();}
 // Expression presets adjust brows and mouth without changing character identity.
 const browY=motion.expression==='concerned'?-45:motion.expression==='confident'?-40:-43;
 ctx.strokeStyle='#3a2b25';ctx.lineWidth=3;ctx.beginPath();
 ctx.moveTo(-19,browY);ctx.lineTo(-7,browY+(motion.expression==='concerned'?4:0));
 ctx.moveTo(7,browY+(motion.expression==='concerned'?4:0));ctx.lineTo(19,browY);ctx.stroke();
 if(motion.expression==='serious'){ctx.beginPath();ctx.moveTo(-7,-8);ctx.lineTo(7,-8);ctx.stroke()}
 else if(motion.speaking){ctx.fillStyle='rgba(75,35,31,.96)';ctx.beginPath();ctx.ellipse(0,-11,4.4*motion.mouthWidth,1.2+motion.mouthOpen*5.8,0,0,Math.PI*2);ctx.fill();if(motion.mouthOpen>.18){ctx.fillStyle='rgba(248,226,211,.92)';ctx.fillRect(-2.5*motion.mouthWidth,-12.2,5*motion.mouthWidth,1.2);ctx.fillStyle='rgba(35,18,17,.65)';ctx.beginPath();ctx.ellipse(0,-9.2,2.3*motion.mouthWidth,Math.max(.4,motion.mouthOpen*2.2),0,0,Math.PI*2);ctx.fill()}}
 else{ctx.beginPath();ctx.moveTo(-7,-12);ctx.quadraticCurveTo(0,motion.expression==='concerned'?-8:-7,8,-12);ctx.stroke()}
 // Restrained breathing and shoulder movement.
 ctx.strokeStyle='rgba(225,236,223,.16)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-48,86+motion.breath);ctx.quadraticCurveTo(0,76+motion.breath,48,86+motion.breath);ctx.stroke();
 if(profile.role==='host'){
  // Signature host tailoring: crisp jacket lapels, bright shirt, gold tie and pocket square.
  ctx.fillStyle='#e8e4d9';ctx.beginPath();ctx.moveTo(-20,27);ctx.lineTo(-3,42);ctx.lineTo(-13,91);ctx.lineTo(-39,49);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(20,27);ctx.lineTo(3,42);ctx.lineTo(13,91);ctx.lineTo(39,49);ctx.closePath();ctx.fill();
  ctx.fillStyle='#d9b35d';ctx.beginPath();ctx.moveTo(-5,42);ctx.lineTo(5,42);ctx.lineTo(7,76);ctx.lineTo(0,85);ctx.lineTo(-7,76);ctx.closePath();ctx.fill();
  ctx.fillStyle='#f0d28d';ctx.fillRect(27,48,8,3);
 }
 if(profile.role==='judge'){ctx.fillStyle='#20242a';ctx.beginPath();ctx.moveTo(-42,-53);ctx.lineTo(-31,-78);ctx.lineTo(31,-78);ctx.lineTo(42,-53);ctx.closePath();ctx.fill()}
 if(profile.role==='host'||profile.role==='attorney'||profile.role==='official'){ctx.fillStyle='#e8e4d9';ctx.beginPath();ctx.moveTo(-12,28);ctx.lineTo(0,45);ctx.lineTo(12,28);ctx.fill();ctx.fillStyle='#d4b35d';ctx.fillRect(-3,44,6,32)}
 ctx.restore();
 // lower third label
 ctx.save();ctx.font='700 '+(13*scale)+'px Arial';ctx.fillStyle='#e9c84b';ctx.fillText(String(profile.label||profile.role||'PRESENTER').toUpperCase(),w*.66,h*.82,w*.28);ctx.fillStyle='rgba(238,244,235,.7)';ctx.font=(10*scale)+'px Arial';ctx.fillText(profile.role==='host'?'LAWPLAINLY · YOUR LEGAL EXPLAINER':'ILLUSTRATIVE CHARACTER',w*.66,h*.85,w*.31);ctx.restore();
}
function drawReferenceGraphic(ctx,scene,t,w,h,scale=1){
 const type=String(scene.visual||'').toLowerCase(),accent='#e9c84b',paper='#e8e3d5',dark='#17221d',ease=t*t*(3-2*t);
 const x=w*.61+(1-ease)*w*.16,y=h*.18+Math.sin(t*Math.PI*2)*h*.018,cw=w*.27,ch=h*.53;
 ctx.save();ctx.shadowColor='rgba(0,0,0,.55)';ctx.shadowBlur=28*scale;ctx.shadowOffsetX=16*scale;ctx.shadowOffsetY=18*scale;
 ctx.translate(x+cw/2,y+ch/2);ctx.rotate((1-ease)*-.055);ctx.translate(-cw/2,-ch/2);
 ctx.fillStyle=paper;ctx.fillRect(0,0,cw,ch);ctx.shadowColor='transparent';
 ctx.fillStyle=dark;ctx.fillRect(cw*.08,ch*.09,cw*.84,8*scale);
 ctx.fillStyle='#526052';for(let i=0;i<7;i++)ctx.fillRect(cw*.08,ch*(.22+i*.085),cw*(.55+(i%3)*.11),3*scale);
 ctx.fillStyle=accent;ctx.fillRect(cw*.08,ch*.43,cw*.72,17*scale);
 ctx.fillStyle='#233b2d';ctx.font='700 '+(13*scale)+'px Georgia';ctx.fillText(/money|financial|tax|dollar|cost|number/.test(type)?'THE NUMBERS':/court|law|legal/.test(type)?'THE LEGAL QUESTION':/timeline|date|year/.test(type)?'KEY DATES':'SOURCE DETAIL',cw*.08,ch*.17,cw*.82);
 ctx.restore();
 if(/money|financial|tax|dollar|cost|number/.test(type)){
  const amount=(String(scene.narration||'').match(/\$[\d,]+(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?%?\b/)||[])[0]||'MONEY';
  ctx.save();ctx.translate(w*.72,h*.72);ctx.rotate(-.13+Math.sin(t*4)*.025);ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=18*scale;ctx.fillStyle='#b5a66e';ctx.fillRect(-w*.11,-h*.055,w*.22,h*.11);ctx.shadowColor='transparent';ctx.strokeStyle='#526342';ctx.lineWidth=2*scale;ctx.strokeRect(-w*.103,-h*.048,w*.206,h*.096);ctx.fillStyle='#314a35';ctx.font='700 '+(18*scale)+'px Georgia';ctx.textAlign='center';ctx.fillText(amount,0,6*scale,w*.19);ctx.restore();
 }
 ctx.save();ctx.fillStyle='rgba(2,18,13,.48)';ctx.fillRect(w*.055,h*.13,w*.34,h*.045);ctx.fillStyle=accent;ctx.font='700 '+(15*scale)+'px Arial';ctx.fillText('LAWPLAINLY  /  EXPLAINED',w*.075,h*.16);ctx.restore();
}
function drawEditorialGraphic(ctx,scene,t,w,h,scale=1){
 const type=String(scene.visual||'').toLowerCase(),accent='#dcae65',soft='rgba(218,226,239,.18)',left=w*.57,top=h*.2;
 ctx.save();ctx.globalAlpha=.92;
 if(/financial|money|tax|dollar|cost|number/.test(type)){
  const figures=(String(scene.narration||'').match(/\$[\d,]+(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?%?\b/g)||[]).slice(0,3);
  ctx.fillStyle='rgba(13,24,39,.88)';ctx.fillRect(left,top,w*.34,h*.42);ctx.strokeStyle='rgba(220,174,101,.55)';ctx.strokeRect(left,top,w*.34,h*.42);
  ctx.fillStyle=accent;ctx.font='600 '+(13*scale)+'px Arial';ctx.fillText('KEY FIGURES',left+24*scale,top+30*scale);
  ctx.fillStyle='#fff';ctx.font='700 '+(figures.length?42:30)*scale+'px Arial';ctx.fillText(figures[0]||'THE NUMBERS',left+24*scale,top+95*scale,w*.3);
  for(let i=0;i<4;i++){ctx.fillStyle=soft;ctx.fillRect(left+24*scale,top+(125+i*27)*scale,w*(.12+i*.035),8*scale)}
  ctx.fillStyle=accent;ctx.fillRect(left+24*scale,top+h*.36,Math.max(8,w*.2*(.5+.5*Math.sin(t*2))),5*scale);
 }else if(/timeline|date|year/.test(type)){
  const y=h*.43,x0=w*.55,x1=w*.94;ctx.strokeStyle=soft;ctx.lineWidth=5*scale;ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x1,y);ctx.stroke();
  for(let i=0;i<4;i++){const x=x0+(x1-x0)*i/3;ctx.fillStyle=i===Math.floor(t*2)%4?accent:'#9aa9bd';ctx.beginPath();ctx.arc(x,y,9*scale,0,Math.PI*2);ctx.fill();ctx.fillStyle='rgba(255,255,255,.72)';ctx.fillRect(x-25*scale,y+28*scale,50*scale,3*scale)}
  ctx.fillStyle=accent;ctx.font='600 '+(13*scale)+'px Arial';ctx.fillText('TIMELINE · VERIFY EFFECTIVE DATES',x0,y-34*scale);
 }else if(/document|source|government|notice/.test(type)){
  const x=w*.63,y=h*.13,cw=w*.25,ch=h*.56;ctx.fillStyle='#e8e5dc';ctx.fillRect(x,y,cw,ch);ctx.fillStyle='#27354a';ctx.fillRect(x+20*scale,y+20*scale,cw-40*scale,9*scale);
  ctx.fillStyle='#68778a';for(let i=0;i<7;i++)ctx.fillRect(x+20*scale,y+(52+i*24)*scale,cw*(.7+(i%3)*.07),4*scale);
  ctx.fillStyle='rgba(220,174,101,.42)';ctx.fillRect(x+15*scale,y+105*scale,cw*.72,22*scale);
  ctx.fillStyle='#9b4e37';ctx.font='700 '+(10*scale)+'px Arial';ctx.fillText('ILLUSTRATIVE LAYOUT · NOT AN OFFICIAL DOCUMENT',x,y+ch+18*scale);
 }else if(/map|united states|u\.s\./.test(type)){
  const x=w*.62,y=h*.2;ctx.fillStyle='rgba(45,74,103,.78)';ctx.beginPath();ctx.moveTo(x,y+25*scale);ctx.lineTo(x+65*scale,y);ctx.lineTo(x+145*scale,y+18*scale);ctx.lineTo(x+210*scale,y+8*scale);ctx.lineTo(x+285*scale,y+55*scale);ctx.lineTo(x+255*scale,y+110*scale);ctx.lineTo(x+195*scale,y+145*scale);ctx.lineTo(x+105*scale,y+125*scale);ctx.lineTo(x+35*scale,y+90*scale);ctx.closePath();ctx.fill();ctx.strokeStyle=accent;ctx.lineWidth=2*scale;ctx.stroke();
  ctx.fillStyle=accent;ctx.font='600 '+(11*scale)+'px Arial';ctx.fillText('ILLUSTRATIVE MAP · VERIFY JURISDICTION',x,y+170*scale);
 }else if(/court|judge|legal|law/.test(type)){
  const x=w*.62,y=h*.18,cw=w*.27;ctx.fillStyle='rgba(40,55,74,.82)';ctx.fillRect(x,y+55*scale,cw,8*scale);ctx.fillRect(x-12*scale,y+160*scale,cw+24*scale,9*scale);
  ctx.beginPath();ctx.moveTo(x-8*scale,y+55*scale);ctx.lineTo(x+cw/2,y);ctx.lineTo(x+cw+8*scale,y+55*scale);ctx.closePath();ctx.fill();
  for(let i=0;i<5;i++){ctx.fillStyle='rgba(213,224,238,.22)';ctx.fillRect(x+(i* (cw/5))+5*scale,y+65*scale,cw/12,90*scale)}
  ctx.fillStyle=accent;ctx.font='600 '+(11*scale)+'px Arial';ctx.fillText('EDITORIAL ILLUSTRATION',x,y+190*scale);
 }else{
  ctx.strokeStyle=soft;ctx.lineWidth=1*scale;for(let i=0;i<5;i++){const x=w*(.62+i*.065);ctx.beginPath();ctx.moveTo(x,h*.18);ctx.lineTo(x,h*.63);ctx.stroke()}
  ctx.fillStyle='rgba(220,174,101,.2)';ctx.fillRect(w*.62,h*.2,w*.28,4*scale);ctx.fillStyle=accent;ctx.fillRect(w*.62,h*.2,w*.28*(.35+.65*((Math.sin(t*1.8)+1)/2)),4*scale);
  ctx.strokeStyle='rgba(220,174,101,.45)';ctx.beginPath();ctx.arc(w*.78,h*.4,Math.min(w,h)*(.08+.012*Math.sin(t*2)),0,Math.PI*2);ctx.stroke();
 }
 ctx.restore();
}
function drawCaption(ctx,text,position,size,emphasis,w,h,scale=1,progress=1,treatment='navy-editorial'){
 if(!text)return;
 const font=(size==='small'?30:size==='medium'?38:48)*scale;
 ctx.save();ctx.font='700 '+font+'px Arial, sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';
 const words=String(text).split(/\s+/).filter(Boolean);const lines=[];let line=[];
 for(const word of words){const test=[...line,word].join(' ');if(ctx.measureText(test).width>w*.82&&line.length){lines.push(line);line=[word]}else line.push(word)}
 if(line.length)lines.push(line);
 const lineH=font*1.25,blockH=lines.length*lineH,pad=22;
 const y=position==='top'?h*.12+blockH/2:position==='middle'?h/2:h*.84-blockH/2;
 const widest=Math.min(w*.9,Math.max(...lines.map(items=>ctx.measureText(items.join(' ')).width))+pad*2);
 const reference=treatment==='emerald-2.5d';const motion=getCaptionMotionState(progress);ctx.globalAlpha*=motion.opacity;ctx.translate(w/2,y+motion.offsetY);ctx.scale(motion.scale,motion.scale);ctx.translate(-w/2,-y);if(!reference){ctx.fillStyle='rgba(4,8,16,.82)';ctx.fillRect((w-widest)/2,y-blockH/2-pad/2,widest,blockH+pad);ctx.fillStyle='rgba(220,174,101,.12)';ctx.fillRect((w-widest)/2,y-blockH/2-pad/2,Math.max(4,widest*clamp(progress/.14,0,1)),3*scale);}
 const activeIndex=getCaptionWordIndex(words.join(' '),progress);let wordIndex=0;
 lines.forEach((items,row)=>{
  const widths=items.map(word=>ctx.measureText(word).width),spaces=ctx.measureText(' ').width;
  const total=widths.reduce((a,b)=>a+b,0)+spaces*(items.length-1);let x=(w-total)/2;
  items.forEach((word,j)=>{const wordWidth=widths[j],active=wordIndex===activeIndex;
   if(active&&emphasis==='key-words'){const pulse=1+motion.activeWordPulse;ctx.fillStyle=reference?'#e9c84b':'rgba(220,174,101,.3)';ctx.fillRect(x-6,y-blockH/2+lineH*(row+.5)-font*.5,wordWidth+12,font*pulse);ctx.fillStyle='rgba(220,174,101,.28)';ctx.fillRect(x-6,y-blockH/2+lineH*(row+.5)+font*.52,wordWidth+12,2*scale)}
   ctx.fillStyle=active&&emphasis==='key-words'?(reference?'#13251a':'#ffe0a3'):'#fff';if(reference){ctx.shadowColor='rgba(0,0,0,.82)';ctx.shadowBlur=9*scale;}
   ctx.fillText(word,x,y-blockH/2+lineH*(row+.5));
   x+=wordWidth+spaces;wordIndex++;
  });
 });
 if(emphasis==='full-line'){ctx.strokeStyle='rgba(245,183,76,.9)';ctx.lineWidth=3;ctx.strokeRect((w-widest)/2,y-blockH/2-pad/2,widest,blockH+pad)}
 ctx.restore();
}

function drawSceneOverlay(ctx,scene,progress,w,h,scale=1){
 const style=String(scene.overlayStyle||'none'),text=String(scene.overlayText||'').trim(),label=String(scene.overlayLabel||'LAWPLAINLY EXPLAINS').trim();
 if(style==='none'||!['lower-third','stat-card','chapter-card','key-quote'].includes(style))return;
 const t=clamp(progress/.18,0,1),ease=1-Math.pow(1-t,3),accent='#e0b46c',white='#f5f7fb',muted='#c1ccda';
 const extracted=(String(scene.narration||'').match(/\$[\d,]+(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?%?\b/)||[])[0];const headline=text||(style==='key-quote'?String(scene.caption||scene.narration||''):style==='stat-card'?(extracted||String(scene.visual||'KEY FACT')):String(scene.visual||'DOCUMENTARY EXPLAINER'));
 ctx.save();ctx.globalAlpha=.97;ctx.textBaseline='middle';
 if(style==='lower-third'){
  const x=64*scale-(1-ease)*w*.24,y=h*.49,pw=w*.53,ph=h*.16;
  ctx.fillStyle='rgba(5,12,22,.88)';ctx.fillRect(x,y,pw,ph);ctx.fillStyle=accent;ctx.fillRect(x,y,6*scale,ph);
  ctx.font='600 '+(13*scale)+'px Arial';ctx.fillStyle=accent;ctx.fillText(label.toUpperCase().slice(0,56),x+22*scale,y+30*scale,pw-42*scale);
  ctx.font='700 '+(27*scale)+'px Arial';ctx.fillStyle=white;ctx.fillText(headline.slice(0,76),x+22*scale,y+ph-34*scale,pw-42*scale);
 }else if(style==='stat-card'){
  const x=w*.67+(1-ease)*w*.12,y=h*.19,pw=w*.27,ph=h*.26;
  const figure=headline||((String(scene.narration||'').match(/\$[\d,]+(?:\.\d+)?|\b\d[\d,]*(?:\.\d+)?%?\b/)||[])[0]||'KEY FACT');
  ctx.fillStyle='rgba(5,12,22,.9)';ctx.fillRect(x,y,pw,ph);ctx.strokeStyle='rgba(224,180,108,.75)';ctx.lineWidth=2*scale;ctx.strokeRect(x,y,pw,ph);
  ctx.font='600 '+(12*scale)+'px Arial';ctx.fillStyle=accent;ctx.fillText(label.toUpperCase().slice(0,38),x+18*scale,y+27*scale,pw-34*scale);
  ctx.font='700 '+(36*scale)+'px Arial';ctx.fillStyle=white;ctx.fillText(figure.slice(0,22),x+18*scale,y+ph*.62,pw-34*scale);
  ctx.font='400 '+(11*scale)+'px Arial';ctx.fillStyle=muted;ctx.fillText('VERIFY AGAINST OFFICIAL SOURCE',x+18*scale,y+ph-18*scale,pw-34*scale);
 }else if(style==='chapter-card'){
  const x=w*.09-(1-ease)*w*.1,y=h*.27,pw=w*.62,ph=h*.24;
  ctx.fillStyle='rgba(5,12,22,.84)';ctx.fillRect(x,y,pw,ph);ctx.fillStyle=accent;ctx.fillRect(x,y,7*scale,ph);
  ctx.font='600 '+(15*scale)+'px Arial';ctx.fillStyle=accent;ctx.fillText(label.toUpperCase().slice(0,48),x+26*scale,y+43*scale,pw-48*scale);
  ctx.font='700 '+(42*scale)+'px Arial';ctx.fillStyle=white;ctx.fillText(headline.slice(0,52),x+26*scale,y+ph-55*scale,pw-48*scale);
 }else if(style==='key-quote'){
  const x=w*.13,y=h*.22,pw=w*.68,ph=h*.36;
  ctx.fillStyle='rgba(5,12,22,.86)';ctx.fillRect(x,y,pw,ph);ctx.fillStyle=accent;ctx.fillRect(x,y,7*scale,ph);
  ctx.font='700 '+(27*scale)+'px Arial';ctx.fillStyle=white;
  const words=headline.split(/\s+/),lines=[];let line='';
  for(const word of words){const next=(line+' '+word).trim();if(ctx.measureText(next).width>pw-52*scale&&line){lines.push(line);line=word}else line=next}
  if(line)lines.push(line);
  const shown=lines.slice(0,4),lineH=34*scale,startY=y+(ph-shown.length*lineH)/2+lineH/2;
  shown.forEach((ln,i)=>ctx.fillText(ln,x+28*scale,startY+i*lineH,pw-54*scale));
  ctx.font='600 '+(12*scale)+'px Arial';ctx.fillStyle=accent;ctx.fillText(label.toUpperCase().slice(0,48),x+28*scale,y+ph-18*scale,pw-54*scale);
 }
 ctx.restore();
}

export async function renderProject({scenes,assets,title='LawPlainly Documentary',quality='1080p',onProgress=()=>{}}){
 if(!scenes?.length)throw new Error('Add at least one scene before rendering.');
 const restricted=(assets||[]).filter(a=>a.rights==='restricted'&&(scenes||[]).some(s=>(s.assetIds||[]).includes(a.id)));
 if(restricted.length)throw new Error('Export blocked: a linked asset is marked DO NOT PUBLISH. Remove it from the scene or replace it before rendering.');
 if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)throw new Error('This browser does not support local video recording. Try an updated Chrome browser.');
 const mimeCandidates=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
 const mimeType=mimeCandidates.find(t=>MediaRecorder.isTypeSupported(t));
 if(!mimeType)throw new Error('No supported MP4 or WebM recording format was found in this browser.');
 const width=quality==='540p'?960:quality==='720p'?1280:1920,height=quality==='540p'?540:quality==='720p'?720:1080,scale=width/1280,canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
 const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw new Error('Could not initialize the video canvas. Try closing other browser tabs and render again.');const videoStream=canvas.captureStream(quality==='540p'?24:30);
 const requestedAudioAssets=(assets||[]).filter(a=>a.kind==='audio'&&a.rights!=='restricted'&&(scenes||[]).some(s=>(s.assetIds||[]).includes(a.id)));let loadedAudioAssets=0;
 const AudioCtx=window.AudioContext||window.webkitAudioContext;let audioCtx=null,audioDest=null,masterGain=null,masterCompressor=null;
 if(AudioCtx&&requestedAudioAssets.length){audioCtx=new AudioCtx();audioDest=audioCtx.createMediaStreamDestination();masterGain=audioCtx.createGain();masterCompressor=audioCtx.createDynamicsCompressor();masterGain.gain.value=.92;masterCompressor.threshold.value=-18;masterCompressor.knee.value=18;masterCompressor.ratio.value=3;masterCompressor.attack.value=.004;masterCompressor.release.value=.24;masterGain.connect(masterCompressor);var audioAnalyser=audioCtx.createAnalyser();audioAnalyser.fftSize=1024;masterCompressor.connect(audioAnalyser);audioAnalyser.connect(audioDest);await audioCtx.resume()}
 const stream=new MediaStream([...videoStream.getVideoTracks(),...(audioDest?.stream.getAudioTracks()||[])]);
 const chunks=[];const trackSummary=stream.getTracks().map(t=>({kind:t.kind,readyState:t.readyState}));const targetFps=quality==='540p'?24:30;let framesDrawn=0,audioRmsPeak=0;const audioSamples=audioCtx?new Float32Array(1024):null;const recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:quality==='540p'?2500000:quality==='720p'?4500000:8000000,audioBitsPerSecond:192000});
 const done=new Promise((resolve,reject)=>{recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};recorder.onerror=()=>reject(new Error('Recording failed. Check available device memory and try a shorter project.'));recorder.onstop=()=>resolve(new Blob(chunks,{type:mimeType}))});
 const assetMap=new Map((assets||[]).map(a=>[a.id,a]));let elapsed=0;const total=scenes.reduce((n,s)=>n+Math.max(1,Number(s.duration)||1),0);
 const voiceUsageCount=new Map();
 for(const item of scenes){
  const audio=(item.assetIds||[]).map(id=>assetMap.get(id)).filter(a=>a?.kind==='audio');
  audio.forEach((asset,index)=>{const role=asset.role||(index===0?'voice':'music');if(role==='voice')voiceUsageCount.set(asset.id,(voiceUsageCount.get(asset.id)||0)+1)});
 }
 const stopMedia=[];const persistentMusic=new Map();let previousFrame=null;
 try{
  recorder.start(1000);
  for(let i=0;i<scenes.length;i++){
   const scene=scenes[i],duration=Math.max(1,Number(scene.duration)||1),linked=(scene.assetIds||[]).map(id=>assetMap.get(id)).filter(Boolean);
   let visual=null,visualUrl=null;
   const visualAsset=linked.find(a=>a.kind==='video'||a.kind==='image');
   if(visualAsset){const blob=await readBlob(visualAsset.id);if(blob){visualUrl=URL.createObjectURL(blob);if(visualAsset.kind==='image'){visual=new Image();visual.src=visualUrl;await new Promise((res,rej)=>{visual.onload=res;visual.onerror=rej}).catch(()=>{visual=null})}else{visual=document.createElement('video');visual.src=visualUrl;visual.muted=true;visual.playsInline=true;visual.preload='auto';await new Promise(res=>{visual.onloadeddata=res;visual.onerror=res;visual.load()});visual.play().catch(()=>{})}}}
   const audioAssets=linked.filter(a=>a.kind==='audio'&&a.rights!=='restricted');const audioNodes=[];let sfxTimer=null,voiceAnalyser=null;const voiceSamples=audioCtx?new Float32Array(512):null;const voiceInScene=audioAssets.some((a,j)=>(a.role||(j===0?'voice':'music'))==='voice');
   for(let j=0;j<audioAssets.length;j++){const asset=audioAssets[j],role=asset.role||(j===0?'voice':'music');if(role==='music'&&persistentMusic.has(asset.id)){const existing=persistentMusic.get(asset.id);const target=clamp((scene.musicGain??18)/100,0,1.5)*(voiceInScene ? clamp((scene.musicDuck??45)/100,0,1) : 1);existing.gain.gain.setTargetAtTime(target,audioCtx.currentTime,.18);continue;}const blob=await readBlob(asset.id);if(!blob||!audioCtx)continue;loadedAudioAssets++;const url=URL.createObjectURL(blob),el=new Audio();el.src=url;el.preload='auto';await new Promise(resolve=>{if(el.readyState>=1)return resolve();el.addEventListener('loadedmetadata',resolve,{once:true});el.addEventListener('error',resolve,{once:true});el.load()});const range=role==='voice'?resolveVoiceAudioRange({scene,elapsed,total,sourceDuration:el.duration,sharedUsageCount:voiceUsageCount.get(asset.id)||1}):{sourceIn:Math.max(0,Number(scene.audioSourceIn)||0),sourceOut:Math.max(0,Number(scene.audioSourceOut)||0),automatic:false};const sourceIn=range.sourceIn,sourceOut=range.sourceOut;try{el.currentTime=Math.min(sourceIn,Math.max(0,(el.duration||sourceIn)-0.05))}catch{}const source=audioCtx.createMediaElementSource(el),gain=audioCtx.createGain();const base=(role==='voice'?(scene.voiceGain??100):role==='sfx'?(scene.sfxGain??35):(scene.musicGain??18))/100;const targetGain=role==='music'?base*(voiceInScene ? clamp((scene.musicDuck??45)/100,0,1) : 1):base;gain.gain.setValueAtTime(0,audioCtx.currentTime);gain.gain.linearRampToValueAtTime(clamp(targetGain,0,1.5),audioCtx.currentTime+Math.max(.05,Number(scene.fadeIn)||.05));source.connect(gain);if(role==='voice'&&audioCtx){voiceAnalyser=audioCtx.createAnalyser();voiceAnalyser.fftSize=512;gain.connect(voiceAnalyser);voiceAnalyser.connect(masterGain||audioDest)}else gain.connect(masterGain||audioDest);if(role==='music'){el.loop=true;persistentMusic.set(asset.id,{el,gain,url,base});el.play().catch(()=>{});}else{if(sourceOut>sourceIn)el.addEventListener('timeupdate',()=>{if(el.currentTime>=sourceOut)el.pause()});audioNodes.push({el,gain,url,base,role});}}
   audioNodes.forEach(n=>{if(n.role==='sfx'){const offset=clamp(Number(scene.sfxOffset??.25),0,Math.max(0,duration-.1));sfxTimer=setTimeout(()=>n.el.play().catch(()=>{}),offset*1000)}else n.el.play().catch(()=>{});});
   if(visual?.tagName==='VIDEO'){try{const clipIn=Math.max(0,Number(scene.sourceIn)||0);visual.currentTime=Math.min(clipIn,Math.max(0,(visual.duration||clipIn)-0.05));visual.playbackRate=clamp(Number(scene.videoSpeed)||1,.5,2);await visual.play()}catch{}}
   const started=performance.now(),durationMs=duration*1000;const transitionText=String(scene.transition||'').toLowerCase();const fadeSeconds=Math.min(0.8,duration/3);const crossDissolve=/dissolve|cross.?fade/.test(transitionText);const wantsFadeIn=/fade in|fade through|fade to black/.test(transitionText)||i===0;const wantsFadeOut=/fade out|fade through|fade to black/.test(transitionText);
   while(performance.now()-started<durationMs){
    if(audioAnalyser&&audioSamples){audioAnalyser.getFloatTimeDomainData(audioSamples);let sum=0;for(let k=0;k<audioSamples.length;k++)sum+=audioSamples[k]*audioSamples[k];audioRmsPeak=Math.max(audioRmsPeak,Math.sqrt(sum/audioSamples.length));}
    const local=(performance.now()-started)/durationMs,motion=resolveCameraMotionState(scene.motion||'slow-push-in',local,scene),parallax=resolveParallaxState(local,scene);let speakingLevel=0;if(voiceAnalyser&&voiceSamples){voiceAnalyser.getFloatTimeDomainData(voiceSamples);let voiceSum=0;for(let vi=0;vi<voiceSamples.length;vi++)voiceSum+=voiceSamples[vi]*voiceSamples[vi];speakingLevel=Math.sqrt(voiceSum/voiceSamples.length)}framesDrawn++;if(visual?.tagName==='VIDEO'&&Number(scene.sourceOut)>Number(scene.sourceIn||0)&&visual.currentTime>=Number(scene.sourceOut))visual.pause();
    const referenceLook=scene.visualTreatment==='emerald-2.5d';if(referenceLook)drawReferenceBackdrop(ctx,width,height,local,scale,parallax);else{const grad=ctx.createLinearGradient(0,0,width,height);grad.addColorStop(0,'#101c31');grad.addColorStop(1,'#070a11');ctx.fillStyle=grad;ctx.fillRect(0,0,width,height);ctx.save();ctx.globalAlpha=.12*parallax.depth;const glow=ctx.createRadialGradient(width*(.22+parallax.backgroundX/width),height*(.28+parallax.backgroundY/height),0,width*.22,height*.28,width*.48);glow.addColorStop(0,'#52718e');glow.addColorStop(1,'rgba(16,28,49,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,width,height);ctx.restore();}
    if(visual){try{if(visual.tagName==='VIDEO'&&visual.readyState>=2)drawCover(ctx,visual,width,height,motion.zoom,motion.x,motion.y);else if(visual.tagName==='IMG')drawCover(ctx,visual,width,height,motion.zoom,motion.x,motion.y)}catch{}}
    if(referenceLook){ctx.save();ctx.translate(width/2,height/2);ctx.scale(motion.zoom,motion.zoom);ctx.translate(-width/2+motion.x*width*.04+parallax.foregroundX,-height/2+motion.y*height*.04+parallax.foregroundY);ctx.scale(parallax.foregroundScale,parallax.foregroundScale);drawReferenceGraphic(ctx,scene,local,width,height,scale);ctx.restore();}else if(!visual){ctx.save();ctx.translate(width/2,height/2);ctx.scale(motion.zoom,motion.zoom);ctx.translate(-width/2+motion.x*width*.04+parallax.foregroundX,-height/2+motion.y*height*.04+parallax.foregroundY);ctx.scale(parallax.foregroundScale,parallax.foregroundScale);drawEditorialGraphic(ctx,scene,local,width,height,scale);ctx.restore();}
    if(!referenceLook){ctx.fillStyle='rgba(3,7,14,.42)';ctx.fillRect(0,0,width,height);}
    const fadeInAlpha=wantsFadeIn&&local<fadeSeconds/duration?1-Math.max(0,local)/(fadeSeconds/duration):0;const fadeOutAlpha=wantsFadeOut&&local>1-fadeSeconds/duration?(local-(1-fadeSeconds/duration))/(fadeSeconds/duration):0;const fadeAlpha=Math.max(fadeInAlpha,fadeOutAlpha);if(fadeAlpha>0){ctx.fillStyle='rgba(0,0,0,'+clamp(fadeAlpha,0,1)+')';ctx.fillRect(0,0,width,height)}
    ctx.fillStyle=referenceLook?'#e9c84b':'#dcae65';ctx.font='600 '+(18*scale)+'px Arial';ctx.textAlign='left';ctx.fillText('LAWPLAINLY  /  DOCUMENTARY',64*scale,68*scale);
    ctx.fillStyle='#fff';ctx.font='700 '+(34*scale)+'px Arial';ctx.textAlign='left';const heading=String(scene.visual||'DOCUMENTARY SCENE').toUpperCase();ctx.fillText(heading.slice(0,54),64*scale,height*.72, width-128*scale);
    drawSceneOverlay(ctx,scene,local,width,height,scale);
    if(scene.character&&scene.characterVisible!==false){const character={...scene.character,gesture:scene.characterGesture||scene.character.gesture,expression:scene.characterExpression||scene.character.expression,motionIntensity:scene.characterMotionIntensity??scene.character.motionIntensity,speakingLevel,visemeTrack:scene.visemeTrack,speechTime:local*duration};drawCharacterIllustration(ctx,character,local,width,height,scale,{x:parallax.characterX,y:parallax.characterY,scale:parallax.characterScale});}
    drawCaption(ctx,scene.caption||scene.narration,scene.captionPosition||'bottom',scene.captionSize||'large',scene.captionEmphasis||'key-words',width,height,scale,local,scene.visualTreatment||'navy-editorial');
    ctx.fillStyle='rgba(255,255,255,.65)';ctx.font=(16*scale)+'px Arial';ctx.fillText(String(title||'LAWPLAINLY').slice(0,72),64*scale,height-66*scale,width-128*scale);ctx.fillText('SCENE '+String(i+1).padStart(2,'0')+' / '+scenes.length,64*scale,height-34*scale);ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(64*scale,height-18*scale,width-128*scale,4*scale);ctx.fillStyle='#dcae65';ctx.fillRect(64*scale,height-18*scale,(width-128*scale)*((elapsed+(performance.now()-started)/1000)/total),4*scale);
    if(previousFrame&&local<Math.min(.55/duration,.28)){
     const tp=clamp(local/Math.min(.55/duration,.28),0,1),kind=transitionText;
     ctx.save();
     if(/wipe.?left/.test(kind)){ctx.beginPath();ctx.rect(0,0,width*(1-tp),height);ctx.clip();ctx.drawImage(previousFrame,0,0,width,height)}
     else if(/wipe.?right/.test(kind)){ctx.beginPath();ctx.rect(width*tp,0,width*(1-tp),height);ctx.clip();ctx.drawImage(previousFrame,0,0,width,height)}
     else if(/wipe.?up/.test(kind)){ctx.beginPath();ctx.rect(0,0,width,height*(1-tp));ctx.clip();ctx.drawImage(previousFrame,0,0,width,height)}
     else if(/wipe.?down/.test(kind)){ctx.beginPath();ctx.rect(0,height*tp,width,height*(1-tp));ctx.clip();ctx.drawImage(previousFrame,0,0,width,height)}
     else if(/slide.?left/.test(kind)){ctx.drawImage(previousFrame,-width*tp,0,width,height)}
     else if(/slide.?right/.test(kind)){ctx.drawImage(previousFrame,width*tp,0,width,height)}
     else if(/zoom.?through/.test(kind)){const z=1+.55*tp;ctx.globalAlpha=1-tp;ctx.translate(width/2,height/2);ctx.scale(z,z);ctx.translate(-width/2,-height/2);ctx.drawImage(previousFrame,0,0,width,height)}
     else if(crossDissolve||/cross.?fade|dissolve/.test(kind)){ctx.globalAlpha=1-tp;ctx.drawImage(previousFrame,0,0,width,height)}
     else if(/flash/.test(kind)){ctx.fillStyle='rgba(240,242,224,'+(.65*(1-tp)) +')';ctx.fillRect(0,0,width,height)}
     else if(/fade through black/.test(kind)){ctx.fillStyle='rgba(0,0,0,'+(tp<.5?tp*2:(1-tp)*2)+')';ctx.fillRect(0,0,width,height)}
     ctx.restore();
    }
    await sleep(quality==='540p'?42:33);
    onProgress(Math.min(99,Math.round((elapsed+(performance.now()-started)/1000)/total*100)));
   }
   try{const nextFrame=await createImageBitmap(canvas);if(previousFrame?.close)previousFrame.close();previousFrame=nextFrame}catch{previousFrame=null}
   if(sfxTimer)clearTimeout(sfxTimer);const fade=Math.max(0,Math.min(Number(scene.fadeOut)||0,duration));audioNodes.forEach(n=>{try{n.gain.gain.cancelScheduledValues(audioCtx.currentTime);n.gain.gain.setValueAtTime(n.gain.gain.value,audioCtx.currentTime);n.gain.gain.linearRampToValueAtTime(0,audioCtx.currentTime+fade);setTimeout(()=>{try{n.el.pause();n.el.removeAttribute('src');n.el.load();URL.revokeObjectURL(n.url)}catch{}},fade*1000+80)}catch{}});
   if(visual?.tagName==='VIDEO'){visual.pause();visual.removeAttribute('src');visual.load()}
   if(visualUrl)URL.revokeObjectURL(visualUrl);elapsed+=duration;onProgress(Math.round(elapsed/total*100));
  }
  const finalFade=Math.max(0,Math.min(3,Number(scenes[scenes.length-1]?.fadeOut)||0));persistentMusic.forEach(n=>{try{n.gain.gain.setTargetAtTime(0,audioCtx.currentTime,Math.max(.05,finalFade/3))}catch{}});await sleep(finalFade*1000+100);recorder.stop();const blob=await done;onProgress(100);return {blob,extension:mimeType.includes('mp4')?'mp4':'webm',mimeType,diagnostics:{width,height,targetFps,framesDrawn,measuredFps:Number((framesDrawn/Math.max(.001,total)).toFixed(1)),trackSummary,hasVideoTrack:trackSummary.some(t=>t.kind==='video'),hasAudioTrack:trackSummary.some(t=>t.kind==='audio'),duration:total,audioSourcesLinked:requestedAudioAssets.length,audioSourcesLoaded:loadedAudioAssets,hasAudibleSource:loadedAudioAssets>0,audioRmsPeak:Number(audioRmsPeak.toFixed(6))}};
 }catch(error){if(recorder.state!=='inactive')recorder.stop();await done.catch(()=>{});throw error}
 finally{persistentMusic.forEach(n=>{try{n.gain.gain.setTargetAtTime(0,audioCtx.currentTime,.12);n.el.pause();n.el.removeAttribute('src');n.el.load();URL.revokeObjectURL(n.url)}catch{}});if(previousFrame?.close)previousFrame.close();stream.getTracks().forEach(t=>t.stop());if(audioCtx)await audioCtx.close().catch(()=>{})}
}
