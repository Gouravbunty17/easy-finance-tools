// Canadian resident, ordinary personal investment distributions, 2026 only.
// Provincial DTC rates (on grossed-up taxable dividend): TaxTips.ca 2026 eligible/noneligible tables.
// https://www.taxtips.ca/dtc/eligible-dividends/eligible-dividend-tax-credit-rates.htm
// https://www.taxtips.ca/dtc/non-eligible-dividend-tax-credit.htm
import {DIVIDEND_RULES} from './dividendTaxEstimate.mjs';
import {estimateBasicPersonalIncomeTax} from './progressiveCapitalGains.mjs';
export const PROVINCIAL_DIVIDEND_CREDITS_2026=Object.freeze({
 AB:[.0812,.0218],BC:[.12,.0196],MB:[.08,.007835],NB:[.14,.0275],NL:[.063,.032],NS:[.0885,.015],NT:[.115,.06],NU:[.0551,.0261],ON:[.10,.029863],PE:[.105,.013],QC:[.117,.0342],SK:[.11,.02519],YT:[.1202,.0067]
});
const safe=n=>Number.isFinite(Number(n))?Math.min(10000000,Math.max(0,Number(n))):0;
const round=n=>Math.round((n+Number.EPSILON)*100)/100;
function personalTax(income,province,federalCredit=0,provincialCredit=0){
 return estimateBasicPersonalIncomeTax(income,province,2026,{federalCredit,provincialCredit});
}
export function estimateDividendTax({province='ON',otherTaxableIncome=0,eligible=0,noneligible=0,foreign=0,capitalGains=0,returnOfCapital=0,adjustedCostBase=0,taxableForeignWithholding=0,tfsaForeignWithholding=0,rrspForeignWithholding=0}={}){
 const rates=PROVINCIAL_DIVIDEND_CREDITS_2026[province];
 if(!rates)throw Error('Unsupported province');
 const income=safe(otherTaxableIncome),e=safe(eligible),n=safe(noneligible),f=safe(foreign),g=safe(capitalGains),roc=safe(returnOfCapital),acb=safe(adjustedCostBase);
 const grossCash=round(e+n+f+g+roc);
 const excessRoc=Math.max(0,roc-acb);
 const taxableEligible=e*DIVIDEND_RULES.eligible.grossUp,taxableNoneligible=n*DIVIDEND_RULES.noneligible.grossUp;
 const taxableAddition=taxableEligible+taxableNoneligible+f+(g+excessRoc)*.5;
 const federalCredit=taxableEligible*DIVIDEND_RULES.eligible.federalCredit+taxableNoneligible*DIVIDEND_RULES.noneligible.federalCredit;
 const provincialCredit=taxableEligible*rates[0]+taxableNoneligible*rates[1];
 const before=personalTax(income,province),after=personalTax(income+taxableAddition,province,federalCredit,provincialCredit);
 const federalTaxChange=round(after.federalTax-before.federalTax),provincialTaxChange=round(after.provincialTax-before.provincialTax);
 const domesticTaxChange=round(federalTaxChange+provincialTaxChange);
 // Inputs are unrecovered foreign tax, not gross withholding plus a second deduction.
 const taxableWithholding=Math.min(f,safe(taxableForeignWithholding)),tfsaWithholding=Math.min(f,safe(tfsaForeignWithholding)),rrspWithholding=Math.min(f,safe(rrspForeignWithholding));
 const totalTaxChange=round(domesticTaxChange+taxableWithholding);
 return {grossCash,taxableAddition:round(taxableAddition),taxableEligible:round(taxableEligible),taxableNoneligible:round(taxableNoneligible),federalCredit:round(federalCredit),provincialCredit:round(provincialCredit),federalTaxChange,provincialTaxChange,domesticTaxChange,totalTaxChange,taxableWithholding,tfsaWithholding,rrspWithholding,taxableNet:round(grossCash-totalTaxChange),tfsaNet:round(grossCash-tfsaWithholding),rrspNet:round(grossCash-rrspWithholding),effectiveRate:grossCash?totalTaxChange/grossCash:0,excessRoc:round(excessRoc),remainingAcb:round(Math.max(0,acb-roc))};
}
