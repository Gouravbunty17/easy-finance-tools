import test from "node:test";
import assert from "node:assert/strict";
import {PROVINCE_COMPARISON,WORKED_EXAMPLES,ONTARIO_WITH_RRSP,JURISDICTIONS} from "../src/lib/incomeTaxComparison.mjs";
import {estimateAnnualIncomeTax} from "../src/lib/annualIncomeTax.mjs";
test("all 13 jurisdictions and every worked example use the unchanged 2026 engine",()=>{
 assert.equal(PROVINCE_COMPARISON.length,13);
 assert.equal(new Set(PROVINCE_COMPARISON.map(r=>r.province)).size,13);
 assert.deepEqual(PROVINCE_COMPARISON.map(r=>r.province),JURISDICTIONS.map(x=>x[0]));
 assert.ok(PROVINCE_COMPARISON.every(r=>r.income===80000&&r.year===2026&&r.rrsp===0));
 assert.deepEqual(WORKED_EXAMPLES.map(r=>[r.province,r.income]),[["AB",50000],["BC",120000],["QC",80000]]);
 for(const r of [...PROVINCE_COMPARISON,...WORKED_EXAMPLES,ONTARIO_WITH_RRSP]){
  const expected=estimateAnnualIncomeTax({income:r.income,rrsp:r.rrsp,province:r.province,year:2026,selfEmployed:false});
  for(const [key,value] of Object.entries(expected))assert.equal(r[key],value,key);
  assert.equal(r.incomeTaxRate,(expected.federalTax+expected.provTax)/r.income);
  assert.ok(Math.abs(r.income-r.totalDeductions-r.takeHome)<.000001);
 }
});
test("independent published 2026 payroll reference values for the worked examples",()=>{
 // Official tables checked 2026-12-14; these are independent payroll component benchmarks, not full-year income-tax return totals.
 // CRA: CPP $3,500 exemption, 5.95%, $4,230.45 first-tier max; CPP2 $416 max.
 // https://www.canada.ca/en/employment-social-development/programs/pensions/pension/statistics/2026-quarterly-october-december.html
 // CRA: EI 1.63%, max $1,123.07; Quebec max $895.70.
 // https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/employment-insurance-ei/ei-premium-rates-maximums.html
 // RQ: QPP $4,479.30 first-tier max, 4% over $74,600 to $85,000.
 // https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/calculating-source-deductions-and-contributions/qpp-contributions/maximum-pensionable-earnings-and-contribution-rate/
 // RQ: QPIP 0.430%, maximum insurable earnings $103,000.
 // https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/calculating-source-deductions-and-contributions/qpip-premiums/maximum-insurable-earnings-and-premium-rate/
 const references=[{province:"AB",cpp:2766.75,ei:815,qpip:0},{province:"BC",cpp:4646.45,ei:1123.07,qpip:0},{province:"QC",cpp:4695.30,ei:895.70,qpip:344}];
 for(const {province,...expected} of references){
  const row=WORKED_EXAMPLES.find(r=>r.province===province);
  for(const [key,value] of Object.entries(expected))assert.ok(Math.abs(row[key]-value)<.01,province+" "+key+": "+row[key]+" vs "+value);
 }
});
