import test from 'node:test';
import assert from 'node:assert/strict';
import {annualCpp, getIncomeTaxRules, federalBasicPersonalAmount, bracketTax, estimateAnnualIncomeTax, ontarioHealthPremium, ontarioAdjustments, bcTaxReduction} from '../src/lib/annualIncomeTax.mjs';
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

const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<0.011,`expected ${expected}, got ${actual}`);
test('Ontario health premium tests all ramp boundaries and caps',()=>{
 for(const [income,expected] of [[20000,0],[21000,60],[25000,300],[36000,300],[37000,360],[38500,450],[48000,450],[48200,500],[48600,600],[72000,600],[72400,700],[72600,750],[200000,750],[200400,850],[200600,900],[300000,900]]) close(ontarioHealthPremium(income),expected);
});
test('Ontario surtax and reduction use annual year-specific thresholds',()=>{
 for(const [year,first,second,basic] of [[2026,5818,7446,300],[2027,5940,7603,306]]){
  close(ontarioAdjustments(first,85000,year).surtax,0);
  close(ontarioAdjustments(first+100,85000,year).surtax,20);
  close(ontarioAdjustments(second+100,125000,year).surtax,.2*(second+100-first)+36);
  close(ontarioAdjustments(100,22000,year).tax,120); // premium is not reduced
  close(ontarioAdjustments(basic+100,18000,year).reduction,basic-100);
 }
});
test('BC full-year reduction capped by basic tax and phased out by income',()=>{
 close(bcTaxReduction(1000,25570),690);
 close(bcTaxReduction(1000,35570),334);
 close(bcTaxReduction(100,20000),100);
 close(bcTaxReduction(1000,44952),0);
});
test('Ontario annual estimates include premium and surtax without double counting',()=>{
 const r=estimateAnnualIncomeTax({income:150000,province:'ON',year:2027});
 close(r.ontarioHealthPremium,750);
 assert.ok(r.ontarioSurtax>0);
 close(r.totalDeductions,r.federalTax+r.provTax+r.cpp+r.ei);
});
