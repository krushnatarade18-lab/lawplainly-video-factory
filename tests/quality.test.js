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

import { createDemoProject } from '../src/demoMedia.js';

test('built-in sample is a complete 26-scene 61-second project with no preflight warnings',()=>{
 const demo=createDemoProject();
 const duration=demo.scenes.reduce((n,scene)=>n+scene.duration,0);
 const report=inspectProject({script:demo.script,scenes:demo.scenes,assets:demo.assets,totalDuration:duration});
 assert.equal(demo.scenes.length,26);
 assert.ok(Math.abs(duration-61)<0.001);
 assert.equal(report.errors.length,0);
 assert.equal(report.warnings.length,0,report.warnings.join(' | '));
 assert.ok(demo.scenes.every(scene=>scene.status==='approved'&&scene.sourceNotes&&scene.assetIds.length===3));
 assert.ok(demo.assets.some(asset=>asset.role==='voice'));
 assert.ok(demo.assets.some(asset=>asset.role==='music'));
});

test('audio gain above supported range blocks export',()=>{
 const report=inspectProject({...valid,scenes:[{...valid.scenes[0],voiceGain:180}]});
 assert.equal(report.passed,false);
 assert.match(report.errors.join(' '),/gain must be between 0% and 150%/);
});
test('negative audio trim points block export',()=>{
 const report=inspectProject({...valid,scenes:[{...valid.scenes[0],audioSourceIn:-1}]});
 assert.equal(report.passed,false);
 assert.match(report.errors.join(' '),/Audio clip IN\/OUT points cannot be negative/);
});
test('overlong mobile captions produce a preflight warning',()=>{
 const report=inspectProject({...valid,scenes:[{...valid.scenes[0],caption:'word '.repeat(24)}]});
 assert.match(report.warnings.join(' '),/exceed 110 characters/);
});

test('non-finite audio gain and trim values block export',()=>{
 const gain=inspectProject({...valid,scenes:[{...valid.scenes[0],musicGain:'NaN'}]});
 assert.equal(gain.passed,false);
 assert.match(gain.errors.join(' '),/gain must be between 0% and 150%/);
 const trim=inspectProject({...valid,scenes:[{...valid.scenes[0],audioSourceOut:'Infinity'}]});
 assert.equal(trim.passed,false);
 assert.match(trim.errors.join(' '),/must be finite numbers/);
});
