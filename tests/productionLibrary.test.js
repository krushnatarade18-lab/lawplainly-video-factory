import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTION_KITS, GLOBAL_ASSET_CATEGORIES, getProductionKit, formatStorage } from '../src/productionLibrary.js';

test('production kits cover the channel core topics',()=>{
 assert.deepEqual(PRODUCTION_KITS.map(x=>x.id),['legal','insurance','tax','consumer','policy']);
 for(const kit of PRODUCTION_KITS){assert.ok(kit.characters.length>=3);assert.ok(kit.visuals.length>=4);assert.ok(kit.sequence.length>=5);assert.ok(kit.audio.length>=3)}
});

test('kit lookup falls back safely',()=>{
 assert.equal(getProductionKit('insurance').name,'Insurance Investigation');
 assert.equal(getProductionKit('unknown').id,'legal');
});

test('asset taxonomy includes reusable documentary building blocks',()=>{
 const ids=GLOBAL_ASSET_CATEGORIES.map(x=>x.id);
 for(const id of ['characters','backgrounds','documents','maps','broll','music','sfx','templates'])assert.ok(ids.includes(id));
});

test('storage formatting remains readable across sizes',()=>{
 assert.equal(formatStorage(0),'0 B');
 assert.equal(formatStorage(1024),'1.0 KB');
 assert.equal(formatStorage(1048576),'1.0 MB');
 assert.equal(formatStorage(1073741824),'1.00 GB');
 assert.equal(formatStorage(NaN),'Unknown');
});
