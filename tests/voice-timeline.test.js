import test from 'node:test';
import assert from 'node:assert/strict';
import { buildVoiceTimeline, encodeMonoWav } from '../src/voiceTimeline.js';

function audio(samples,sampleRate=24000){
 const values=Float32Array.from(samples);
 return {sampleRate,length:values.length,duration:values.length/sampleRate,getChannelData:()=>values};
}

test('voice timeline joins local neural audio chunks with measured sentence pauses',()=>{
 const messages=[
  {type:'audio',data:{audio:audio(new Array(4800).fill(.1)),words:['Hello ','there.'],wtimes:[0,80],wdurations:[70,70],visemes:['aa','E'],vtimes:[0,80],vdurations:[70,70]}},
  {type:'audio',data:{audio:audio(new Array(4800).fill(.5)),words:['Welcome ','back.'],wtimes:[0,80],wdurations:[70,70],visemes:['O','PP'],vtimes:[0,80],vdurations:[70,70]}}
 ];
 const result=buildVoiceTimeline(messages,[{narration:'Hello there.'},{narration:'Welcome back.'}],.1);
 assert.equal(result.sampleRate,24000);
 assert.equal(result.samples.length,4800+4800+2400);
 assert.equal(result.scenes.length,2);
 assert.equal(result.scenes[0].audioSourceIn,0);
 assert.ok(result.scenes[1].audioSourceIn>=.1);
 assert.equal(result.scenes[1].visemeTrack[0].viseme,'O');
 assert.equal(result.blob.type,'audio/wav');
});

test('voice timeline aligns multi-scene narration by generated word timings',()=>{
 const msg={type:'audio',data:{audio:audio(new Array(24000).fill(.1)),words:['The ','law ','matters.'],wtimes:[0,250,500],wdurations:[200,200,200],visemes:['aa','E','PP'],vtimes:[0,250,500],vdurations:[180,180,180]}};
 const result=buildVoiceTimeline([msg],[{narration:'The law'},{narration:'matters.'}],0);
 assert.equal(result.scenes[0].audioSourceIn,0);
 assert.ok(result.scenes[1].audioSourceIn>=.24);
 assert.ok(result.scenes[0].duration>0);
 assert.ok(result.scenes[1].visemeTrack.some(x=>x.viseme==='PP'));
});

test('WAV encoder emits a valid mono PCM header',()=>{
 const blob=encodeMonoWav(Float32Array.from([0,.5,-.5]),24000);
 assert.equal(blob.type,'audio/wav');
 assert.equal(blob.size,50);
});

test('voice timeline rejects missing or undecoded audio',()=>{
 assert.throws(()=>buildVoiceTimeline([{type:'error',data:{error:'failed'}}],[{narration:'Hello'}]),/no decoded audio/);
});
