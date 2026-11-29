import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveFinancialChartState } from '../src/render.js';

test('financial chart scales bars to the largest absolute value',()=>{
 const state=resolveFinancialChartState(.5,[{label:'Premium',value:500},{label:'Limit',value:1000}]);
 assert.equal(state.items[1].barWidth,state.easedProgress);
 assert.ok(state.items[0].barWidth>0&&state.items[0].barWidth<1);
});

test('financial chart clamps progress and supports negative values',()=>{
 const state=resolveFinancialChartState(2,[{label:'Adjustment',value:-250},{label:'Zero',value:0}]);
 assert.equal(state.progress,1);
 assert.equal(state.items[0].negative,true);
 assert.equal(state.items[1].barWidth,0);
});

test('financial chart limits entries and safely defaults invalid numbers',()=>{
 const state=resolveFinancialChartState(-1,[{label:'Bad',value:'not a number'},{label:'Two',value:2},{label:'Three',value:3},{label:'Four',value:4},{label:'Five',value:5}]);
 assert.equal(state.progress,0);
 assert.equal(state.items.length,4);
 assert.equal(state.items[0].value,0);
});
