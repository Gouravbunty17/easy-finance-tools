import {estimateAnnualIncomeTax} from "./annualIncomeTax.mjs";
export const COMPARISON_YEAR=2026;
export const COMPARISON_INCOME=80000;
export const JURISDICTIONS=Object.freeze([
 ["AB","Alberta","Alberta"],["BC","British Columbia","Colombie-Britannique"],["MB","Manitoba","Manitoba"],["NB","New Brunswick","Nouveau-Brunswick"],["NL","Newfoundland and Labrador","Terre-Neuve-et-Labrador"],["NS","Nova Scotia","Nouvelle-Écosse"],["NT","Northwest Territories","Territoires du Nord-Ouest"],["NU","Nunavut","Nunavut"],["ON","Ontario","Ontario"],["PE","Prince Edward Island","Île-du-Prince-Édouard"],["QC","Quebec","Québec"],["SK","Saskatchewan","Saskatchewan"],["YT","Yukon","Yukon"]
].map(Object.freeze));
export function buildEmployeeTaxScenario(province,income,rrsp=0){
 const result=estimateAnnualIncomeTax({province,income,year:COMPARISON_YEAR,rrsp,selfEmployed:false});
 return Object.freeze({province,income,rrsp,year:COMPARISON_YEAR,...result,incomeTaxRate:income>0?(result.federalTax+result.provTax)/income:0});
}
export const PROVINCE_COMPARISON=Object.freeze(JURISDICTIONS.map(([province])=>buildEmployeeTaxScenario(province,COMPARISON_INCOME)));
export const WORKED_EXAMPLES=Object.freeze([buildEmployeeTaxScenario("AB",50000),buildEmployeeTaxScenario("BC",120000),buildEmployeeTaxScenario("QC",80000)]);
export const ONTARIO_WITH_RRSP=buildEmployeeTaxScenario("ON",80000,5000);
