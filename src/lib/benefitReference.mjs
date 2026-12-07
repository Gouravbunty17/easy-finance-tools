// Service Canada benefit calendar, published Dec 2026. Reviewed 2026-12-06.
// https://www.canada.ca/en/services/benefits/calendar.html
export const PENSION_PAYMENT_DAYS = Object.freeze({
  2026: Object.freeze([28,25,27,28,27,26,29,27,25,28,26,22]),
  2027: Object.freeze([27,24,25,28,27,28,28,27,27,27,26,22]),
});
export const PENSION_MONTHS = Object.freeze(['January','February','March','April','May','June','July','August','September','October','November','December']);
// Only confirmed quarterly maxima; do not infer new amounts from rounded indexation.
// https://www.canada.ca/en/services/benefits/publicpensions/old-age-security/payments.html
export const OAS_Q4_2026 = Object.freeze({oas65:762.50,oas75:838.75,gisSingle:1138.90,gisBothOas:685.56,gisSingleIncome:23112,gisBothOasIncome:30528,gisPartnerAllowanceIncome:42768,gisPartnerNeitherIncome:55392,allowance:1448.06,survivorAllowance:1726.18,survivorIncome:31152});
export const PENSION_INDEXATION_2027 = Object.freeze({existingCpp:0.027,oasJanMar:0.004});
// https://www.canada.ca/en/employment-social-development/programs/ei/ei-list/ei-employers/premium-reduction-program/2027-maximum-insurable-earnings.html
export const EI_WEEKLY_MAX = Object.freeze({2026:Object.freeze({regular:729,extendedParental:437}),2027:Object.freeze({regular:749,extendedParental:449})});

// CRA T4114, July 2026–June 2027, 2025 base year. Stable full-year family
// illustration only; no custody, eligibility or month-by-month changes modeled.
export const CCB_2026_27=Object.freeze({under6:8157,age6to17:6883,firstThreshold:38237,secondThreshold:82847,cdb:3480,
 reductions:Object.freeze([[.07,3123,.032],[.135,6022,.057],[.19,8476,.08],[.23,10260,.095]].map(Object.freeze))});
export function estimateStableCcb({under6,age6to17,afni,dtcChildren=0}){
 const vals=[under6,age6to17,afni,dtcChildren];
 if(vals.some(v=>typeof v!=='number'||!Number.isFinite(v)||v<0)||![under6,age6to17,dtcChildren].every(Number.isInteger)||dtcChildren>under6+age6to17)throw Error('Invalid CCB inputs');
 const r=CCB_2026_27,n=under6+age6to17;
 if(!n)return {annual:0,monthlyEquivalent:0,cdbAnnual:0};
 const [rate,fixed,upper]=r.reductions[Math.min(4,n)-1];
 const reduction=afni>r.secondThreshold?fixed+(afni-r.secondThreshold)*upper:Math.max(0,afni-r.firstThreshold)*rate;
 const ccb=Math.max(0,under6*r.under6+age6to17*r.age6to17-reduction);
 const cdbAnnual=Math.max(0,dtcChildren*r.cdb-Math.max(0,afni-r.secondThreshold)*(dtcChildren>1?.057:.032));
 const round=x=>Math.round((x+Number.EPSILON)*100)/100;
 return {annual:round(ccb+cdbAnnual),monthlyEquivalent:round((ccb+cdbAnnual)/12),cdbAnnual:round(cdbAnnual)};
}
