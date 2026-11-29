import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveOralArgumentsState } from '../src/render.js';

test('oral arguments reveals petitioner, respondent and court focus in sequence',()=>{
 const state=resolveOralArgumentsState(.34,{petitioner:'Petitioner position',respondent:'Respondent position',courtFocus:'Question before the court'});
 assert.equal(state.revealCount,2);
 assert.deepEqual(state.cards.map(card=>card.revealed),[true,true,false]);
});
test('oral arguments clamps progress and bounds all editor fields',()=>{
 const state=resolveOralArgumentsState(4,{petitioner:'p'.repeat(250),status:'s'.repeat(80)});
 assert.equal(state.progress,1);
 assert.equal(state.cards[0].text.length,190);
 assert.equal(state.status.length,46);
});
test('oral arguments handles missing details',()=>{
 const state=resolveOralArgumentsState(-2,null);
 assert.equal(state.progress,0);
 assert.equal(state.revealCount,0);
 assert.equal(state.cards.length,3);
});
