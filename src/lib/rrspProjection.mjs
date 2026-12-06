// Illustrative recurring RRSP projection. Personal room is entered by the user.
// Holds selected-year tax rules and earned-income assumption constant in later years.
// Refund generated in one year is available for reinvestment next year only.
import {estimateRegisteredContribution} from './registeredContributionEstimate.mjs';
import {getRrspDollarLimit} from './taxYearReference.mjs';
const safe=n=>Number.isFinite(Number(n))?Math.max(0,Number(n)):0;
// CRA published 2028 dollar limit; hold it constant for later projection years.
const caps={2026:getRrspDollarLimit(2026),2027:getRrspDollarLimit(2027),2028:36390};
export function projectRrspContributions({year=2026,province,income,earnedIncome,pensionAdjustment=0,room,annualContribution,balance=0,annualReturn=0,years=1,reinvestRefund=false}){
 const taxable=safe(income),earned=safe(earnedIncome),adjustment=safe(pensionAdjustment);
 const target=safe(annualContribution),starting=safe(balance);
 const period=Math.min(40,Math.max(1,Math.trunc(safe(years))));
 const rate=Math.min(12,safe(annualReturn))/100/12;
 const ceiling=getRrspDollarLimit(year);
 const newRoom=y=>Math.max(0,Math.min(earned*.18,caps[y]??caps[2028])-adjustment);
 let current=starting,available=safe(room),pending=0,totalContributions=0,totalRefunds=0,totalReinvested=0;
 const rows=[];
 for(let i=0;i<period;i++){
  const roomForYear=available;
  const planned=Math.min(target,roomForYear);
  const reinvested=reinvestRefund?Math.min(pending,Math.max(0,roomForYear-planned)):0;
  const contribution=planned+reinvested;
  const saving=estimateRegisteredContribution({income:taxable,contribution,availableRoom:roomForYear,province,year}).taxSaving;
  for(let m=0;m<12;m++)current=current*(1+rate)+contribution/12;
  totalContributions+=planned;totalRefunds+=saving;totalReinvested+=reinvested;
  available=Math.max(0,roomForYear-contribution)+newRoom(year+i+1);
  rows.push({year:i+1,roomForYear,contributionUsed:contribution,plannedContribution:planned,reinvested,refund:saving,nextYearRoom:available,balance:current});
  pending=saving;
 }
 return {baseAnnualLimit:Math.min(earned*.18,ceiling),totalContributions,totalRefunds,totalReinvested,projectedBalance:current,projectedGrowth:current-starting-totalContributions-totalReinvested,rows};
}
