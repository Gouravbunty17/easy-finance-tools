import {
  DEFAULT_ASSUMPTIONS,
  REGISTERED_ACCOUNT_LIMITS,
} from '../config/financial';
import {projectFhsa} from './fhsaProjection.mjs';
import {estimateRegisteredContribution} from './registeredContributionEstimate.mjs';
import {getIncomeTaxRules,nominalMarginalRate} from './annualIncomeTax.mjs';

export function formatFhsaCurrency(value, digits = 0) {
  return Number(value || 0).toLocaleString('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  });
}

export function buildFhsaInitialState(initialValues = {}) {
  return {
    taxYear: initialValues.taxYear ?? 2026,
    openingYear: initialValues.openingYear ?? 2023,
    birthYear: initialValues.birthYear ?? DEFAULT_ASSUMPTIONS.fhsa.birthYear,
    province: initialValues.province ?? DEFAULT_ASSUMPTIONS.fhsa.province,
    income: initialValues.income ?? DEFAULT_ASSUMPTIONS.fhsa.income,
    availableRoomNow: initialValues.availableRoomNow ?? DEFAULT_ASSUMPTIONS.fhsa.availableRoomNow,
    contributedToDate: initialValues.contributedToDate ?? DEFAULT_ASSUMPTIONS.fhsa.contributedToDate,
    currentBalance: initialValues.currentBalance ?? DEFAULT_ASSUMPTIONS.fhsa.currentBalance,
    annualContribution: initialValues.annualContribution ?? DEFAULT_ASSUMPTIONS.fhsa.annualContribution,
    expectedReturn: initialValues.expectedReturn ?? DEFAULT_ASSUMPTIONS.fhsa.expectedReturn,
    yearsToPurchase: initialValues.yearsToPurchase ?? DEFAULT_ASSUMPTIONS.fhsa.yearsToPurchase,
  };
}

export function calculateFhsaScenario(inputs) {
  return projectFhsa(inputs,REGISTERED_ACCOUNT_LIMITS);
}

export function getFhsaIncomeExample(province, income, contribution = REGISTERED_ACCOUNT_LIMITS.fhsaAnnualLimit,year=2026) {
  const {federal,provincial}=getIncomeTaxRules(year,province);
  const taxable=Math.max(0,Number(income)||0);
  const marginalRate=nominalMarginalRate(taxable,federal.brackets)*(province==='QC'?.835:1)+nominalMarginalRate(taxable,provincial.brackets);
  const result=estimateRegisteredContribution({income:taxable,contribution,availableRoom:contribution,province,year});
  return {income,marginalRate,contribution,estimatedTaxSavings:Math.round(result.taxSaving)};
}
