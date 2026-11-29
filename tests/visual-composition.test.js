import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveVisualComposition } from '../src/render.js';

test('full-bleed composition fills the entire render frame',()=>{
 const box=resolveVisualComposition('full-bleed',1920,1080);
 assert.deepEqual([box.x,box.y,box.width,box.height],[0,0,1920,1080]);
 assert.equal(box.mode,'full-bleed');
});

test('split compositions reserve separate visual and text areas',()=>{
 const left=resolveVisualComposition('split-left',1920,1080);
 const right=resolveVisualComposition('split-right',1920,1080);
 assert.ok(left.x<right.x);
 assert.ok(left.width<1920&&right.width<1920);
 assert.ok(left.x+left.width<1920);
 assert.ok(right.x+right.width<=1920);
});

test('picture-in-picture and document focus use framed inset layouts',()=>{
 const pip=resolveVisualComposition('picture-in-picture',1920,1080);
 const doc=resolveVisualComposition('document-focus',1920,1080);
 assert.ok(pip.width<doc.width);
 assert.ok(doc.height>pip.height);
 assert.ok(pip.radius>0&&doc.radius>0);
});

test('unknown composition safely falls back to full bleed',()=>{
 const box=resolveVisualComposition('made-up-layout',1280,720);
 assert.equal(box.mode,'full-bleed');
 assert.equal(box.width,1280);
 assert.equal(box.height,720);
});
