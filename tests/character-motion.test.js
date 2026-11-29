import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveCharacterMotionState, resolveVisemeMouthState } from '../src/render.js';
import { getCharacterProfile, getHostCharacterProfile, buildCharacterBible } from '../src/characterLibrary.js';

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


test('manual character motion intensity scales body movement smoothly',()=>{
 const still=resolveCharacterMotionState({motionIntensity:0},2);
 const full=resolveCharacterMotionState({motionIntensity:1},2);
 assert.equal(still.intensity,0);
 assert.equal(still.breath,0);
 assert.equal(still.headTilt,0);
 assert.ok(Math.abs(full.breath)>=Math.abs(still.breath));
 assert.ok(Math.abs(full.headTilt)>=Math.abs(still.headTilt));
});
test('manual scene overrides can select every supported gesture and expression',()=>{
 for(const gesture of ['explain','point','emphasis','listen']){
  for(const expression of ['neutral','concerned','confident','serious']){
   const state=resolveCharacterMotionState({gesture,expression,motionIntensity:.4},1.5);
   assert.equal(state.gesture,gesture);
   assert.equal(state.expression,expression);
   assert.equal(state.intensity,.4);
  }
 }
});

test('signature LawPlainly host keeps one recurring boss identity across every scene',()=>{
 const host=getHostCharacterProfile();
 assert.equal(host.role,'host');
 assert.equal(host.identityKey,'lawplainly-signature-host-v1');
 assert.equal(buildCharacterBible([{narration:'The IRS issued a notice.'}])[0].identityKey,host.identityKey);
});

test('host mouth opening follows measured voice level instead of free-running when audio is measured',()=>{
 const quiet=resolveCharacterMotionState({speakingLevel:0},1);
 const loud=resolveCharacterMotionState({speakingLevel:.08},1);
 assert.equal(quiet.speaking,false);
 assert.equal(quiet.mouthOpen,0);
 assert.equal(loud.speaking,true);
 assert.ok(loud.mouthOpen>quiet.mouthOpen);
});

test('voice viseme timing selects realistic open, closed and rounded mouth shapes',()=>{
 const track=[{viseme:'PP',start:0,duration:.12},{viseme:'aa',start:.12,duration:.2},{viseme:'O',start:.32,duration:.2}];
 const closed=resolveVisemeMouthState(track,.05);
 const open=resolveVisemeMouthState(track,.18);
 const rounded=resolveVisemeMouthState(track,.38);
 assert.equal(closed.speaking,false);
 assert.ok(open.open>closed.open);
 assert.equal(rounded.round,1);
 assert.ok(rounded.width<open.width);
});
test('voice viseme timeline returns a closed mouth outside spoken phonemes',()=>{
 assert.deepEqual(resolveVisemeMouthState([],1),{viseme:'sil',open:0,width:1,round:0,speaking:false});
});
