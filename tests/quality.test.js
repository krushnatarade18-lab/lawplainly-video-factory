import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectProject } from '../src/quality.js';

const valid={script:'A verified legal explanation.',scenes:[{narration:'A verified legal explanation.',duration:4,videoSpeed:1,caption:'A verified legal explanation.',sourceNotes:'Official source checked',assetIds:[]}],assets:[]};

test('valid project passes blocking checks',()=>{const report=inspectProject(valid);assert.equal(report.passed,true);assert.equal(report.errors.length,0);});
test('restricted media blocks project',()=>{const report=inspectProject({...valid,scenes:[{...valid.scenes[0],assetIds:['bad']}],assets:[{id:'bad',kind:'video',rights:'restricted'}]});assert.equal(report.passed,false);assert.match(report.errors.join(' '),/DO NOT PUBLISH/);});
test('invalid visual trim is reported',()=>{const report=inspectProject({...valid,scenes:[{...valid.scenes[0],sourceIn:5,sourceOut:4}]});assert.equal(report.passed,false);assert.match(report.errors.join(' '),/visual clip OUT/);});
test('script and scene narration mismatch is warned',()=>{const report=inspectProject({...valid,scenes:[{...valid.scenes[0],narration:'A different narration.'}]});assert.equal(report.passed,true);assert.match(report.warnings.join(' '),/does not exactly match/);});
test('missing voiceover and visual media are warnings',()=>{const report=inspectProject(valid);assert.match(report.warnings.join(' '),/No linked visual media/);assert.match(report.warnings.join(' '),/No voiceover audio/);});
test('missing linked asset blocks project',()=>{const report=inspectProject({...valid,scenes:[{...valid.scenes[0],assetIds:['missing']}]});assert.equal(report.passed,false);assert.match(report.errors.join(' '),/missing from the library/);});
