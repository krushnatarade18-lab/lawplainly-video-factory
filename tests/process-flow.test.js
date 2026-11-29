import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveProcessFlowState } from '../src/render.js';

test('process flow advances through steps as scene progresses',()=>{
 const start=resolveProcessFlowState(0,4),middle=resolveProcessFlowState(.6,4),end=resolveProcessFlowState(1,4);
 assert.equal(start.activeIndex,0);
 assert.equal(middle.activeIndex,2);
 assert.equal(end.activeIndex,3);
 assert.equal(end.completed,4);
});

test('process flow clamps progress and limits node count',()=>{
 assert.deepEqual(resolveProcessFlowState(-1,8),resolveProcessFlowState(0,5));
 assert.deepEqual(resolveProcessFlowState(2,1),resolveProcessFlowState(1,2));
 assert.deepEqual(resolveProcessFlowState(Number.NaN,4),resolveProcessFlowState(0,4));
});
