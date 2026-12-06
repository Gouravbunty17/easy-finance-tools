import test from 'node:test';
import assert from 'node:assert/strict';
import {annualCpp, getIncomeTaxRules, federalBasicPersonalAmount, bracketTax, estimateAnnualIncomeTax} from '../src/lib/annualIncomeTax.mjs';
test('published federal thresholds and BPA',()=>{
 assert.deepEqual(getIncomeTaxRules(2027,'ON').federal.brackets.slice(0,4).map(b=>b.max),[60044,120088,186157,265203]);
 assert.equal(federalBasicPersonalAmount(0,2027),16879);
 assert.equal(federalBasicPersonalAmount(265203,2027),15214);
 assert.equal(federalBasicPersonalAmount((186157+265203)/2,2027),16046.5);
 assert.equal(federalBasicPersonalAmount(0,2026),16452);
});
test('CPP and CPP2 annual cap and threshold regressions',()=>{
 assert.equal(annualCpp(3500,2027).total,0);
 assert.equal(annualCpp(76700,2027).total,4209);
 assert.equal(annualCpp(87400,2027).total,4637);
 assert.equal(annualCpp(200000,2026).total,4646.45);
 assert.equal(annualCpp(85000,2027).cpp2,332);
});
test('all twelve non-Quebec provinces and territories have finite estimates',()=>{
 for(const province of ['AB','BC','MB','NB','NL','NS','NT','NU','ON','PE','SK','YT']) {
  for(const year of [2026,2027]){
   const zero=estimateAnnualIncomeTax({income:0,province,year});
   assert.equal(zero.totalDeductions,0);
   const r=estimateAnnualIncomeTax({income:100000,province,year});
   assert.ok(Number.isFinite(r.takeHome)&&r.takeHome>0&&r.takeHome<100000);
   assert.equal(r.ei,year===2027?1161.12:1123.07);
   const reduced=estimateAnnualIncomeTax({income:100000,rrsp:10000,province,year});
   assert.ok(reduced.federalTax+reduced.provTax<r.federalTax+r.provTax);
  }
 }
 assert.throws(()=>getIncomeTaxRules(2027,'QC'),/Unsupported province/);
});
test('2027 BC brackets unchanged; Ontario thresholds and Manitoba freeze',()=>{
 assert.deepEqual(getIncomeTaxRules(2027,'BC').provincial,getIncomeTaxRules(2026,'BC').provincial);
 assert.equal(getIncomeTaxRules(2027,'ON').provincial.brackets[0].max,55023);
 assert.equal(getIncomeTaxRules(2027,'MB').provincial.brackets[0].max,47000);
 assert.equal(getIncomeTaxRules(2027,'NL').provincial.basicPersonal,15495);
});
test('progressive federal bracket calculation does not tax all income at next rate',()=>{
 const b=getIncomeTaxRules(2027,'ON').federal.brackets;
 assert.ok(Math.abs(bracketTax(60045,b)-60044*.14-.205)<1e-8);
});
test('employee and simplified self-employed payroll cap',()=>{
 const r=estimateAnnualIncomeTax({income:100000,province:'ON',year:2027,selfEmployed:true});
 assert.equal(r.cpp,9274);assert.equal(r.ei,0);
});
