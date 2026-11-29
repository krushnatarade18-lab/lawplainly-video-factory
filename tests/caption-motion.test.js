import test from 'node:test';
import assert from 'node:assert/strict';
import { getCaptionMotionState, getCaptionWordIndex } from '../src/captionTiming.js';

test('caption entrance starts restrained and settles smoothly',()=>{
 const start=getCaptionMotionState(0),settled=getCaptionMotionState(.3);
 assert.ok(start.opacity<settled.opacity);
 assert.ok(start.offsetY>settled.offsetY);
 assert.equal(settled.opacity,1);
 assert.ok(settled.scale>start.scale);
});
test('caption exit fades near the end without negative opacity',()=>{
 const nearEnd=getCaptionMotionState(.98),end=getCaptionMotionState(1);
 assert.ok(nearEnd.opacity>0);
 assert.ok(end.opacity<nearEnd.opacity);
 assert.ok(end.opacity>=0);
});
test('caption motion clamps progress outside scene range',()=>{
 assert.deepEqual(getCaptionMotionState(-1),getCaptionMotionState(0));
 assert.deepEqual(getCaptionMotionState(2),getCaptionMotionState(1));
});
test('active spoken word advances through the line',()=>{
 const line='The court issued a final ruling today.';
 assert.equal(getCaptionWordIndex(line,0),0);
 assert.ok(getCaptionWordIndex(line,.75)>getCaptionWordIndex(line,.1));
});
