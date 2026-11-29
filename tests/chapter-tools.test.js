import test from 'node:test';
import assert from 'node:assert/strict';
import { buildChapterFiles } from '../src/chapterTools.js';

test('chapter export sorts scenes and creates YouTube timestamps',()=>{
 const result=buildChapterFiles([
  {start:0,duration:30,chapterTitle:'Introduction',chapterSourceUrl:'https://www.usa.gov'},
  {start:30,duration:40,chapterTitle:'The legal question',chapterSourceUrl:'https://www.supremecourt.gov'},
  {start:70,duration:50,chapterTitle:'What happens next'}
 ]);
 assert.match(result.chapters,/^00:00 Introduction/);
 assert.match(result.chapters,/00:30 The legal question/);
 assert.equal(result.count,3);
 assert.match(result.sources,/https:\/\/www\.supremecourt\.gov/);
 assert.equal(result.warnings.length,0);
});
test('chapter export inserts an opening chapter and warns about YouTube constraints',()=>{
 const result=buildChapterFiles([{start:18,duration:8,chapterTitle:'A short chapter'}]);
 assert.match(result.chapters,/^00:00 Introduction\n00:18 A short chapter/);
 assert.ok(result.warnings.length>=2);
});
test('chapter export handles no titles',()=>{
 const result=buildChapterFiles([{start:0,duration:30,narration:'No chapter set'}]);
 assert.equal(result.count,0);
 assert.equal(result.chapters,'');
});
