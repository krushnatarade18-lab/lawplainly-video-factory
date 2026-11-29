import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveCaseImpactMatrixState } from '../src/render.js';

test('case impact matrix reveals groups in sequence',()=>{
 const s=resolveCaseImpactMatrixState(.34,{people:'Families',businesses:'Employers',government:'Agencies'});
 assert.equal(s.revealCount,2);
 assert.deepEqual(s.cards.map(c=>c.revealed),[true,true,false]);
});
test('case impact matrix clamps progress and bounds editor text',()=>{
 const s=resolveCaseImpactMatrixState(3,{people:'p'.repeat(240),status:'s'.repeat(90)});
 assert.equal(s.progress,1);
 assert.equal(s.cards[0].impact.length,180);
 assert.equal(s.status.length,46);
});
test('case impact matrix handles absent or malformed details',()=>{
 const s=resolveCaseImpactMatrixState(-1,null);
 assert.equal(s.progress,0);
 assert.equal(s.revealCount,0);
 assert.equal(s.cards.length,3);
 assert.equal(s.cards[2].timing,'Timing not entered');
});
