import test from 'node:test';
import assert from 'node:assert/strict';
import { getCaptionWordIndex } from '../src/captionTiming.js';

test('caption timing returns the active word at the beginning and end',()=>{
 assert.equal(getCaptionWordIndex('One two three',0),0);
 assert.equal(getCaptionWordIndex('One two three',1),2);
});

test('longer multi-syllable words receive more screen time than short words',()=>{
 const text='I understand extraordinary opportunities';
 const early=getCaptionWordIndex(text,.12);
 const middle=getCaptionWordIndex(text,.5);
 assert.equal(early,1);
 assert.ok(middle>=2);
});

test('punctuation adds a small natural pause after a phrase',()=>{
 const withPause=getCaptionWordIndex('Stop. Go now',.48);
 const withoutPause=getCaptionWordIndex('Stop Go now',.48);
 assert.ok(withPause<=withoutPause);
});

test('empty captions return no active word and single words remain stable',()=>{
 assert.equal(getCaptionWordIndex('',.5),-1);
 assert.equal(getCaptionWordIndex('Hello',.9),0);
});
