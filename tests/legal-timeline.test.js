import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveLegalTimelineState } from '../src/render.js';

test('legal timeline reveals events in entered order as progress advances',()=>{
 const events=[{date:'Nov 1',label:'Filing'},{date:'Nov 8',label:'Hearing'},{date:'Dec 2',label:'Decision'}];
 const start=resolveLegalTimelineState(0,events);
 const middle=resolveLegalTimelineState(.5,events);
 assert.equal(start.revealCount,0);
 assert.deepEqual(middle.items.map(item=>item.revealed),[true,true,false]);
 assert.equal(middle.activeIndex,1);
 assert.equal(middle.items[1].label,'Hearing');
});

test('legal timeline limits events to five and clamps progress',()=>{
 const events=Array.from({length:7},(_,i)=>({date:'D'+i,label:'Event '+i}));
 const state=resolveLegalTimelineState(4,events);
 assert.equal(state.progress,1);
 assert.equal(state.items.length,5);
 assert.equal(state.revealCount,5);
 assert.equal(resolveLegalTimelineState(-1,events).progress,0);
});

test('empty legal timeline has no active event',()=>{
 const state=resolveLegalTimelineState(.5,[]);
 assert.equal(state.activeIndex,-1);
 assert.equal(state.revealCount,0);
});

test('legal timeline handles missing or non-array input safely',()=>{
 assert.equal(resolveLegalTimelineState(.5).activeIndex,-1);
 assert.equal(resolveLegalTimelineState(.5,{}).items.length,0);
});
