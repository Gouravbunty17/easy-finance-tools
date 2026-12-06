import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateRegisteredContribution} from '../src/lib/registeredContributionEstimate.mjs';
const scenario={income:70000,contribution:20000,availableRoom:25000,province:'AB',year:2026,balance:10000,annualReturn:5,years:2};
test('deduction crosses federal and Alberta brackets, not a flat marginal rate',()=>{
 const r=estimateRegisteredContribution(scenario);
 // Federal: 11,477 * 20.5% + 8,523 * 14%; AB: 8,800 * 10% + 11,200 * 8%.
 // Unrounded independent bracket total is $5,322.005; either cent rounding is acceptable.
 assert.ok(Math.abs(r.taxSaving-5322.005)<.006, `Unexpected tax saving: ${r.taxSaving}`);
 assert.equal(r.eligible,20000);
 assert.equal(r.remainingRoom,5000);
 assert.equal(r.projectedBalance,33075);
});
test('FHSA deductible contribution is constrained by both room and lifetime remaining',()=>{
 const r=estimateRegisteredContribution({...scenario,contribution:16000,availableRoom:16000,lifetimeRemaining:3000});
 assert.equal(r.eligible,3000);
 assert.equal(r.excessPlanned,13000);
 assert.equal(r.remainingRoom,0);
});
test('RRSP carryforward room can exceed national ceiling; deduction limited to income',()=>{
 const r=estimateRegisteredContribution({...scenario,income:20000,contribution:40000,availableRoom:50000});
 assert.equal(r.eligible,40000);
 assert.equal(r.deduction,20000);
 assert.ok(r.taxSaving>=0&&r.taxSaving<=20000);
});
test('zero contribution, Quebec preview restriction, and negative growth',()=>{
 assert.equal(estimateRegisteredContribution({...scenario,contribution:0}).taxSaving,0);
 assert.equal(estimateRegisteredContribution({...scenario,annualReturn:-10,years:1}).projectedBalance,27000);
 assert.throws(()=>estimateRegisteredContribution({...scenario,province:'QC',year:2027}),/Unsupported province/);
});
test('2027 uses published progressive brackets',()=>{
 const r=estimateRegisteredContribution({...scenario,year:2027});
 assert.ok(Math.abs(r.taxSaving-5198.66)<=.01);
});
