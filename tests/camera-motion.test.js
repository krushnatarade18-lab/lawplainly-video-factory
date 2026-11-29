import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveCameraMotionState } from '../src/render.js';

test('camera presets retain their established start and end framing',()=>{
 const start=resolveCameraMotionState('slow-push-in',0);
 const end=resolveCameraMotionState('slow-push-in',1);
 assert.equal(start.zoom,1);
 assert.equal(end.zoom,1.12);
 const pullOut=resolveCameraMotionState('slow-pull-out',1);
 assert.equal(pullOut.zoom,1);
});

test('manual zoom keyframes interpolate with smooth easing',()=>{
 const start=resolveCameraMotionState('static',0,{cameraStartZoom:105,cameraEndZoom:125});
 const middle=resolveCameraMotionState('static',.5,{cameraStartZoom:105,cameraEndZoom:125});
 const end=resolveCameraMotionState('static',1,{cameraStartZoom:105,cameraEndZoom:125});
 assert.equal(start.zoom,1.05);
 assert.equal(middle.zoom,1.15);
 assert.equal(end.zoom,1.25);
});

test('manual pan offsets and motion intensity are applied within safe bounds',()=>{
 const moved=resolveCameraMotionState('static',.5,{cameraPanX:50,cameraPanY:-25,cameraMotionIntensity:1});
 assert.equal(moved.x,.5);
 assert.equal(moved.y,-.25);
 const still=resolveCameraMotionState('pan-right',.5,{cameraMotionIntensity:0,cameraPanX:100,cameraPanY:100});
 assert.equal(still.zoom,1);
 assert.equal(still.x,0);
 assert.equal(still.y,0);
});

test('camera framing clamps zoom and pan values to supported limits',()=>{
 const state=resolveCameraMotionState('slow-push-in',1,{cameraStartZoom:500,cameraEndZoom:500,cameraPanX:900,cameraPanY:-900});
 assert.equal(state.zoom,1.35);
 assert.equal(state.x,1);
 assert.equal(state.y,-1);
});

test('camera resolver clamps progress and rejects invalid intensity',()=>{
 const before=resolveCameraMotionState('slow-push-in',-4);
 const after=resolveCameraMotionState('slow-push-in',4);
 assert.equal(before.progress,0);
 assert.equal(after.progress,1);
 const safe=resolveCameraMotionState('slow-push-in',.5,{cameraMotionIntensity:NaN});
 assert.equal(safe.intensity,1);
});
