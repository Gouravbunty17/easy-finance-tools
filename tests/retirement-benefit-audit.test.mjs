import test from 'node:test';
import assert from 'node:assert/strict';
import {projectRetirementHistory,oasClawback} from '../src/lib/retirementEstimates.mjs';
import {CCB_2026_27,estimateStableCcb,OAS_Q4_2026,PENSION_PAYMENT_DAYS,PENSION_INDEXATION_2027} from '../src/lib/benefitReference.mjs';

const scenario={currentAge:60,cppStartAge:60,oasStartAge:70,contributionYears:30,residenceYears:20,averageIncome:74600};
const near=(actual,expected,tolerance=.02)=>assert.ok(Math.abs(actual-expected)<=tolerance,`${actual} vs ${expected}`);
// OAS Act s.7.1(3), OSFI 19th actuarial report: greater of two alternatives.
test('OAS projects residency to its own start age, never stacks residency and deferral',()=>{
 const r=projectRetirementHistory(scenario);
 assert.equal(r.valid,true);assert.equal(r.totalYears,30);assert.equal(r.totalYearsCA,30);
 assert.equal(r.yearsAt65,25);
 near(r.oas.residencyAmount,571.88);near(r.oas.deferralAmount,648.13);
 near(r.oas.adjusted,648.13);near(r.oas.at75,712.94);
 const r2=projectRetirementHistory({...scenario,residenceYears:5});
 near(r2.oas.residencyAmount,285.94);near(r2.oas.deferralAmount,259.25);near(r2.oas.adjusted,285.94);
});
test('OAS deferral starts at first qualifying age, not automatically 65',()=>{
 const r=projectRetirementHistory({...scenario,currentAge:65,cppStartAge:65,residenceYears:7});
 assert.equal(r.eligibilityAge,68);near(r.oas.deferralAmount,218.08);near(r.oas.adjusted,228.75);
 const absent=projectRetirementHistory({...scenario,currentAge:65,cppStartAge:65,residenceYears:4});
 assert.equal(absent.oas.eligible,false);assert.equal(absent.oas.adjusted,0);
});
test('pre-claim history rejects impossible ages and years',()=>{
 for(const patch of [{currentAge:40,residenceYears:35},{currentAge:65,cppStartAge:60},{contributionYears:43},{residenceYears:-1},{currentAge:''},{oasStartAge:71}])
  assert.equal(projectRetirementHistory({...scenario,...patch}).valid,false);
});
test('full OAS 65 and deferred 70, 75+ and recovery cap',()=>{
 const r=projectRetirementHistory({...scenario,currentAge:65,cppStartAge:65,residenceYears:40});
 near(r.oas.adjusted,1037);near(r.oas.at75,1140.70);
 const full=projectRetirementHistory({...scenario,currentAge:65,cppStartAge:65,oasStartAge:65,residenceYears:40});
 near(full.oas.adjusted,762.50);near(full.oas.at75,838.75);
 assert.deepEqual(oasClawback(95323,762.5),{clawback:0,netOAS:762.5});
 assert.deepEqual(oasClawback(105323,762.5),{clawback:125,netOAS:637.5});
 assert.deepEqual(oasClawback(200000,762.5),{clawback:762.5,netOAS:0});
});
// CRA published examples; amounts may differ a cent due to intermediate rounding.
test('CCB 2026–27 all four published upper income reduction cases',()=>{
 for(const [under6,age6to17,afni,annual] of [[1,0,100000,4485.11],[2,0,125000,7889.28],[0,3,150000,6800.76],[0,4,200000,6142.47]])
  near(estimateStableCcb({under6,age6to17,afni}).annual,annual);
 near(estimateStableCcb({under6:1,age6to17:0,afni:45000}).annual,7683.59);
 near(estimateStableCcb({under6:2,age6to17:0,afni:60000}).annual,13376);
});
test('CCB maximum, zero, deduction sensitivity and separate CDB reduction',()=>{
 const base={under6:1,age6to17:1,afni:38237};
 assert.equal(estimateStableCcb(base).annual,15040);
 assert.equal(estimateStableCcb({...base,afni:1e6}).annual,0);
 assert.equal(estimateStableCcb({under6:0,age6to17:0,afni:0}).annual,0);
 near(estimateStableCcb({...base,afni:70000}).annual-estimateStableCcb({...base,afni:80000}).annual,1350);
 near(estimateStableCcb({...base,afni:92847,dtcChildren:1}).cdbAnnual,3160);
 near(estimateStableCcb({...base,afni:92847,dtcChildren:2}).cdbAnnual,6390);
 assert.throws(()=>estimateStableCcb({...base,dtcChildren:3}),/Invalid/);
});
test('published benefit rate card and Service Canada payment dates',()=>{
 assert.deepEqual(CCB_2026_27.reductions,[[.07,3123,.032],[.135,6022,.057],[.19,8476,.08],[.23,10260,.095]]);
 assert.deepEqual([OAS_Q4_2026.oas65,OAS_Q4_2026.oas75,OAS_Q4_2026.gisSingle,OAS_Q4_2026.gisBothOas],[762.5,838.75,1138.9,685.56]);
 assert.deepEqual([OAS_Q4_2026.gisSingleIncome,OAS_Q4_2026.gisBothOasIncome,OAS_Q4_2026.gisPartnerAllowanceIncome,OAS_Q4_2026.gisPartnerNeitherIncome],[23112,30528,42768,55392]);
 assert.deepEqual(PENSION_PAYMENT_DAYS[2026],[28,25,27,28,27,26,29,27,25,28,26,22]);
 assert.deepEqual(PENSION_PAYMENT_DAYS[2027],[27,24,25,28,27,28,28,27,27,27,26,22]);
 assert.deepEqual(PENSION_INDEXATION_2027,{existingCpp:.027,oasJanMar:.004});
});