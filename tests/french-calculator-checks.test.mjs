import test from 'node:test';
import assert from 'node:assert/strict';
import {frenchMortgageInsurance,frenchTfsaEligibility} from '../src/lib/frenchCalculatorChecks.mjs';
const purchase={price:500000,deposit:50000,basePremium:13950,years:25,qualifiesFor30Years:false};
test('insured 25-year standard mortgage keeps base premium',()=>{
 const r=frenchMortgageInsurance(purchase);
 assert.equal(r.insured,true);assert.equal(r.invalid,false);assert.equal(r.premium,13950);
});
test('insured 30-year term requires eligibility and adds CMHC 0.2% surcharge',()=>{
 const r=frenchMortgageInsurance({...purchase,years:30});
 assert.equal(r.invalid,true);assert.equal(r.unsupportedAmortization,true);
 const eligible=frenchMortgageInsurance({...purchase,years:30,qualifiesFor30Years:true});
 assert.equal(eligible.invalid,false);assert.equal(eligible.premium,14850);
});
test('uninsured 30-year mortgage has no insurance premium',()=>{
 const r=frenchMortgageInsurance({...purchase,deposit:100000,years:30});
 assert.equal(r.insured,false);assert.equal(r.invalid,false);assert.equal(r.premium,0);
});
test('minimum deposit and impossible price or down payment suppress premium',()=>{
 for(const patch of [{deposit:24999},{price:0},{deposit:500001},{price:1500000,deposit:299999}]){
  const r=frenchMortgageInsurance({...purchase,...patch});assert.equal(r.invalid,true);assert.equal(r.premium,0);
 }
});
test('CELI age and residence years prevent eligibility before age 18',()=>{
 assert.deepEqual(frenchTfsaEligibility({year:2026,birth:2009,resident:2010}),{valid:true,eligibleYear:2027,eligible:false});
 assert.equal(frenchTfsaEligibility({year:2027,birth:2009,resident:2010}).eligible,true);
 assert.equal(frenchTfsaEligibility({year:2026,birth:1990,resident:2027}).valid,false);
 assert.equal(frenchTfsaEligibility({year:2026,birth:1990.5,resident:2010}).valid,false);
 assert.equal(frenchTfsaEligibility({year:2026,birth:1990,resident:2026}).eligibleYear,2026);
});
