import test from 'node:test';
import assert from 'node:assert/strict';
import { getCharacterProfile, buildCharacterBible } from '../src/characterLibrary.js';
import { applyLocalAutoEdit } from '../src/autoEditor.js';

test('script roles map to reusable consistent character identities',()=>{
 const first=getCharacterProfile('A consumer checks an insurance claim.');
 const second=getCharacterProfile('The customer asks about a refund.');
 assert.equal(first.id,'lp-consumer');
 assert.equal(first.identityKey,second.identityKey);
 assert.equal(first.skinTone,second.skinTone);
 assert.match(first.artStyle,/semi-realistic 2D/);
});

test('different story roles receive different character designs',()=>{
 const judge=getCharacterProfile('The judge explains the court ruling.');
 const official=getCharacterProfile('The IRS publishes a new notice.');
 assert.equal(judge.id,'lp-judge');
 assert.equal(official.id,'lp-official');
 assert.notEqual(judge.id,official.id);
});

test('character bible stores each recurring role once',()=>{
 const bible=buildCharacterBible([
  {narration:'A consumer files an insurance claim.'},
  {narration:'The consumer receives a refund.'},
  {narration:'The judge reviews the case.'}
 ]);
 assert.deepEqual(bible.map(x=>x.id),['lp-lawplainly-host','lp-consumer','lp-judge']);
});

test('auto editor attaches a consistent character and labels it illustrative',()=>{
 const scenes=applyLocalAutoEdit([
  {id:1,narration:'The IRS publishes a new notice.'},
  {id:2,narration:'The agency explains the deadline.'}
 ],'emerald 2.5D documentary');
 assert.equal(scenes[0].character.id,'lp-lawplainly-host');
 assert.equal(scenes[1].character.id,'lp-lawplainly-host');
 assert.equal(scenes[0].characterMode,'signature-host');
 assert.equal(scenes[1].characterVisible,true);
 assert.match(scenes[0].visualPrompt,/original illustrative character/i);
});
