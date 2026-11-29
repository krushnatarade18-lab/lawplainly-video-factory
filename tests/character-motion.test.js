import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveCharacterMotionState } from '../src/render.js';
import { getCharacterProfile } from '../src/characterLibrary.js';

test('character motion uses supported defaults for an empty profile',()=>{
 const state=resolveCharacterMotionState({},0);
 assert.deepEqual(
  {gesture:state.gesture,expression:state.expression,phase:state.phase,breath:state.breath},
  {gesture:'explain',expression:'neutral',phase:.5,breath:0}
 );
});

test('character motion rejects unsupported gesture and expression values',()=>{
 const state=resolveCharacterMotionState({gesture:'dance',expression:'angry'},2);
 assert.equal(state.gesture,'explain');
 assert.equal(state.expression,'neutral');
 assert.equal(typeof state.blink,'boolean');
 assert.equal(typeof state.speaking,'boolean');
});

test('character motion supports explicit listening and muted speech',()=>{
 const state=resolveCharacterMotionState({gesture:'listen',expression:'serious',speaking:false},4);
 assert.equal(state.gesture,'listen');
 assert.equal(state.expression,'serious');
 assert.equal(state.speaking,false);
});

test('narration-aware character profile chooses a concerned pointing presenter for a warning with a deadline',()=>{
 const profile=getCharacterProfile('The warning explains the deadline and the risk of a scam.');
 assert.equal(profile.expression,'concerned');
 assert.equal(profile.gesture,'point');
});

test('legal narration receives a serious expression and recurring role identity',()=>{
 const first=getCharacterProfile('The judge explains the legal ruling.');
 const second=getCharacterProfile('The judge explains the legal ruling.');
 assert.equal(first.expression,'serious');
 assert.equal(first.role,'judge');
 assert.equal(first.identityKey,second.identityKey);
 assert.equal(first.gesture,'emphasis');
});
