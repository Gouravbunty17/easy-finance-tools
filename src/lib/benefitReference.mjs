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
