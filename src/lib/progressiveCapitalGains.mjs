// Personal capital-property scenario: no payroll premiums on gains.
// Sources: CRA T4037, CRA 2026 brackets, T4127 January 2027 and Revenu Québec 2026.
// Input is other taxable income AFTER deductions, assumed equal to net income
// for income-tested basic credits. Basic personal credits only; not a return.
import {getIncomeTaxRules, bracketTax, federalBasicPersonalAmount, ontarioAdjustments, bcTaxReduction} from './annualIncomeTax.mjs';
const nonnegative = n => Math.max(0,Number(n)||0);
const cents = n => Math.round((n+Number.EPSILON)*100)/100;
// Optional calculated non-refundable dividend credits use the same personal-tax baseline.
export function estimateBasicPersonalIncomeTax(income,province,year=2026,{federalCredit=0,provincialCredit=0}={}){
  // Quebec 2027 is verified for employee annual payroll only, not these personal-tax scenarios.
  if(year===2027&&province==='QC') throw new Error('Unsupported province for selected tax year');
  const a=nonnegative(income);
  const {federal:f,provincial:p}=getIncomeTaxRules(year,province);
  const federalTax=Math.max(0,bracketTax(a,f.brackets,federalBasicPersonalAmount(a,year))-nonnegative(federalCredit))*(province==='QC'?.835:1);
  let bpa=province==='YT'?federalBasicPersonalAmount(a,year):p.basicPersonal;
  if(province==='MB')bpa*=Math.max(0,Math.min(1,(400000-a)/200000));
  const base=bracketTax(a,p.brackets,bpa);
  const afterCredit=Math.max(0,base-nonnegative(provincialCredit));
  const provincialTax=province==='ON'?ontarioAdjustments(base,a,year,nonnegative(provincialCredit)).tax:province==='BC'?afterCredit-bcTaxReduction(afterCredit,a):afterCredit;
  return {federalTax,provincialTax,total:federalTax+provincialTax};
}
export function estimateProgressiveCapitalGains({gain,otherTaxableIncome,province,year=2026}){
  const inclusionRate=.5;
  const taxableGain=cents(nonnegative(gain)*inclusionRate);
  const beforeIncome=nonnegative(otherTaxableIncome);
  const before=estimateBasicPersonalIncomeTax(beforeIncome,province,year);
  const after=estimateBasicPersonalIncomeTax(beforeIncome+taxableGain,province,year);
  const federalTax=cents(Math.max(0,after.federalTax-before.federalTax));
  const provincialTax=cents(Math.max(0,after.provincialTax-before.provincialTax));
  const taxOwed=cents(federalTax+provincialTax);
  return {taxableGain,inclusionRate,taxOwed,federalTax,provincialTax,beforeTax:cents(before.total),afterTax:cents(after.total),averageTaxableGainRate:taxableGain?taxOwed/taxableGain:0};
}
export function netSaleProceeds(salePrice,sellingExpenses,taxOwed){
  return cents(nonnegative(salePrice)-nonnegative(sellingExpenses)-nonnegative(taxOwed));
}
