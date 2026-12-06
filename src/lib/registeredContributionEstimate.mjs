// Simplified registered-account deduction estimate. Personal available room must be supplied.
// Taxable income before the proposed deduction is assumed equal to net income.
// Do not treat a tax reduction as a guaranteed refund. No payroll, benefit, or AMT modeling.
import {estimateBasicPersonalIncomeTax} from './progressiveCapitalGains.mjs';
const amount=n=>Number.isFinite(Number(n))?Math.max(0,Number(n)):0;
const round=n=>Math.round(n*100)/100;
export function estimateRegisteredContribution({income,contribution,availableRoom,lifetimeRemaining=Infinity,province,year=2026,balance=0,annualReturn=0,years=1}){
 const planned=amount(contribution),room=Math.min(amount(availableRoom),lifetimeRemaining===Infinity?Infinity:amount(lifetimeRemaining));
 const eligible=Math.min(planned,room),deduction=Math.min(eligible,amount(income));
 const before=estimateBasicPersonalIncomeTax(amount(income),province,year);
 const after=estimateBasicPersonalIncomeTax(amount(income)-deduction,province,year);
 const saving=round(Math.max(0,before.total-after.total));
 const rate=Math.min(1,Math.max(-1,Number(annualReturn)/100||0));
 const period=Math.min(50,Math.max(0,Math.trunc(Number(years)||0)));
 return {room,eligible,deduction,excessPlanned:planned-eligible,remainingRoom:room-eligible,taxSaving:saving,netContributionCost:round(eligible-saving),projectedBalance:round((amount(balance)+eligible)*Math.pow(1+rate,period))};
}
