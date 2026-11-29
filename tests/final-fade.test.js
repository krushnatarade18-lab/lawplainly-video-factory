import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveFinalFadeWindow } from '../src/render.js';

test('final music fade stays inside the selected scene duration',()=>{
 const fade=resolveFinalFadeWindow(10,2.5);
 assert.deepEqual(fade,{start:7.5,duration:2.5});
 assert.equal(fade.start+fade.duration,10);
});

test('final fade is capped at three seconds and scene length',()=>{
 assert.deepEqual(resolveFinalFadeWindow(2,8),{start:0,duration:2});
 assert.deepEqual(resolveFinalFadeWindow(12,8),{start:9,duration:3});
});

test('missing or invalid fade values do not extend the export',()=>{
 assert.deepEqual(resolveFinalFadeWindow(10,0),{start:10,duration:0});
 assert.deepEqual(resolveFinalFadeWindow(10,-2),{start:10,duration:0});
 assert.deepEqual(resolveFinalFadeWindow(0,2),{start:0,duration:0});
});
