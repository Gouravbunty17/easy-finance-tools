import test from 'node:test';
import assert from 'node:assert/strict';
import {compareTfsaRrsp} from '../src/lib/tfsaRrspComparison.mjs';
const base={budget:5000,income:90000,province:'AB',year:2026,tfsaRoom:10000,rrspRoom:20000,annualReturn:6,years:20,withdrawalTaxRate:30.5};
const close=(a,b,tolerance=.02)=>assert.ok(Math.abs(a-b)<=tolerance,`expected ${b}, got ${a}`);
test('equal net contributions at a constant 30.5% current and future tax rate',()=>{
 const r=compareTfsaRrsp(base);
 assert.equal(r.matchedBudget,5000);
 close(r.rrspContribution,5000/.695);
 close(r.rrspContribution-r.taxSaving,r.tfsaContribution);
 close(r.breakEven,.305,.00001);
 close(r.tfsaValue,5000*1.06**20);
 close(r.rrspAfterTax,r.tfsaValue,.05);
});
test('lower withdrawal tax increases RRSP modeled value; higher tax reduces it',()=>{
 assert.ok(compareTfsaRrsp({...base,withdrawalTaxRate:20}).difference>0);
 assert.ok(compareTfsaRrsp({...base,withdrawalTaxRate:40}).difference<0);
});
test('progressive deduction crossing Alberta and federal brackets',()=>{
 // Independent unrounded saving is $5,322.005. Allow either cent rounding,
 // so a $14,678 budget is sufficient for the full $20,000 contribution.
 const scenario={...base,income:70000,budget:14678,rrspRoom:20000,tfsaRoom:20000,years:0};
 const r=compareTfsaRrsp(scenario);
 assert.equal(r.rrspContribution,20000);
 close(r.taxSaving,5322.005,.006);
 close(r.matchedBudget,20000-r.taxSaving,.001);
 assert.ok(r.matchedBudget<=scenario.budget);
 // A one-cent tighter budget must never be exceeded to reach the gross target.
 const tight=compareTfsaRrsp({...scenario,budget:14677.99});
 assert.ok(tight.matchedBudget<=14677.99);
 assert.ok(tight.rrspContribution<=20000);
 close(tight.rrspContribution-tight.taxSaving,tight.tfsaContribution,.001);
});
test('both room limits enforce equal net costs',()=>{
 for(const scenario of [{tfsaRoom:2000},{rrspRoom:3000},{tfsaRoom:0},{rrspRoom:0}]){
  const r=compareTfsaRrsp({...base,...scenario});
  assert.ok(r.roomLimited);
  assert.ok(r.tfsaContribution<=(scenario.tfsaRoom??base.tfsaRoom));
  assert.ok(r.rrspContribution<=(scenario.rrspRoom??base.rrspRoom));
  close(r.tfsaContribution,r.rrspContribution-r.taxSaving,.011);
  close(r.matchedBudget+r.unusedBudget,base.budget,.011);
 }
});
test('zero tax saving at low taxable income and no double-counting',()=>{
 const r=compareTfsaRrsp({...base,income:10000,withdrawalTaxRate:0});
 assert.equal(r.taxSaving,0);
 assert.equal(r.rrspContribution,r.tfsaContribution);
 close(r.rrspAfterTax,r.tfsaValue);
});
test('2027 uses supported shared rules, Quebec 2027 unavailable',()=>{
 const a=compareTfsaRrsp({...base,income:60000});
 const b=compareTfsaRrsp({...base,income:60000,year:2027});
 assert.notEqual(a.rrspContribution,b.rrspContribution);
 assert.throws(()=>compareTfsaRrsp({...base,year:2027,province:'QC'}),/Unsupported province/);
});
