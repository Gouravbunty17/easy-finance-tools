// One contribution, matched net cash cost, not a recurring annual plan.
// The tax saving is assumed available immediately to gross up the RRSP deposit.
import {estimateBasicPersonalIncomeTax} from './progressiveCapitalGains.mjs';
const money=n=>Math.min(10000000,Math.max(0,Number.isFinite(Number(n))?Number(n):0));
const cents=n=>Math.round(n*100);
export function compareTfsaRrsp({budget,income,province,year=2026,tfsaRoom,rrspRoom,annualReturn=5,years=20,withdrawalTaxRate=30}){
 const taxable=money(income),requested=cents(money(budget));
 const tfsaCap=cents(money(tfsaRoom)),rrspCap=cents(Math.min(money(rrspRoom),taxable));
 const before=estimateBasicPersonalIncomeTax(taxable,province,year).total;
 const saving=gross=>Math.min(gross,Math.max(0,cents(before-estimateBasicPersonalIncomeTax(Math.max(0,taxable-gross/100),province,year).total)));
 const cost=gross=>gross-saving(gross);
 const common=Math.min(requested,tfsaCap,cost(rrspCap));
 let lo=0,hi=rrspCap;
 while(lo<hi){const mid=Math.floor((lo+hi+1)/2);if(cost(mid)<=common)lo=mid;else hi=mid-1;}
 const gross=lo,taxSaving=saving(gross),net=cost(gross);
 const r=Math.min(20,Math.max(-20,Number(annualReturn)||0))/100;
 const period=Math.min(50,Math.max(0,Math.trunc(Number(years)||0)));
 const withdrawalRate=Math.min(100,Math.max(0,Number(withdrawalTaxRate)||0))/100;
 const growth=(1+r)**period;
 const tfsaValue=net/100*growth,rrspValue=gross/100*growth,rrspAfterTax=rrspValue*(1-withdrawalRate);
 const breakEven=gross?taxSaving/gross:0;
 return {requested:requested/100,matchedBudget:net/100,unusedBudget:(requested-net)/100,tfsaContribution:net/100,rrspContribution:gross/100,taxSaving:taxSaving/100,tfsaValue,rrspValue,rrspAfterTax,difference:rrspAfterTax-tfsaValue,breakEven,withdrawalRate,period,roomLimited:net<requested};
}
