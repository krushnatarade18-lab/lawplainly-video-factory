import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveEvidenceBoardState } from '../src/render.js';

test('evidence board reveals up to three source cards in sequence',()=>{
 const entries=[{claim:'Claim one',source:'IRS'},{claim:'Claim two',source:'FTC'},{claim:'Claim three',source:'Court'}];
 const state=resolveEvidenceBoardState(.5,entries);
 assert.equal(state.revealCount,2);
 assert.deepEqual(state.items.map(x=>x.revealed),[true,true,false]);
 assert.equal(state.items[1].source,'FTC');
});
test('evidence board clamps progress and limits entries',()=>{
 const entries=Array.from({length:5},(_,i)=>({claim:'Claim '+i,source:'Source '+i}));
 const state=resolveEvidenceBoardState(2,entries);
 assert.equal(state.progress,1);
 assert.equal(state.items.length,3);
 assert.equal(state.revealCount,3);
 assert.equal(resolveEvidenceBoardState(-1,entries).progress,0);
});
test('evidence board handles missing and malformed input',()=>{
 assert.equal(resolveEvidenceBoardState(.4).items.length,0);
 assert.equal(resolveEvidenceBoardState(.4,{}).revealCount,0);
});
