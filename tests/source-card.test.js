import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveSourceCardState } from '../src/render.js';

test('source card reveals smoothly from below',()=>{
 const start=resolveSourceCardState(0),middle=resolveSourceCardState(.5),end=resolveSourceCardState(1);
 assert.equal(start.opacity,0);
 assert.equal(start.ruleWidth,0);
 assert.ok(start.translateY>0);
 assert.ok(middle.opacity>0&&middle.opacity<1);
 assert.ok(middle.translateY>0);
 assert.equal(end.opacity,1);
 assert.equal(end.translateY,0);
 assert.equal(end.ruleWidth,1);
});

test('source card animation clamps invalid and out-of-range progress',()=>{
 assert.deepEqual(resolveSourceCardState(-2),resolveSourceCardState(0));
 assert.deepEqual(resolveSourceCardState(5),resolveSourceCardState(1));
 assert.deepEqual(resolveSourceCardState(Number.NaN),resolveSourceCardState(0));
});
