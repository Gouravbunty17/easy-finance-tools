import test from "node:test";
import assert from "node:assert/strict";
import {getIncomeTaxRules,ontarioAdjustments,bcTaxReduction} from "../src/lib/annualIncomeTax.mjs";
import {estimateBasicPersonalIncomeTax} from "../src/lib/progressiveCapitalGains.mjs";
import {PROVINCIAL_DIVIDEND_CREDITS_2026,estimateDividendTax} from "../src/lib/dividendPersonalTax.mjs";
import {DIVIDEND_RULES} from "../src/lib/dividendTaxEstimate.mjs";
const near=(a,b,tol=.011)=>assert.ok(Math.abs(a-b)<=tol,`${a} != ${b}`);
const refs={
 AB:[[61200,154259,185111,246813,370220],[.08,.10,.12,.13,.14,.15],22769,[.0812,.0218]],
 BC:[[50363,100728,115648,140430,190405,265545],[.056,.077,.105,.1229,.147,.168,.205],13216,[.12,.0196]],
 MB:[[47000,100000],[.108,.1275,.174],15780,[.08,.007835]],
 NB:[[52333,104666,193861],[.094,.14,.16,.195],13664,[.14,.0275]],
 NL:[[44678,89354,159528,223340,285319,570638,1141275],[.087,.145,.158,.178,.198,.208,.213,.218],13094,[.063,.032]],
 NS:[[30995,61991,97417,157124],[.0879,.1495,.1667,.175,.21],11932,[.0885,.015]],
 NT:[[53003,106009,172346],[.059,.086,.122,.1405],18198,[.115,.06]],
 NU:[[55801,111602,181439],[.04,.07,.09,.115],19659,[.0551,.0261]],
 ON:[[53891,107785,150000,220000],[.0505,.0915,.1116,.1216,.1316],12989,[.10,.029863]],
 PE:[[33928,65820,106890,142520,200000],[.095,.1347,.166,.1762,.19,.20],15000,[.105,.013]],
 QC:[[54345,108680,132245],[.14,.19,.24,.2575],18952,[.117,.0342]],
 SK:[[54532,155805],[.105,.125,.145],20381,[.11,.02519]],
 YT:[[58523,117045,181440,500000],[.064,.09,.109,.128,.15],16452,[.1202,.0067]],
};
for(const [province,[limits,rates,bpa,dtc]] of Object.entries(refs)){
 test(province+" 2026 brackets, basic credit baseline and dividend reference rates",()=>{
  const rules=getIncomeTaxRules(2026,province).provincial;
  assert.deepEqual(rules.brackets.slice(0,-1).map(b=>b.max),limits);
  assert.deepEqual(rules.brackets.map(b=>b.rate),rates);
  assert.equal(rules.basicPersonal,bpa);
  assert.deepEqual(PROVINCIAL_DIVIDEND_CREDITS_2026[province],dtc);
  const result=estimateDividendTax({province,otherTaxableIncome:85000,eligible:1000,noneligible:1000});
  near(result.taxableAddition,2530);
  near(result.federalCredit,1380*.150198+1150*.090301);
  near(result.provincialCredit,1380*dtc[0]+1150*dtc[1]);
  const before=estimateBasicPersonalIncomeTax(85000,province),after=estimateBasicPersonalIncomeTax(87530,province,2026,{federalCredit:1380*.150198+1150*.090301,provincialCredit:1380*dtc[0]+1150*dtc[1]});
  near(result.domesticTaxChange,after.total-before.total,.021);
  assert.equal(estimateDividendTax({province,otherTaxableIncome:85000}).domesticTaxChange,0);
 });
}
test("CRA T5 factors and federal brackets",()=>{
 assert.deepEqual(DIVIDEND_RULES.eligible,{grossUp:1.38,federalCredit:.150198});
 assert.deepEqual(DIVIDEND_RULES.noneligible,{grossUp:1.15,federalCredit:.090301});
 const federal=getIncomeTaxRules(2026,"ON").federal;
 assert.deepEqual(federal.brackets.slice(0,-1).map(b=>b.max),[58523,117045,181440,258482]);
 assert.deepEqual(federal.brackets.map(b=>b.rate),[.14,.205,.26,.29,.33]);
});
test("Ontario surtax precedes DTC; basic reduction and health premium follow",()=>{
 const r=ontarioAdjustments(8000,100000,2026,1000);
 near(r.surtax,635.84);near(r.tax,8385.84);
 const low=ontarioAdjustments(500,30000,2026,200);
 near(low.reduction,300);near(low.tax,300);
 near(ontarioAdjustments(500,30000,2026,1000).tax,300);
});
test("BC reduction, non-refundable credit and zero-income boundaries",()=>{
 near(bcTaxReduction(1000,25570),690);
 near(bcTaxReduction(1000,35570),334);
 near(bcTaxReduction(1000,44952),0);
 const r=estimateBasicPersonalIncomeTax(26000,"BC",2026,{federalCredit:100000,provincialCredit:100000});
 assert.equal(r.total,0);
});
