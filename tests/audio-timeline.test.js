import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveVoiceAudioRange } from '../src/render.js';

test('shared full-length narration is sliced at each scene timeline position',()=>{
 const total=300,sourceDuration=300,sharedUsageCount=5;
 for(let index=0;index<5;index++){
  const elapsed=index*60;
  const range=resolveVoiceAudioRange({
   scene:{duration:60,audioSourceIn:0,audioSourceOut:0},
   elapsed,total,sourceDuration,sharedUsageCount
  });
  assert.equal(range.automatic,true);
  assert.equal(range.sourceIn,elapsed);
  assert.equal(range.sourceOut,elapsed+60);
 }
});

test('manual voiceover source trims always take priority',()=>{
 const range=resolveVoiceAudioRange({
  scene:{duration:12,audioSourceIn:34,audioSourceOut:46},
  elapsed:90,total:300,sourceDuration:300,sharedUsageCount:8
 });
 assert.deepEqual(range,{sourceIn:34,sourceOut:46,automatic:false});
});

test('short voice recordings are not incorrectly auto-sliced',()=>{
 const range=resolveVoiceAudioRange({
  scene:{duration:60,audioSourceIn:0,audioSourceOut:0},
  elapsed:60,total:300,sourceDuration:61,sharedUsageCount:5
 });
 assert.deepEqual(range,{sourceIn:0,sourceOut:0,automatic:false});
});

test('a voice file linked to only one scene keeps its original source range',()=>{
 const range=resolveVoiceAudioRange({
  scene:{duration:60,audioSourceIn:0,audioSourceOut:0},
  elapsed:60,total:300,sourceDuration:300,sharedUsageCount:1
 });
 assert.deepEqual(range,{sourceIn:0,sourceOut:0,automatic:false});
});
