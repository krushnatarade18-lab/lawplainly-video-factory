import test from 'node:test';
import assert from 'node:assert/strict';
import { applyLocalAutoEdit } from '../src/autoEditor.js';

const source=[
 {id:1,start:0,duration:2.4,narration:'Read the original IRS notice before making a decision.',caption:'Read the original IRS notice before making a decision.',status:'approved',sourceNotes:'Official IRS notice supplied'},
 {id:2,start:2.4,duration:3,narration:'The deadline may change who is eligible for a refund.',caption:'The deadline may change who is eligible for a refund.',status:'needs-review',sourceNotes:''}
];

test('local auto editor preserves every narration word, timing and scene order',()=>{
 const edited=applyLocalAutoEdit(source,'Premium American legal documentary');
 assert.equal(edited.map(s=>s.narration).join(' '),source.map(s=>s.narration).join(' '));
 assert.deepEqual(edited.map(s=>s.duration),source.map(s=>s.duration));
 assert.deepEqual(edited.map(s=>s.id),[1,2]);
 assert.equal(edited[0].status,'approved');
 assert.equal(edited[1].status,'needs-review');
});

test('local auto editor creates source-aware document direction without fabricating a URL',()=>{
 const edited=applyLocalAutoEdit(source,'Legal documentary');
 assert.match(edited[0].visual,/DOCUMENT|SOURCE/);
 assert.match(edited[0].direction,/real source page/i);
 assert.match(edited[0].direction,/blue/i);
 assert.doesNotMatch(edited[0].sourceNotes,/https?:\/\//);
 assert.match(edited[1].sourceNotes,/SOURCE CHECK REQUIRED/);
});

test('local auto editor applies documentary motion, captions, cuts and default mix',()=>{
 const edited=applyLocalAutoEdit(source,'Premium legal documentary');
 for(const scene of edited){
  assert.ok(scene.motion);
  assert.ok(scene.transition);
  assert.equal(scene.caption,scene.narration);
  assert.equal(scene.voiceGain,100);
  assert.equal(scene.musicGain,18);
  assert.equal(scene.sfxGain,35);
  assert.equal(scene.captionEmphasis,'key-words');
  assert.equal(scene.editEngine,'local-director-v2');
 }
 assert.equal(edited[0].transition,'Fade in');
 assert.equal(edited[1].transition,'Wipe left');
});

test('local auto editor is deterministic and does not mutate input scenes',()=>{
 const before=JSON.stringify(source);
 const a=applyLocalAutoEdit(source,'documentary');
 const b=applyLocalAutoEdit(source,'documentary');
 assert.deepEqual(a,b);
 assert.equal(JSON.stringify(source),before);
});

test('selected production kit changes scene direction and is recorded on each scene',()=>{
 const insurance=applyLocalAutoEdit(source,'Premium documentary','insurance');
 assert.equal(insurance[0].productionKit,'insurance');
 assert.equal(insurance[0].productionKitName,'Insurance Investigation');
 assert.match(insurance[0].direction,/coverage decision trees/i);
 assert.match(insurance[0].editReason,/Insurance Investigation/);
 const tax=applyLocalAutoEdit(source,'Premium documentary','tax');
 assert.equal(tax[0].productionKit,'tax');
 assert.match(tax[0].direction,/official IRS source pages/i);
});
