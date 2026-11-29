import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveTransitionState } from '../src/render.js';

test('cut remains an immediate editorial cut with no overlay animation',()=>{
 const state=resolveTransitionState('Cut',.1,.55);
 assert.equal(state.active,false);
 assert.equal(state.kind,'cut');
});

test('transition progress advances over its selected duration',()=>{
 const start=resolveTransitionState('Cross dissolve',0,.8);
 const middle=resolveTransitionState('Cross dissolve',.4,.8);
 const end=resolveTransitionState('Cross dissolve',.8,.8);
 assert.equal(start.progress,0);
 assert.equal(middle.progress,.5);
 assert.equal(end.progress,1);
 assert.equal(end.active,false);
});

test('supported directional transitions are recognized',()=>{
 for(const name of ['Wipe left','Wipe right','Wipe up','Wipe down','Slide left','Slide right','Zoom through','Flash','Fade through black']){
  assert.equal(resolveTransitionState(name,.1,.55).active,true,name+' should animate');
 }
});

test('transition duration is clamped to a safe range and elapsed time never goes negative',()=>{
 const short=resolveTransitionState('Wipe left',-.5,.001);
 assert.equal(short.duration,.1);
 assert.equal(short.progress,0);
 const long=resolveTransitionState('Wipe left',.75,20);
 assert.equal(long.duration,1.5);
 assert.equal(long.progress,.5);
});
