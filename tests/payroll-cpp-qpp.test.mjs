import test from "node:test";
import assert from "node:assert/strict";
import {annualCpp,estimateAnnualIncomeTax} from "../src/lib/annualIncomeTax.mjs";
const near=(a,b)=>assert.ok(Math.abs(a-b)<.011,`${a} != ${b}`);
test("2026 Quebec employee contribution limits and worker deduction",()=>{
 const c=annualCpp(120000,2026,"QC");
 near(c.cpp,4479.30);near(c.cpp2,416);near(c.base,3768.30);near(c.enhanced,1127);near(c.total,4895.30);
 const r=estimateAnnualIncomeTax({income:120000,province:"QC"});
 near(r.qpip,442.90);near(r.ei,895.70);near(r.workerDeduction,1450);
 near(r.taxableIncome,118873);near(r.provincialTaxableIncome,117423);
 near(r.takeHome,120000-r.federalTax-r.provTax-4895.30-442.90-895.70);
 assert.equal(r.pensionPlan,"QPP");
});
test("Quebec 100k employee tax with federal-only payroll credits and Quebec worker deduction",()=>{
 const r=estimateAnnualIncomeTax({income:100000,province:"QC"});
 const federal=(58523*.14+(98873-58523)*.205-(16452+3768.30+895.70+430+1501)*.14)*.835;
 const provincial=54345*.14+(97423-54345)*.19-18952*.14;
 near(r.federalTax,federal);near(r.provTax,provincial);
 near(r.takeHome,100000-federal-provincial-4895.30-895.70-430);
});
test("2026 Ontario sole proprietor Schedule 8 credit and deduction",()=>{
 const r=estimateAnnualIncomeTax({income:100000,province:"ON",selfEmployed:true});
 near(r.cpp,9292.90);near(r.cppBaseAndFirst,8460.90);near(r.cpp2,832);
 near(r.pensionBaseCredit,3519.45);near(r.pensionDeduction,5773.45);
 near(r.taxableIncome,94226.55);near(r.ei,0);near(r.qpip,0);
 const federal=58523*.14+(94226.55-58523)*.205-(16452+3519.45)*.14;
 near(r.federalTax,federal);
 near(r.takeHome,100000-r.federalTax-r.provTax-r.cpp);
});
test("2027 sole proprietor CPP base-rate change and both enhanced deductions",()=>{
 const r=estimateAnnualIncomeTax({income:100000,province:"AB",year:2027,selfEmployed:true});
 near(r.cpp,9274);near(r.pensionBaseCredit,3477);near(r.pensionDeduction,5797);near(r.taxableIncome,94203);
});
test("low income, RRSP deductions, and explicit unsupported Quebec combinations",()=>{
 const r=estimateAnnualIncomeTax({income:3000,province:"QC",rrsp:500});
 near(r.cpp,0);near(r.qpip,12.90);near(r.workerDeduction,180);near(r.provincialTaxableIncome,2320);
 assert.throws(()=>estimateAnnualIncomeTax({income:100000,province:"QC",selfEmployed:true}),/not supported/);
 assert.throws(()=>estimateAnnualIncomeTax({income:100000,province:"QC",year:2027,selfEmployed:true}),/not supported/);
});
test("2027 Quebec employee published caps, worker deduction and bracket estimates",()=>{
 const c=annualCpp(120000,2027,"QC");
 near(c.cpp,4611.60);near(c.cpp2,428);near(c.base,3879.60);near(c.enhanced,1160);near(c.total,5039.60);
 const capped=estimateAnnualIncomeTax({income:120000,province:"QC",year:2027});
 near(capped.qpip,455.80);near(capped.ei,913.32);near(capped.workerDeduction,1495);
 near(estimateAnnualIncomeTax({income:106000,province:"QC",year:2027}).qpip,455.80);
 near(estimateAnnualIncomeTax({income:3000,province:"QC",year:2027}).workerDeduction,180);
 near(annualCpp(3500,2027,"QC").total,0);
 near(annualCpp(76700,2027,"QC").total,4611.60);
 near(annualCpp(87400,2027,"QC").total,5039.60);
 const r=estimateAnnualIncomeTax({income:100000,province:"QC",year:2027});
 near(r.taxableIncome,98840);near(r.provincialTaxableIncome,97345);
 const federal=(60044*.14+(98840-60044)*.205-(16879+3879.60+913.32+430+1540)*.14)*.835;
 const provincial=56055*.14+(97345-56055)*.19-19549*.14;
 near(r.federalTax,federal);near(r.provTax,provincial);
 near(r.takeHome,100000-federal-provincial-5039.60-913.32-430);
 assert.equal(r.pensionPlan,"QPP");
});
