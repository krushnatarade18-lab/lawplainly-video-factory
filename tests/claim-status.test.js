import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveClaimStatusState } from '../src/render.js';

test('claim status reveals claim, established facts and open questions in sequence',()=>{
 const state=resolveClaimStatusState(.34,{claim:'A claim was made',status:'The filing confirms it',context:'The court has not ruled'});
 assert.equal(state.revealCount,2);
 assert.deepEqual(state.cards.map(card=>card.revealed),[true,true,false]);
});
test('claim status clamps progress and bounds editor-entered text',()=>{
 const state=resolveClaimStatusState(8,{claim:'x'.repeat(240),classification:'y'.repeat(80)});
 assert.equal(state.progress,1);
 assert.equal(state.cards[0].text.length,180);
 assert.equal(state.classification.length,42);
});
test('claim status handles missing and malformed details safely',()=>{
 const state=resolveClaimStatusState(-1,null);
 assert.equal(state.progress,0);
 assert.equal(state.revealCount,0);
 assert.equal(state.cards.length,3);
});
