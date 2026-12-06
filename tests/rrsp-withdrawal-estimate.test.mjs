import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateRrspWithdrawal,estimateRrspWithholding} from '../src/lib/rrspWithdrawalEstimate.mjs';
test('ordinary RRSP lump sum withholding at exact thresholds',()=>{
 for(const [gross,rate] of [[0,0],[5000,.1],[5001,.2],[15000,.2],[15001,.3]]) assert.equal(estimateRrspWithholding(gross,'ON').rate,rate);
});
test('Quebec withholding includes separate 14% provincial source deduction',()=>{
 for(const [gross,amount] of [[5000,950],[6000,1440],[15000,3600],[20000,5800]]) assert.equal(estimateRrspWithholding(gross,'QC').amount,amount);
});
test('progressive RRSP withdrawal adds full amount to taxable income',()=>{
 const r=estimateRrspWithdrawal({withdrawal:20000,otherTaxableIncome:50000,province:'AB',year:2026});
 // 8,523 at 14%, 11,477 at 20.5%; 11,200 at 8%, 8,800 at 10%.
 assert.ok(Math.abs(r.taxImpact-5322.005)<.006);
 assert.equal(r.incomeAfter,70000);
 assert.equal(r.cashAfterWithholding,14000);
 assert.ok(Math.abs(r.possibleOverwithheld-(6000-r.taxImpact))<.01);
});
test('tax year changes modeled tax and override cannot exceed withdrawal',()=>{
 const scenario={withdrawal:20000,otherTaxableIncome:50000,province:'AB'};
 assert.ok(Math.abs(estimateRrspWithdrawal({...scenario,year:2027}).taxImpact-5198.66)<.011);
 assert.equal(estimateRrspWithdrawal({...scenario,withholdingOverride:25000}).cashAfterWithholding,0);
 assert.equal(estimateRrspWithdrawal({...scenario,withholdingOverride:0}).cashAfterWithholding,20000);
 assert.throws(()=>estimateRrspWithdrawal({...scenario,province:'QC',year:2027}),/Unsupported province/);
});
test('zero withdrawal and low-income basic personal credits',()=>{
 assert.equal(estimateRrspWithdrawal({withdrawal:0,otherTaxableIncome:50000,province:'ON'}).taxImpact,0);
 assert.equal(estimateRrspWithdrawal({withdrawal:1000,otherTaxableIncome:0,province:'ON'}).taxImpact,0);
});
