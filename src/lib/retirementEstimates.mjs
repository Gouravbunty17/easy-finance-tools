// Canada 2026 CPP and OAS rate card, Oct-Dec 2026:
// https://www.canada.ca/en/employment-social-development/programs/pensions/pension/statistics/2026-quarterly-october-december.html
// 2026 OAS recovery threshold: https://www.canada.ca/en/services/benefits/publicpensions/old-age-security/recovery-tax.html
export const MAX_CPP_65 = 1507.65;
export const YMPE_2026 = 74600;
export const YAMPE_2026 = 85000;
import { OAS_Q4_2026 } from './benefitReference.mjs';
export const OAS_MONTHLY_65 = OAS_Q4_2026.oas65;
export const OAS_CLAWBACK_MIN = 95323;
const round2 = n => Math.round(n * 100) / 100;
export function estimateCPP(yearsContributed, avgIncome, startAge) {
  // Rough proxy only; actual CPP depends on lifetime earnings and enhancement.
  // Official maximum already includes CPP enhancements; do not double-count CPP2.
  const yearsShare = Math.min(1, Math.max(0, yearsContributed) / 39);
  const incomeShare = Math.min(1, Math.max(0, avgIncome) / YMPE_2026);
  const totalAt65 = Math.round(MAX_CPP_65 * yearsShare * incomeShare);
  const months = (startAge - 65) * 12;
  const factor = months < 0 ? 1 + months * 0.006 : 1 + months * 0.007;
  return { baseCPP: totalAt65, cpp2: 0, totalAt65, adjusted: Math.max(0, Math.round(totalAt65 * factor)) };
}
export function estimateOAS(yearsInCanada, startAge) {
  // Assumes resident in Canada; eligibility rules differ if living abroad.
  const years = Math.max(0, yearsInCanada);
  const share = years < 10 ? 0 : Math.min(1, years / 40);
  const baseOAS = round2(OAS_MONTHLY_65 * share);
  const months = Math.max(0, Math.min(60, (startAge - 65) * 12));
  return { baseOAS, adjusted: round2(baseOAS * (1 + months * 0.006)) };
}
// Whole-year, pre-claim illustration; continuous Canadian residence assumed from now.
// OAS Act s.7.1(3): additional residence and voluntary deferral are alternatives,
// NOT cumulative. If first qualified after 65, deferral begins at that age.
export function projectRetirementHistory({currentAge,cppStartAge,oasStartAge,contributionYears,residenceYears,averageIncome}){
 const fields=[currentAge,cppStartAge,oasStartAge,contributionYears,residenceYears,averageIncome];
 if(fields.some(v=>v===''||v==null||!Number.isFinite(Number(v))))return {valid:false};
 const [age,cppAge,oasAge,contrib,residence,income]=fields.map(Number);
 if(![age,cppAge,oasAge,contrib,residence].every(Number.isInteger)||age<18||age>65||cppAge<Math.max(60,age)||cppAge>70||oasAge<Math.max(65,age)||oasAge>70||contrib<0||contrib>Math.min(39,age-18)||residence<0||residence>age-18||income<0)return {valid:false};
 const totalYears=Math.min(39,contrib+cppAge-age);
 const yearsAtStart=Math.min(40,residence+oasAge-age);
 const yearsAt65=Math.min(40,residence+65-age);
 const eligibilityAge=65+Math.max(0,10-yearsAt65);
 const yearsAtEligibility=Math.min(40,Math.max(10,yearsAt65));
 const base=yearsAtStart>=10?OAS_MONTHLY_65*yearsAtStart/40:0;
 const deferred=eligibilityAge<=oasAge?OAS_MONTHLY_65*yearsAtEligibility/40*(1+(oasAge-eligibilityAge)*12*.006):0;
 const adjusted=round2(Math.max(base,deferred));
 return {valid:true,totalYears,totalYearsCA:yearsAtStart,yearsAt65,eligibilityAge,cpp:estimateCPP(totalYears,income,cppAge),oas:{baseOAS:round2(base),adjusted,at75:round2(adjusted*1.1),residencyAmount:round2(base),deferralAmount:round2(deferred),eligible:yearsAtStart>=10}};
}
export function oasClawback(netWorldIncome, oasMonthly) {
  const annualOAS = Math.max(0, oasMonthly) * 12;
  const recovery = Math.min(annualOAS, Math.max(0, netWorldIncome - OAS_CLAWBACK_MIN) * 0.15);
  return { clawback: round2(recovery / 12), netOAS: round2((annualOAS - recovery) / 12) };
}
