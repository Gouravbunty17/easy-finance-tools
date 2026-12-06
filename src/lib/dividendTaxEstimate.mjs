// CRA T5/T3 reporting factors; rates apply to taxable (grossed-up) dividends.
// https://www.canada.ca/en/revenue-agency/services/forms-publications/publications/t4015/t5-guide-return-investment-income.html
export const DIVIDEND_RULES = Object.freeze({
  eligible:Object.freeze({grossUp:1.38,federalCredit:.150198}),
  noneligible:Object.freeze({grossUp:1.15,federalCredit:.090301}),
});
const clampRate = value => Math.min(1,Math.max(0,(Number(value)||0)/100));
export function distributionTaxAssumption({accountType='tfsa',distributionType='mixed',ordinaryRate=30,provincialCredit=0,unrecoveredWithholding=0}={}) {
  const rate=clampRate(ordinaryRate);
  const withholding=clampRate(unrecoveredWithholding);
  let domesticRate=0;
  if(accountType==='taxable') {
    const dividend=DIVIDEND_RULES[distributionType];
    if(dividend) {
      // Fixed-rate approximation: assumes full usable DTC, no bracket crossing,
      // no surtax/abatement interaction. User supplies province-specific credit.
      domesticRate=dividend.grossUp*(rate-dividend.federalCredit-clampRate(provincialCredit));
    } else if(distributionType==='capitalGain') domesticRate=rate*.5;
    else if(distributionType==='roc') domesticRate=0;
    else domesticRate=rate; // ordinary income or user-supplied effective mixed rate
  }
  domesticRate=Math.min(1,Math.max(0,domesticRate));
  const totalRate=Math.min(1,domesticRate+withholding);
  return {domesticRate,withholding,totalRate,retainedFraction:1-totalRate};
}
export function distributionReporting(cash,distributionType) {
  const amount=Math.max(0,Number(cash)||0);
  const rule=DIVIDEND_RULES[distributionType];
  const taxableAmount=amount*(rule?.grossUp??(distributionType==='capitalGain'?.5:distributionType==='roc'?0:1));
  return {taxableAmount,federalCredit:rule?taxableAmount*rule.federalCredit:0};
}
