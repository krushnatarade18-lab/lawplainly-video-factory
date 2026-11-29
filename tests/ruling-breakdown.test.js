import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveRulingBreakdownState } from '../src/render.js';

test('ruling breakdown reveals issue, holding and impact in sequence',()=>{
 const state=resolveRulingBreakdownState(.5,{issue:'Constitutional question',holding:'The statute was upheld',impact:'The rule remains in effect',vote:'6–3'});
 assert.deepEqual(state.cards.map(card=>card.revealed),[true,true,false]);
 assert.equal(state.revealCount,2);
 assert.equal(state.cards[0].text,'Constitutional question');
 assert.equal(state.vote,'6–3');
});

test('ruling breakdown clamps progress and text lengths',()=>{
 const state=resolveRulingBreakdownState(5,{issue:'x'.repeat(250),holding:'Held',impact:'Impact',vote:'v'.repeat(80)});
 assert.equal(state.progress,1);
 assert.equal(state.revealCount,3);
 assert.equal(state.cards[0].text.length,190);
 assert.equal(state.vote.length,48);
 assert.equal(resolveRulingBreakdownState(-1,{}).progress,0);
});

test('ruling breakdown safely handles missing or malformed details',()=>{
 const state=resolveRulingBreakdownState(.4,null);
 assert.equal(state.cards.length,3);
 assert.equal(state.cards[0].text,'Add a verified explanation');
 assert.equal(state.revealCount,2);
});
