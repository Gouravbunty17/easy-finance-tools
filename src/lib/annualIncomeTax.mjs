// Annual bracket-based planning estimates, not a full T4127 payroll implementation.
// CRA T4127 January 2027, 124th edition, revised 2026-11-30, tables 8.1/8.2:
// https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas/t4127-jan.html
// 2026 baseline provincial values retained except Manitoba's non-indexed thresholds.
// Quebec 2027 employee parameters: Revenu Québec, Principal Changes for 2027.
// https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/
import { getTaxYearReference, estimateEiPremium } from './taxYearReference.mjs';
const brackets = (tops, rates) => rates.map((rate,i)=>({min:i===0?0:tops[i-1],max:tops[i]??Infinity,rate}));
const fedRates=[.14,.205,.26,.29,.33];
const federal = {
  2026:{brackets:brackets([58523,117045,181440,258482],fedRates),maxBpa:16452,minBpa:14829,employmentAmount:1501},
  2027:{brackets:brackets([60044,120088,186157,265203],fedRates),maxBpa:16879,minBpa:15214,employmentAmount:1540},
};
const PROVINCIAL_2026 = {
  AB: { brackets: [{ min: 0, max: 61200, rate: 0.08 }, { min: 61200, max: 154259, rate: 0.1 }, { min: 154259, max: 185111, rate: 0.12 }, { min: 185111, max: 246813, rate: 0.13 }, { min: 246813, max: 370220, rate: 0.14 }, { min: 370220, max: Infinity, rate: 0.15 }], basicPersonal: 22769 },
  BC: { brackets: [{ min: 0, max: 50363, rate: 0.056 }, { min: 50363, max: 100728, rate: 0.077 }, { min: 100728, max: 115648, rate: 0.105 }, { min: 115648, max: 140430, rate: 0.1229 }, { min: 140430, max: 190405, rate: 0.147 }, { min: 190405, max: 265545, rate: 0.168 }, { min: 265545, max: Infinity, rate: 0.205 }], basicPersonal: 13216 },
  MB: { brackets: [{ min: 0, max: 47000, rate: 0.108 }, { min: 47000, max: 100000, rate: 0.1275 }, { min: 100000, max: Infinity, rate: 0.174 }], basicPersonal: 15780 },
  NB: { brackets: [{ min: 0, max: 52333, rate: 0.094 }, { min: 52333, max: 104666, rate: 0.14 }, { min: 104666, max: 193861, rate: 0.16 }, { min: 193861, max: Infinity, rate: 0.195 }], basicPersonal: 13664 },
  NL: { brackets: [{ min: 0, max: 44678, rate: 0.087 }, { min: 44678, max: 89354, rate: 0.145 }, { min: 89354, max: 159528, rate: 0.158 }, { min: 159528, max: 223340, rate: 0.178 }, { min: 223340, max: 285319, rate: 0.198 }, { min: 285319, max: 570638, rate: 0.208 }, { min: 570638, max: 1141275, rate: 0.213 }, { min: 1141275, max: Infinity, rate: 0.218 }], basicPersonal: 13094 },
  NS: { brackets: [{ min: 0, max: 30995, rate: 0.0879 }, { min: 30995, max: 61991, rate: 0.1495 }, { min: 61991, max: 97417, rate: 0.1667 }, { min: 97417, max: 157124, rate: 0.175 }, { min: 157124, max: Infinity, rate: 0.21 }], basicPersonal: 11932 },
  NT: { brackets: [{ min: 0, max: 53003, rate: 0.059 }, { min: 53003, max: 106009, rate: 0.086 }, { min: 106009, max: 172346, rate: 0.122 }, { min: 172346, max: Infinity, rate: 0.1405 }], basicPersonal: 18198 },
  NU: { brackets: [{ min: 0, max: 55801, rate: 0.04 }, { min: 55801, max: 111602, rate: 0.07 }, { min: 111602, max: 181439, rate: 0.09 }, { min: 181439, max: Infinity, rate: 0.115 }], basicPersonal: 19659 },
  ON: { brackets: [{ min: 0, max: 53891, rate: 0.0505 }, { min: 53891, max: 107785, rate: 0.0915 }, { min: 107785, max: 150000, rate: 0.1116 }, { min: 150000, max: 220000, rate: 0.1216 }, { min: 220000, max: Infinity, rate: 0.1316 }], basicPersonal: 12989 },
  PE: { brackets: [{ min: 0, max: 33928, rate: 0.095 }, { min: 33928, max: 65820, rate: 0.1347 }, { min: 65820, max: 106890, rate: 0.166 }, { min: 106890, max: 142520, rate: 0.1762 }, { min: 142520, max: 200000, rate: 0.19 }, { min: 200000, max: Infinity, rate: 0.2 }], basicPersonal: 15000 },
  QC: { brackets: [{ min: 0, max: 54345, rate: 0.14 }, { min: 54345, max: 108680, rate: 0.19 }, { min: 108680, max: 132245, rate: 0.24 }, { min: 132245, max: Infinity, rate: 0.2575 }], basicPersonal: 18952 },
  SK: { brackets: [{ min: 0, max: 54532, rate: 0.105 }, { min: 54532, max: 155805, rate: 0.125 }, { min: 155805, max: Infinity, rate: 0.145 }], basicPersonal: 20381 },
  YT: { brackets: [{ min: 0, max: 58523, rate: 0.064 }, { min: 58523, max: 117045, rate: 0.09 }, { min: 117045, max: 181440, rate: 0.109 }, { min: 181440, max: 500000, rate: 0.128 }, { min: 500000, max: Infinity, rate: 0.15 }], basicPersonal: 16452 },
};
const p=(tops,rates,basicPersonal)=>({brackets:brackets(tops,rates),basicPersonal});
const PROVINCIAL_2027={
 AB:p([62424,157344,188813,251750,377625],[.08,.1,.12,.13,.14,.15],23225),
 BC:PROVINCIAL_2026.BC,
 MB:PROVINCIAL_2026.MB,
 NB:p([53693,107388,198902],[.094,.14,.16,.195],14019),
 NL:p([46152,92303,164792,230710,294734,589469,1178938],[.087,.145,.158,.178,.198,.208,.213,.218],15495),
 NS:p([32080,64160,100827,162624],[.0879,.1495,.1667,.175,.21],12350),
 NT:p([54381,108765,176827],[.059,.086,.122,.1405],18672),
 NU:p([57252,114503,186156],[.04,.07,.09,.115],20170),
 ON:p([55023,110049,150000,220000],[.0505,.0915,.1116,.1216,.1316],13261),
 PE:PROVINCIAL_2026.PE,
 QC:p([56055,112105,136410],[.14,.19,.24,.2575],19549),
 SK:p([55950,159856],[.105,.125,.145],21411),
 YT:p([60044,120088,186157,500000],[.064,.09,.109,.128,.15],16879),
};
export function getIncomeTaxRules(year, province) {
  getTaxYearReference(year);
  const prov=(year===2027?PROVINCIAL_2027:PROVINCIAL_2026)[province];
  if(!prov) throw new Error('Unsupported province for selected tax year');
  return {federal:federal[year],provincial:prov};
}
export function federalBasicPersonalAmount(income, year) {
  const f=federal[year];
  if(!f) throw new Error('Unsupported tax year');
  const lo=f.brackets[3].min, hi=f.brackets[3].max;
  return f.maxBpa-(f.maxBpa-f.minBpa)*Math.min(1,Math.max(0,(income-lo)/(hi-lo)));
}
export function bracketTax(income, brackets, creditAmount=0) {
  const tax=brackets.reduce((sum,b)=>sum+Math.max(0,Math.min(income,b.max)-b.min)*b.rate,0);
  return Math.max(0,tax-creditAmount*brackets[0].rate);
}
export function nominalMarginalRate(income, brackets) {
  return brackets.find(b=>income<b.max)?.rate??brackets.at(-1).rate;
}
const round=n=>Math.round((n+Number.EPSILON)*100)/100;
export function annualCpp(earnings,year,province) {
  const qc=province==='QC';
  const r=getTaxYearReference(year);
  const pensionable=Math.max(0,Math.min(Math.max(0,earnings),r.ympe)-3500);
  const baseRate=qc?.053:year===2027?.0475:.0495;
  const base=round(pensionable*baseRate);
  const first=round(pensionable*.01);
  const cpp=round(pensionable*(qc?.063:year===2027?.0575:.0595));
  const cpp2=round(Math.max(0,Math.min(earnings,r.yampe)-r.ympe)*.04);
  return {cpp,cpp2,base,enhanced:round(first+cpp2),total:round(cpp+cpp2)};
}
// Ontario annual health premium, surtax, and basic (no dependants) tax reduction.
// CRA T4032ON 2026 and T4127 January 2027, step 5 and table 8.2.
export function ontarioHealthPremium(income) {
  const a=Math.max(0,income);
  if(a<=20000) return 0;
  if(a<=36000) return Math.min(300,.06*(a-20000));
  if(a<=48000) return Math.min(450,300+.06*(a-36000));
  if(a<=72000) return Math.min(600,450+.25*(a-48000));
  if(a<=200000) return Math.min(750,600+.25*(a-72000));
  return Math.min(900,750+.25*(a-200000));
}
export function ontarioAdjustments(basicTax,income,year,dividendCredit=0) {
  getTaxYearReference(year);
  const [first,second,reductionAmount]=year===2027?[5940,7603,306]:[5818,7446,300];
  const surtax=.2*Math.max(0,basicTax-first)+.36*Math.max(0,basicTax-second);
  // Ontario dividend credit is applied AFTER surtax and BEFORE the tax reduction.
  const before=Math.max(0,basicTax+surtax-Math.max(0,dividendCredit));
  const reduction=Math.max(0,Math.min(before,2*reductionAmount-before));
  const healthPremium=ontarioHealthPremium(income);
  return {surtax,reduction,healthPremium,tax:before-reduction+healthPremium};
}
// Full-year BC amount, not the prorated July-December 2026 withholding amount.
export function bcTaxReduction(basicTax,income) {
  return Math.max(0,Math.min(basicTax,690-.0356*Math.max(0,income-25570)));
}
// Employees outside Quebec: CPP base/EI credits, enhanced CPP deduction,
// federal employment amount, ON/BC basic adjustments and Yukon employment credit.
// Other provincial reductions, other credits and per-pay rounding are not included.
// Full-year single-source income, no age exemptions or interprovincial allocation.
// Quebec employees (2026 and 2027): QPP, QPIP and worker deduction. Quebec self-employment
// is not supported until QPIP and health services fund treatment is verified.
// CRA Schedule 8 lines 22200/31000 and Revenu Quebec 2026 payroll guidance.
export function estimateAnnualIncomeTax({income,rrsp=0,province,year=2026,selfEmployed=false}) {
  const gross=Math.max(0,Number(income)||0);
  const deduction=Math.max(0,Number(rrsp)||0);
  const {federal:f,provincial:p}=getIncomeTaxRules(year,province);
  const qc=province==='QC';
  if(qc&&selfEmployed) throw new Error('Quebec self-employment is not supported');
  const c=annualCpp(gross,year,province);
  const ei=selfEmployed?0:estimateEiPremium(gross,year,qc);
  const qpip=qc?round(Math.min(gross,year===2027?106000:103000)*.0043):0;
  const standardEmployee=!selfEmployed;
  // Self-employed: deduct employer-equivalent base plus BOTH enhanced portions;
  // employee-equivalent base is a non-refundable credit, not a second deduction.
  const pensionDeduction=selfEmployed?round(c.base+2*c.enhanced):c.enhanced;
  const taxableIncome=Math.max(0,gross-deduction-pensionDeduction);
  const workerDeduction=qc?Math.min(year===2027?1495:1450,gross*.06):0;
  const provincialTaxableIncome=Math.max(0,taxableIncome-workerDeduction);
  const baseCredits=c.base+ei;
  const federalTax=bracketTax(taxableIncome,f.brackets,federalBasicPersonalAmount(taxableIncome,year)+baseCredits+qpip+(standardEmployee?Math.min(gross,f.employmentAmount):0))*(qc?.835:1);
  let bpa=province==='YT'?federalBasicPersonalAmount(taxableIncome,year):p.basicPersonal;
  if(province==='MB') bpa*=Math.max(0,Math.min(1,(400000-taxableIncome)/200000));
  // Quebec's basic personal amount already accounts for base pension/EI/QPIP credits.
  const basicProvTax=bracketTax(provincialTaxableIncome,p.brackets,bpa+(qc?0:baseCredits)+(standardEmployee&&province==='YT'?Math.min(gross,f.employmentAmount):0));
  const ontario=province==='ON'?ontarioAdjustments(basicProvTax,taxableIncome,year):null;
  const bcReduction=province==='BC'?bcTaxReduction(basicProvTax,taxableIncome):0;
  const provTax=ontario?ontario.tax:basicProvTax-bcReduction;
  const cpp=selfEmployed?round(c.total*2):c.total;
  const totalDeductions=federalTax+provTax+cpp+ei+qpip;
  const marginalFederal=nominalMarginalRate(taxableIncome,f.brackets),marginalProv=nominalMarginalRate(provincialTaxableIncome,p.brackets);
  return {taxableIncome,provincialTaxableIncome,pensionDeduction,workerDeduction,pensionBaseCredit:c.base,qpip,pensionPlan:qc?'QPP':'CPP',federalTax,provTax,ontarioHealthPremium:ontario?.healthPremium??0,ontarioSurtax:ontario?.surtax??0,provincialTaxReduction:ontario?.reduction??bcReduction,cpp,cppBaseAndFirst:selfEmployed?round(c.cpp*2):c.cpp,cpp2:selfEmployed?round(c.cpp2*2):c.cpp2,ei,totalDeductions,takeHome:gross-totalDeductions,effectiveRate:gross>0?totalDeductions/gross:0,marginalFederal,marginalProv,marginalCombined:marginalFederal+marginalProv};
}
