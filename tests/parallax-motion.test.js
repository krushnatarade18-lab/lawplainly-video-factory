import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveParallaxState } from '../src/render.js';

test('parallax separates background, graphic and presenter movement',()=>{
 const state=resolveParallaxState(.25,{parallaxDepth:100,parallaxSpeed:100,parallaxDirection:'diagonal'});
 assert.ok(Math.abs(state.characterX)>Math.abs(state.foregroundX));
 assert.ok(Math.abs(state.foregroundX)>Math.abs(state.backgroundX));
 assert.ok(state.characterScale>state.foregroundScale);
});

test('parallax depth zero disables all layer offsets and scale changes',()=>{
 const state=resolveParallaxState(.37,{parallaxDepth:0});
 assert.equal(state.backgroundX,0);
 assert.equal(state.backgroundY,0);
 assert.equal(state.foregroundX,0);
 assert.equal(state.foregroundY,0);
 assert.equal(state.characterX,0);
 assert.equal(state.characterY,0);
 assert.equal(state.foregroundScale,1);
 assert.equal(state.characterScale,1);
});

test('horizontal and vertical direction modes constrain movement to one axis',()=>{
 const horizontal=resolveParallaxState(.2,{parallaxDepth:80,parallaxDirection:'horizontal'});
 const vertical=resolveParallaxState(.2,{parallaxDepth:80,parallaxDirection:'vertical'});
 assert.equal(horizontal.backgroundY,0);
 assert.equal(horizontal.foregroundY,0);
 assert.equal(horizontal.characterY,0);
 assert.equal(vertical.backgroundX,0);
 assert.equal(vertical.foregroundX,0);
 assert.equal(vertical.characterX,0);
});

test('parallax clamps intensity, speed and progress to supported ranges',()=>{
 const state=resolveParallaxState(3,{parallaxDepth:900,parallaxSpeed:900});
 assert.equal(state.progress,1);
 assert.equal(state.depth,1);
 const before=resolveParallaxState(-2,{parallaxDepth:-50,parallaxSpeed:0});
 assert.equal(before.progress,0);
 assert.equal(before.depth,0);
});
