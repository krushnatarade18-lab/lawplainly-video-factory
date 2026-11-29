import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveLegalDocumentState } from '../src/render.js';

test('legal document highlight finds an exact case-insensitive phrase',()=>{
 const state=resolveLegalDocumentState(.5,'The Internal Revenue Service issued this notice.','internal revenue service');
 assert.equal(state.hasMatch,true);
 assert.equal(state.matchStart,4);
 assert.equal(state.matchEnd,28);
 assert.ok(state.highlightProgress>0&&state.highlightProgress<1);
});

test('legal document highlight safely handles missing phrases',()=>{
 const state=resolveLegalDocumentState(.7,'A source excerpt with verified wording.','not present');
 assert.equal(state.hasMatch,false);
 assert.equal(state.matchStart,-1);
 assert.ok(state.highlightProgress>=0&&state.highlightProgress<=1);
});

test('legal document animation clamps progress',()=>{
 assert.equal(resolveLegalDocumentState(4,'text','text').progress,1);
 assert.equal(resolveLegalDocumentState(-2,'text','text').progress,0);
});
