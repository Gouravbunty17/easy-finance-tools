import {estimateRegisteredContribution} from './registeredContributionEstimate.mjs';
import {getIncomeTaxRules,nominalMarginalRate} from './annualIncomeTax.mjs';
const safe=n=>Number.isFinite(Number(n))?Math.max(0,Number(n)):0;
const integer=n=>Math.trunc(safe(n));
export function projectFhsa(inputs,limits){
 const {fhsaAnnualLimit:annual,fhsaLifetimeLimit:lifetime,fhsaMaxCarryforward:carryMax}=limits;
 const year=Number(inputs.taxYear??2026),province=inputs.province,income=safe(inputs.income);
 // Keep the FHSA preview restriction even when modeled participation horizon is zero.
 if(year===2027&&province==='QC') throw new Error('Unsupported province for selected tax year');
 const birth=integer(inputs.birthYear),opening=integer(inputs.openingYear??2023);
 const age=year-birth,closingYear=Math.min(opening+15,birth+71);
 const requestedYears=Math.min(15,Math.max(1,integer(inputs.yearsToPurchase)));
 const ageAtOpening=opening-birth;
 const likelyAgeEligible=birth>=1900&&ageAtOpening>=18&&ageAtOpening<=71&&age<=71;
 const validOpening=opening>=2023&&opening<=year;
 const horizon=likelyAgeEligible&&validOpening?Math.min(requestedYears,Math.max(0,closingYear-year+1)):0;
 const used=safe(inputs.contributedToDate);
 const remaining=Math.max(0,lifetime-used);
 const historicalRoom=Math.max(0,(year-opening+1)*annual-used);
 const yearOneRoom=horizon?Math.min(safe(inputs.availableRoomNow),opening===year?annual:annual+carryMax,remaining,historicalRoom):0;
 const target=Math.min(annual+carryMax,safe(inputs.annualContribution));
 const rate=Math.min(12,safe(inputs.expectedReturn))/1200;
 const starting=safe(inputs.currentBalance);
 const {federal,provincial}=getIncomeTaxRules(year,province);
 const marginalRate=nominalMarginalRate(income,federal.brackets)*(province==='QC'?.835:1)+nominalMarginalRate(income,provincial.brackets);
 let balance=starting,totalFutureContributions=0,totalTaxSavings=0,carryforward=0,lifetimeRemaining=remaining;
 const yearlyBreakdown=[];
 for(let i=0;i<horizon;i++){
  const roomThisYear=i===0?yearOneRoom:Math.min(annual+carryforward,lifetimeRemaining);
  const contributionUsed=Math.min(target,roomThisYear,lifetimeRemaining);
  const taxSaving=estimateRegisteredContribution({income,contribution:contributionUsed,availableRoom:roomThisYear,province,year}).taxSaving;
  for(let m=0;m<12;m++)balance=balance*(1+rate)+contributionUsed/12;
  totalFutureContributions+=contributionUsed;totalTaxSavings+=taxSaving;
  lifetimeRemaining=Math.max(0,lifetimeRemaining-contributionUsed);
  carryforward=Math.min(carryMax,Math.max(0,roomThisYear-contributionUsed));
  yearlyBreakdown.push({year:i+1,calendarYear:year+i,roomThisYear,contributionUsed,taxSaving,carryforwardNextYear:carryforward,balance,lifetimeRemaining});
 }
 const contributionUsedYearOne=yearlyBreakdown[0]?.contributionUsed??0;
 const yearOneTaxSavings=yearlyBreakdown[0]?.taxSaving??0;
 const interpretation=!horizon?'No eligible projection under the entered opening and birth years. Verify eligibility and closure with CRA.':horizon<requestedYears?'The projection stops at the last modeled participation year; do not assume the FHSA remains available until your requested purchase date.':yearOneRoom===0?'No current-year room under the entered assumptions. Verify your participation room with CRA.':'Compare this projected balance and estimated tax savings with your purchase timing and other accounts. Confirm qualifying withdrawal eligibility separately.';
 return {age,likelyAgeEligible,validOpening,closingYear,horizon,requestedYears,limitedHorizon:horizon<requestedYears,marginalRate,yearOneTaxSavings,contributionUsedYearOne,annualLimitUsage:contributionUsedYearOne/annual,roomUsage:yearOneRoom?contributionUsedYearOne/yearOneRoom:0,yearOneRoom,projectedBalance:Math.round(balance),projectedGrowth:Math.round(balance-starting-totalFutureContributions),totalFutureContributions:Math.round(totalFutureContributions),totalTaxSavings:Math.round(totalTaxSavings),effectiveContributionCost:Math.round(totalFutureContributions-totalTaxSavings),lifetimeRemainingAtStart:Math.round(remaining),lifetimeRemainingAtEnd:Math.round(lifetimeRemaining),monthlyEquivalent:Math.round(contributionUsedYearOne/12),interpretation,chartLabels:yearlyBreakdown.map(r=>String(r.calendarYear)),chartValues:yearlyBreakdown.map(r=>Math.round(r.balance)),yearlyBreakdown};
}
