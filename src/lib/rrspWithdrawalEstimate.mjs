// Ordinary taxable lump-sum RRSP withdrawal by a Canadian resident.
import {estimateBasicPersonalIncomeTax} from './progressiveCapitalGains.mjs';
import {getIncomeTaxRules,nominalMarginalRate} from './annualIncomeTax.mjs';
const safe=n=>Number.isFinite(Number(n))?Math.max(0,Number(n)):0;
const round=n=>Math.round((n+Number.EPSILON)*100)/100;
export function estimateRrspWithholding(withdrawal,province){
 const gross=safe(withdrawal);
 if(!gross)return {rate:0,amount:0,federalRate:0,provincialRate:0};
 const standard=gross<=5000?.1:gross<=15000?.2:.3;
 const federalRate=province==='QC'?standard/2:standard;
 // CRA: Quebec federal withholding 5/10/15%. Revenu Québec: 14% on single RRSP payments.
 const provincialRate=province==='QC'?.14:0;
 const rate=federalRate+provincialRate;
 return {rate,amount:round(gross*rate),federalRate,provincialRate};
}
export function estimateRrspWithdrawal({withdrawal,otherTaxableIncome,province,year=2026,withholdingOverride=null}){
 const gross=safe(withdrawal),incomeBefore=safe(otherTaxableIncome),incomeAfter=incomeBefore+gross;
 const before=estimateBasicPersonalIncomeTax(incomeBefore,province,year),after=estimateBasicPersonalIncomeTax(incomeAfter,province,year);
 const taxImpact=round(Math.max(0,after.total-before.total));
 const defaultWithholding=estimateRrspWithholding(gross,province);
 const withholdingUsed=withholdingOverride===null?defaultWithholding.amount:Math.min(gross,safe(withholdingOverride));
 const {federal,provincial}=getIncomeTaxRules(year,province);
 const nominal=income=>nominalMarginalRate(income,federal.brackets)*(province==='QC'?.835:1)+nominalMarginalRate(income,provincial.brackets);
 return {withdrawal:gross,incomeBefore,incomeAfter,taxImpact,keptAfterEstimatedTax:round(gross-taxImpact),effectiveTaxRate:gross?taxImpact/gross:0,marginalBefore:nominal(incomeBefore),marginalAfter:nominal(incomeAfter),defaultWithholding,withholdingUsed,cashAfterWithholding:round(gross-withholdingUsed),possibleBalanceDue:round(Math.max(0,taxImpact-withholdingUsed)),possibleOverwithheld:round(Math.max(0,withholdingUsed-taxImpact))};
}
