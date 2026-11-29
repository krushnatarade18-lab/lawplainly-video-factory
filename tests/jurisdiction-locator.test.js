import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveJurisdictionMarker } from '../src/render.js';

test('jurisdiction marker clamps coordinates and progress',()=>{
 const state=resolveJurisdictionMarker(2,1.5,-.2);
 assert.equal(state.progress,1);
 assert.equal(state.x,1);
 assert.equal(state.y,0);
 assert.ok(state.pulse>=0&&state.pulse<=1);
});

test('jurisdiction marker has deterministic midpoint position',()=>{
 const state=resolveJurisdictionMarker(.5,.25,.75);
 assert.equal(state.x,.25);
 assert.equal(state.y,.75);
 assert.equal(state.progress,.5);
});
