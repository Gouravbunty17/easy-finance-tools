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
test('all thirteen provinces and territories have finite employee estimates',()=>{
 for(const province of ['AB','BC','MB','NB','NL','NS','NT','NU','ON','PE','QC','SK','YT']) {
  for(const year of [2026,2027]){
   const zero=estimateAnnualIncomeTax({income:0,province,year});
   assert.equal(zero.totalDeductions,0);
   const r=estimateAnnualIncomeTax({income:100000,province,year});
   assert.ok(Number.isFinite(r.takeHome)&&r.takeHome>0&&r.takeHome<100000);
   assert.equal(r.ei,province==='QC'?(year===2027?913.32:895.70):(year===2027?1161.12:1123.07));
   const reduced=estimateAnnualIncomeTax({income:100000,rrsp:10000,province,year});
   assert.ok(reduced.federalTax+reduced.provTax<r.federalTax+r.provTax);
  }
 }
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

test('2027 published provincial and territorial brackets and basic personal amounts',()=>{
 // CRA T4127 January 2027 Tables 8.1 and 8.2; Revenu Québec Principal Changes for 2027.
 const expected={
  AB:[[62424,157344,188813,251750,377625],[.08,.1,.12,.13,.14,.15],23225],
  BC:[[50363,100728,115648,140430,190405,265545],[.056,.077,.105,.1229,.147,.168,.205],13216],
  MB:[[47000,100000],[.108,.1275,.174],15780],
  NB:[[53693,107388,198902],[.094,.14,.16,.195],14019],
  NL:[[46152,92303,164792,230710,294734,589469,1178938],[.087,.145,.158,.178,.198,.208,.213,.218],15495],
  NS:[[32080,64160,100827,162624],[.0879,.1495,.1667,.175,.21],12350],
  NT:[[54381,108765,176827],[.059,.086,.122,.1405],18672],
  NU:[[57252,114503,186156],[.04,.07,.09,.115],20170],
  ON:[[55023,110049,150000,220000],[.0505,.0915,.1116,.1216,.1316],13261],
  PE:[[33928,65820,106890,142520,200000],[.095,.1347,.166,.1762,.19,.2],15000],
  QC:[[56055,112105,136410],[.14,.19,.24,.2575],19549],
  SK:[[55950,159856],[.105,.125,.145],21411],
  YT:[[60044,120088,186157,500000],[.064,.09,.109,.128,.15],16879],
 };
 for(const [province,[tops,rates,bpa]] of Object.entries(expected)){
  const p=getIncomeTaxRules(2027,province).provincial;
  assert.deepEqual(p.brackets.slice(0,-1).map(b=>b.max),tops,province);
  assert.deepEqual(p.brackets.map(b=>b.rate),rates,province);
  assert.equal(p.basicPersonal,bpa,province);
 }
});
