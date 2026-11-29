import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';

const server=spawn('npm',['run','preview','--','--host','127.0.0.1'],{stdio:'ignore'});
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let browser;
try{
 let ready=false;
 for(let i=0;i<60;i++){try{const response=await fetch('http://127.0.0.1:4173');if(response.ok){ready=true;break;}}catch{}await wait(500);}
 if(!ready)throw new Error('Vite preview did not start.');
 browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required','--no-sandbox','--enable-unsafe-webgpu','--enable-features=Vulkan','--use-angle=swiftshader']});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const pageErrors=[];page.on('pageerror',e=>pageErrors.push(e.message));page.on('console',msg=>{if(msg.type()==='error')pageErrors.push(msg.text())});
 await page.goto('http://127.0.0.1:4173',{waitUntil:'networkidle'});
 try{await page.waitForFunction(()=>{const b=document.querySelector('.render-range .qa-button');return b&&!b.disabled;},null,{timeout:300000});}catch(error){const notice=await page.locator('.notice').innerText().catch(()=>'(no notice)');throw new Error(error.message+' | app notice: '+notice+' | browser errors: '+pageErrors.join(' | '));}
 const readyNotice=await page.locator('.notice').innerText();
 if(!readyNotice.includes('Kokoro neural narration'))throw new Error('Demo did not initialize the local Kokoro neural voice: '+readyNotice);
 const paceMatch=readyNotice.match(/(\d+) WPM/);
 if(!paceMatch||Number(paceMatch[1])<130||Number(paceMatch[1])>150)throw new Error('Neural narration pace is outside the requested 130–150 WPM range: '+readyNotice);
 const durationLabel=await page.locator('.render-range > span').innerText();
 const clock=durationLabel.split('·')[0].trim().split(':').map(Number);
 const expectedDuration=(clock[0]||0)*60+(clock[1]||0);
 const run=page.locator('.render-range .qa-button');
 await run.click();
 await page.waitForFunction(()=>Array.from(document.querySelectorAll('.ai-import-panel')).some(el=>el.innerText.includes('RENDER TEST REPORT')),null,{timeout:240000});
 const reportPanel=page.locator('.ai-import-panel').filter({hasText:'RENDER TEST REPORT'}).first();
 const report=await reportPanel.innerText();
 if(!report.includes('PASS'))throw new Error('Render test report contains no PASS result: '+report);
 if(report.includes('CHECK'))throw new Error('Render test report contains CHECK items: '+report);
 const video=page.locator('video.quality-sample');
 const duration=await video.evaluate(v=>new Promise((resolve,reject)=>{if(v.readyState>=1)return resolve(v.duration);const timer=setTimeout(()=>reject(new Error('Sample video metadata timed out')),15000);v.addEventListener('loadedmetadata',()=>{clearTimeout(timer);resolve(v.duration)},{once:true});v.load()}));
 if(Math.abs(duration-expectedDuration)>2.1)throw new Error('Rendered sample duration was '+duration+' seconds, expected '+expectedDuration+' seconds from the generated voice timeline.');
 const rms=await video.evaluate(async v=>{
  const AudioContextClass=window.AudioContext||window.webkitAudioContext;if(!AudioContextClass)return 0;
  const ctx=new AudioContextClass(),source=ctx.createMediaElementSource(v),analyser=ctx.createAnalyser();analyser.fftSize=2048;source.connect(analyser);analyser.connect(ctx.destination);await ctx.resume();v.muted=false;v.currentTime=Math.min(2,Math.max(.25,v.duration*.04));await v.play();
  const data=new Float32Array(analyser.fftSize);let peak=0;
  for(let i=0;i<24;i++){analyser.getFloatTimeDomainData(data);let sum=0;for(const x of data)sum+=x*x;peak=Math.max(peak,Math.sqrt(sum/data.length));await new Promise(r=>setTimeout(r,50));}
  v.pause();await ctx.close();return peak;
 });
 if(rms<0.0001)throw new Error('Decoded exported video audio was silent (RMS '+rms+').');
 if(pageErrors.length)throw new Error('Browser runtime errors: '+pageErrors.join(' | '));
 const sample=await video.evaluate(async v=>{const blob=await fetch(v.src).then(r=>r.blob());const base64=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.readAsDataURL(blob)});return {base64,type:blob.type}});
 await mkdir('artifacts',{recursive:true});
 const extension=sample.type.includes('mp4')?'mp4':'webm';
 await writeFile('artifacts/lawplainly-kokoro-neural-demo.'+extension,Buffer.from(sample.base64,'base64'));
 process.stdout.write(JSON.stringify({result:'PASS',durationSeconds:Number(duration.toFixed(2)),expectedDurationSeconds:expectedDuration,speakingRateWpm:Number(paceMatch[1]),decodedAudioRms:Number(rms.toFixed(5)),sampleArtifact:'artifacts/lawplainly-kokoro-neural-demo.'+extension,report},null,2)+'\n');
}finally{
 if(browser)await browser.close();
 server.kill('SIGTERM');
}
