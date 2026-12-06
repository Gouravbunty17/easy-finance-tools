import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateTfsaRoomFromTotals} from '../src/lib/tfsaRoomEstimate.mjs';
test('selected-year contributions counted once',()=>{
 assert.deepEqual(calculateTfsaRoomFromTotals({accruedRoom:116500,priorContributions:100000,restoredWithdrawals:3000,currentContributions:7500}),{usedRoom:104500,estimatedRoom:12000,excess:0});
});
test('restored withdrawal can exceed historical deposits after investment growth',()=>{
 assert.deepEqual(calculateTfsaRoomFromTotals({accruedRoom:116500,priorContributions:10000,restoredWithdrawals:18000,currentContributions:0}),{usedRoom:-8000,estimatedRoom:124500,excess:0});
});
test('excess is separate from available room',()=>{
 assert.deepEqual(calculateTfsaRoomFromTotals({accruedRoom:109000,priorContributions:109000,restoredWithdrawals:0,currentContributions:1000}),{usedRoom:110000,estimatedRoom:0,excess:1000});
});
