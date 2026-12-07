import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import {annualCpp,getIncomeTaxRules,bcTaxReduction} from "../src/lib/annualIncomeTax.mjs";
import {getTaxYearReference,estimateEiPremium} from "../src/lib/taxYearReference.mjs";
import {frenchMortgageInsurance} from "../src/lib/frenchCalculatorChecks.mjs";
import {calculateTfsaRoomFromTotals} from "../src/lib/tfsaRoomEstimate.mjs";
// financial.js is ESM source in a repository without package.json type=module.
const source=await fs.readFile(new URL("../src/config/financial.js",import.meta.url),"utf8");
const f=await import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"));
const near=(a,b,tolerance=.01)=>assert.ok(Math.abs(a-b)<=tolerance,`${a} vs ${b}`);
// CRA published limits and T4127 January 2027; ESDC 2027 EI notice.
test("registered account limits and employee contribution ceilings",()=>{
 assert.equal(getTaxYearReference(2026).tfsaAnnualLimit,7000);
 assert.equal(getTaxYearReference(2027).tfsaAnnualLimit,7500);
 assert.equal(getTaxYearReference(2026).rrspDollarLimit,33810);
 assert.equal(getTaxYearReference(2027).rrspDollarLimit,35390);
 assert.equal(f.REGISTERED_ACCOUNT_LIMITS.rrspMaxContribution2028,36390);
 assert.equal(f.getTfsaAccruedRoom(2009,2026),109000);
 assert.equal(f.getTfsaAccruedRoom(2009,2027),116500);
 assert.equal(annualCpp(100000,2027).cpp,4209);
 assert.equal(estimateEiPremium(100000,2027),1161.12);
 assert.equal(estimateEiPremium(100000,2026),1123.07);
});
test("annual BC and Newfoundland rules distinguish full-year amounts from prorated payroll",()=>{
 assert.equal(getIncomeTaxRules(2026,"BC").provincial.brackets[0].rate,.056);
 assert.equal(getIncomeTaxRules(2027,"BC").provincial.brackets[0].rate,.056);
 assert.equal(bcTaxReduction(1000,25570),690);
 near(bcTaxReduction(1000,35570),334);
 assert.equal(getIncomeTaxRules(2026,"NL").provincial.basicPersonal,13094);
});
// CMHC published payment factor at 4.5%, 25 years is 5.53 per $1,000 (rounded).
test("fixed mortgage payment agrees with CMHC payment factor and zero-rate boundary",()=>{
 near(f.getMortgagePayment(1000,4.5,300),5.53,.005);
 near(f.getMortgagePayment(400000,0,300),400000/300);
 assert.equal(f.getMortgageMinimumDownPayment(500000),25000);
 assert.equal(f.getMortgageMinimumDownPayment(1000000),75000);
 assert.equal(f.getMortgageMinimumDownPayment(1500000),300000);
});
test("CMHC Home Start surcharge, 90% LTV, and invalid 1.5M purchase",()=>{
 const p={price:500000,deposit:50000,years:30,qualifiesFor30Years:true,basePremium:f.getCmhcPremium(450000,500000)};
 near(p.basePremium,13950);
 near(frenchMortgageInsurance(p).premium,14850);
 assert.equal(frenchMortgageInsurance({...p,qualifiesFor30Years:false}).invalid,true);
 assert.equal(frenchMortgageInsurance({...p,price:1500000,deposit:299999}).invalid,true);
});
test("TFSA restored withdrawals may exceed original contributions after gains",()=>{
 assert.deepEqual(calculateTfsaRoomFromTotals({accruedRoom:109000,priorContributions:20000,restoredWithdrawals:30000,currentContributions:1000}),{usedRoom:-9000,estimatedRoom:118000,excess:0});
});
