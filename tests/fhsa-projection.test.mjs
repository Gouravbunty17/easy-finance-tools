import test from 'node:test';
import assert from 'node:assert/strict';
import {projectFhsa} from '../src/lib/fhsaProjection.mjs';
const limits={fhsaAnnualLimit:8000,fhsaLifetimeLimit:40000,fhsaMaxCarryforward:8000};
const base={taxYear:2026,openingYear:2025,birthYear:1990,province:'AB',income:90000,availableRoomNow:8000,contributedToDate:0,currentBalance:0,annualContribution:8000,expectedReturn:0,yearsToPurchase:5};
const model=(patch={})=>projectFhsa({...base,...patch},limits);
test('standard five-year cash contribution plan respects lifetime limit and progressive tax',()=>{
 const r=model();
 assert.equal(r.yearOneTaxSavings,2440);
 assert.equal(r.totalTaxSavings,12200);
 assert.equal(r.totalFutureContributions,40000);
 assert.equal(r.lifetimeRemainingAtEnd,0);
 assert.equal(r.projectedBalance,40000);
});
test('progressive deduction crosses brackets; not flat marginal rate',()=>{
 const r=model({income:70000,availableRoomNow:16000,annualContribution:16000,yearsToPurchase:1});
 assert.equal(r.contributionUsedYearOne,16000);
 assert.ok(Math.abs(r.yearOneTaxSavings-4442.005)<.006);
});
test('opening year and previous cash deposits or transfers constrain available room',()=>{
 assert.equal(model({openingYear:2026,availableRoomNow:16000,annualContribution:16000}).yearOneRoom,8000);
 assert.equal(model({openingYear:2026,availableRoomNow:8000,contributedToDate:6000}).yearOneRoom,2000);
 assert.equal(model({contributedToDate:39000,availableRoomNow:16000}).totalFutureContributions,1000);
 assert.equal(model({contributedToDate:40000}).totalTaxSavings,0);
});
test('carryforward is capped and does not create lifetime room',()=>{
 const r=model({annualContribution:3000,yearsToPurchase:3});
 assert.equal(r.yearlyBreakdown[0].carryforwardNextYear,5000);
 assert.equal(r.yearlyBreakdown[1].roomThisYear,13000);
 assert.equal(r.yearlyBreakdown[1].carryforwardNextYear,8000);
 assert.equal(r.yearlyBreakdown[2].roomThisYear,16000);
 assert.equal(r.totalFutureContributions,9000);
});
test('account closure limits horizon, and invalid years produce no contributions',()=>{
 const r=model({openingYear:2023,yearsToPurchase:15});
 assert.equal(r.closingYear,2038);
 assert.equal(r.horizon,13);
 assert.equal(r.limitedHorizon,true);
 assert.equal(r.yearlyBreakdown.at(-1).calendarYear,2038);
 const older=model({birthYear:1955});
 assert.equal(older.horizon,1);
 assert.equal(older.closingYear,2026);
 for(const patch of [{openingYear:2027},{openingYear:2022},{birthYear:2010},{birthYear:1954}]){
  assert.equal(model(patch).horizon,0);
  assert.equal(model(patch).totalFutureContributions,0);
 }
});
test('tax-year preview changes deduction estimate and rejects Quebec 2027',()=>{
 const a=model({income:60000,yearsToPurchase:1});
 const b=model({income:60000,taxYear:2027,yearsToPurchase:1});
 assert.ok(a.yearOneTaxSavings>b.yearOneTaxSavings);
 assert.throws(()=>model({taxYear:2027,province:'QC'}),/Unsupported province/);
 assert.throws(()=>model({taxYear:2027,province:'QC',openingYear:2028}),/Unsupported province/);
});
