import React, { useMemo, useState } from 'react';
import TrackedLink from '../../components/TrackedLink';
import useCalculatorEngagement from '../../hooks/useCalculatorEngagement';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import SEO from '../../components/SEO';
import FAQ from '../../components/FAQ';
import MethodologyPanel from '../../components/MethodologyPanel';
import OfficialSourceNote from '../../components/OfficialSourceNote';
import CalculatorCaseStudy from '../../components/CalculatorCaseStudy';
import ToolPageSchema from '../../components/ToolPageSchema';
import ToolByline from '../../components/ToolByline';
import ActionableNextSteps from '../../components/ActionableNextSteps';
import EducationalDisclaimer from '../../components/EducationalDisclaimer';
import ReferenceSection from '../../components/ReferenceSection';
import SourceList from '../../components/SourceList';
import ResultInsightCard from '../../components/ResultInsightCard';
import OptimizationTips from '../../components/OptimizationTips';
import ScenarioBreakdown from '../../components/ScenarioBreakdown';
import InlineSourceTrust from '../../components/InlineSourceTrust';
import CalculatorResultGuidance from '../../components/CalculatorResultGuidance';
import RelatedContent from '../../components/RelatedContent';
import ContributorReviewBox from '../../components/ContributorReviewBox';
import SourceVerificationBlock from '../../components/SourceVerificationBlock';
import CalculatorDecisionCheck from '../../components/CalculatorDecisionCheck';
import { StressTestYourInputs, WhatCanBreakThisEstimate, WhyThisToolExists } from '../../components/ToolTrustBlocks';
import {
  CONTENT_LAST_REVIEWED,
  DEFAULT_ASSUMPTIONS,
  HOUSING_PROVINCE_DETAILS,
  MORTGAGE_RULES,
  getCanadianMonthlyRate,
  getCmhcPremium,
  getLandTransferTax,
  getMortgageMinimumDownPayment,
  getMortgagePayment,
  getMortgageStressTestRate,
  getPaymentFrequencyDetails,
} from '../../config/financial';
import { mortgageOfficialSources } from '../../config/officialSources';
import { frenchMortgageInsurance as purchaseInsurance } from '../../lib/frenchCalculatorChecks.mjs';
import { asNumber, parseNumericInput } from '../../lib/numericInputs';

ChartJS.register(CategoryScale, Filler, Legend, LineElement, LinearScale, PointElement, Tooltip);

const MORTGAGE_FAQS = [
  {
    q: 'What is the minimum down payment for a home in Canada?',
    a: 'The usual rule is 5% on the first $500,000, 10% on the portion between $500,000 and $1,499,999, and 20% once the purchase price reaches $1.5 million or more. Lender policy and product type can still change what is actually available to you.',
  },
  {
    q: 'When does CMHC mortgage insurance apply?',
    a: 'If the down payment is below 20% and the purchase is within insurable limits, default insurance usually applies. The premium is normally added to the mortgage balance rather than paid in cash at closing.',
  },
  {
    q: 'Why does a Canadian mortgage calculator use semi-annual compounding?',
    a: 'Canadian fixed-rate mortgage math is commonly quoted on a semi-annual compounding basis, which creates a slightly different effective monthly rate than a simple annual-rate-divided-by-12 approach.',
  },
  {
    q: 'Does accelerated bi-weekly really help?',
    a: 'Usually yes. Accelerated bi-weekly makes the annual payment total closer to 13 monthly payments instead of 12, which can shorten amortization and reduce total interest if you keep the payment up consistently.',
  },
  {
    q: 'What does the mortgage stress test do?',
    a: 'Federally regulated lenders generally qualify borrowers at the greater of the contract rate plus 2% or the minimum qualifying rate. That means your payment capacity is tested against a rate that is higher than the rate you may actually sign for.',
  },
];

function formatCurrency(value, digits = 0) {
  return Number(value || 0).toLocaleString('en-CA', {
    style: 'currency',
    currency: 'CAD',
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  });
}

function formatPercent(value, digits = 1) {
  return `${Number(value || 0).toFixed(digits)}%`;
}

function MetricCard({ label, value, hint, tone = 'default' }) {
  const tones = {
    default: 'bg-white text-primary dark:bg-gray-800 dark:text-accent',
    success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
    primary: 'bg-gradient-to-br from-primary to-secondary text-white',
  };

  return (
    <div className={`rounded-2xl border border-slate-200 p-5 dark:border-slate-700 ${tones[tone] || tones.default}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] opacity-80">{label}</p>
      <p className="mt-3 text-3xl font-bold">{value}</p>
      {hint ? <p className="mt-2 text-sm opacity-80">{hint}</p> : null}
    </div>
  );
}

function InputField({ label, value, onChange, step, min, max, suffix, helpText }) {
  const inputId = `mortgage-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const helpId = helpText ? `${inputId}-help` : undefined;

  return (
    <div>
      <label htmlFor={inputId} className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</label>
      <div className="relative">
        <input
          id={inputId}
          type="number"
          value={value}
          onChange={onChange}
          step={step}
          min={min}
          max={max}
          aria-describedby={helpId}
          className="focus-ring w-full rounded-xl border-2 border-slate-200 px-4 py-3 pr-14 text-base font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        />
        {suffix ? (
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500 dark:text-slate-400">
            {suffix}
          </span>
        ) : null}
      </div>
      {helpText ? <p id={helpId} className="mt-1 text-xs text-slate-500 dark:text-slate-400">{helpText}</p> : null}
    </div>
  );
}

function SelectField({ label, value, onChange, options, helpText }) {
  const selectId = `mortgage-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const helpId = helpText ? `${selectId}-help` : undefined;

  return (
    <div>
      <label htmlFor={selectId} className="mb-1 block text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</label>
      <select
        id={selectId}
        value={value}
        onChange={onChange}
        aria-describedby={helpId}
        className="focus-ring w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-base font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      {helpText ? <p id={helpId} className="mt-1 text-xs text-slate-500 dark:text-slate-400">{helpText}</p> : null}
    </div>
  );
}

function simulateMortgage(balanceStart, annualRate, monthlyPayment, scheduledMonths) {
  const monthlyRate = getCanadianMonthlyRate(annualRate);
  const months = Math.max(1, Number(scheduledMonths || 1));
  let balance = Math.max(0, Number(balanceStart || 0));
  let totalInterest = 0;
  let payoffMonth = months;
  const yearlyBreakdown = [];
  const labels = [];
  const values = [];

  for (let month = 1; month <= months; month += 1) {
    if (balance <= 0) {
      payoffMonth = month - 1;
      break;
    }

    const interest = balance * monthlyRate;
    const payment = Math.min(balance + interest, monthlyPayment);
    const principalPaid = payment - interest;
    totalInterest += interest;
    balance = Math.max(0, balance - principalPaid);

    if (month % 12 === 0 || month === months || balance <= 0) {
      yearlyBreakdown.push({
        year: Math.ceil(month / 12),
        balance,
        totalInterest,
      });
      labels.push(`Year ${Math.ceil(month / 12)}`);
      values.push(Math.round(balance));
    }

    if (balance <= 0) {
      payoffMonth = month;
      break;
    }
  }

  if (balance > 0) {
    payoffMonth = months;
  }

  return {
    totalInterest,
    payoffMonth,
    yearlyBreakdown,
    labels,
    values,
  };
}

export default function MortgageCalculator() {
  const [homePrice, setHomePrice] = useState(String(DEFAULT_ASSUMPTIONS.mortgage.homePrice));
  const [downPayment, setDownPayment] = useState(String(DEFAULT_ASSUMPTIONS.mortgage.downPayment));
  const [rate, setRate] = useState(String(DEFAULT_ASSUMPTIONS.mortgage.rate));
  const [alternativeRate, setAlternativeRate] = useState("6.1");
  const [amortization, setAmortization] = useState(DEFAULT_ASSUMPTIONS.mortgage.amortization);
  const [qualifiesFor30Years, setQualifiesFor30Years] = useState(false);
  const [frequency, setFrequency] = useState(DEFAULT_ASSUMPTIONS.mortgage.frequency);
  const [province, setProvince] = useState(DEFAULT_ASSUMPTIONS.mortgage.province);
  const [extraMonthlyPayment, setExtraMonthlyPayment] = useState(String(DEFAULT_ASSUMPTIONS.mortgage.extraMonthlyPayment));
  useCalculatorEngagement('mortgage_calculator', [homePrice, downPayment, rate, amortization, frequency, province, extraMonthlyPayment, alternativeRate, qualifiesFor30Years]);

  const result = useMemo(() => {
    const safeHomePrice = Math.max(0, asNumber(homePrice));
    const safeDownPayment = Math.max(0, asNumber(downPayment));
    const safeRate = Math.max(0, asNumber(rate));
    const safeAmortization = Math.max(5, asNumber(amortization, 25));
    const safeExtraMonthlyPayment = Math.max(0, asNumber(extraMonthlyPayment));
    const principal = Math.max(0, safeHomePrice - safeDownPayment);
    const downPaymentPct = safeHomePrice > 0 ? safeDownPayment / safeHomePrice : 0;
    const minimumDownPayment = getMortgageMinimumDownPayment(safeHomePrice);
    const insurance = purchaseInsurance({ price: safeHomePrice, deposit: safeDownPayment, years: safeAmortization, qualifiesFor30Years, basePremium: getCmhcPremium(principal, safeHomePrice || 1) });
    const cmhcPremium = insurance.premium;
    const invalidInputs = [homePrice, downPayment, rate, extraMonthlyPayment].some(v => String(v).trim() === '' || !Number.isFinite(Number(v)) || Number(v) < 0) || safeRate > 30 || safeHomePrice > 50000000;
    const invalid = insurance.invalid || invalidInputs;
    const invalidReason = invalidInputs || safeHomePrice <= 0 || safeDownPayment > safeHomePrice ? 'Enter a valid positive home price, down payment no greater than the price, nonnegative prepayment and a rate between 0% and 30%.' : insurance.underMinimum ? `Down payment must be at least ${formatCurrency(minimumDownPayment)} for this purchase.` : insurance.unsupportedAmortization ? 'An insured 30-year mortgage requires a qualifying first-time buyer or newly built home. Confirm eligibility or select 25 years or less.' : '';
    const insuredMortgage = principal + cmhcPremium;
    const months = safeAmortization * 12;
    const baseMonthlyPayment = getMortgagePayment(insuredMortgage, safeRate, months);
    const frequencyDetails = getPaymentFrequencyDetails(frequency, baseMonthlyPayment);
    const monthlyPaymentForSchedule = baseMonthlyPayment + safeExtraMonthlyPayment + frequencyDetails.annualExtraEquivalent / 12;
    const stressRate = getMortgageStressTestRate(safeRate);
    const stressPayment = getMortgagePayment(insuredMortgage, stressRate, months);
    const landTransferTax = getLandTransferTax(safeHomePrice, province);
    const closingCosts = landTransferTax + MORTGAGE_RULES.defaultLegalAndTitleCost + MORTGAGE_RULES.defaultInspectionCost;

    const standardSchedule = simulateMortgage(insuredMortgage, safeRate, baseMonthlyPayment, months);
    const activeSchedule = simulateMortgage(insuredMortgage, safeRate, monthlyPaymentForSchedule, months);
    const yearsSaved = Math.max(0, (standardSchedule.payoffMonth - activeSchedule.payoffMonth) / 12);
    const interestSaved = Math.max(0, standardSchedule.totalInterest - activeSchedule.totalInterest);
    const rateShockIncrease = stressPayment - baseMonthlyPayment;

    let interpretation = 'The payment looks workable on paper, but the decision still depends on your closing-cost cash, renewal risk, and whether the home fits the rest of your plan.';
    if (safeHomePrice > 0 && safeDownPayment < minimumDownPayment) {
      interpretation = 'The down payment entered is below the usual minimum for this purchase price. Before comparing lenders or rates, the first decision is whether the purchase structure itself is realistic.';
    } else if (downPaymentPct < 0.2) {
      interpretation = 'This is an insured-mortgage scenario. The lower upfront cash requirement helps, but it also adds mortgage insurance and usually limits how much amortization flexibility you have.';
    } else if (rateShockIncrease > 500) {
      interpretation = 'The stress-tested payment is materially higher than the contract-rate payment. That usually means approval is more sensitive to debt ratios, and a slightly cheaper home can create a much safer budget.';
    } else if (yearsSaved >= 2) {
      interpretation = 'The extra payment strategy is doing real work here. Even modest recurring prepayments can shorten the amortization and reduce interest without changing the home itself.';
    }

    return {
      invalid, invalidReason, insured: insurance.insured,
      downPaymentPct,
      minimumDownPayment,
      cmhcPremium,
      insuredMortgage,
      baseMonthlyPayment,
      frequencyDetails,
      monthlyPaymentForSchedule,
      stressRate,
      stressPayment,
      rateShockIncrease,
      landTransferTax,
      closingCosts,
      standardSchedule,
      activeSchedule,
      yearsSaved,
      interestSaved,
      interpretation,
      totalInterest: activeSchedule.totalInterest,
      payoffYears: activeSchedule.payoffMonth / 12,
      finalMonthlyBuffer: Math.max(0, stressPayment - baseMonthlyPayment),
    };
  }, [amortization, downPayment, extraMonthlyPayment, frequency, homePrice, province, rate, qualifiesFor30Years]);

  // Same insured balance and amortization; rate alone changes in this side-by-side comparison.
  const alternativeMonthly = getMortgagePayment(result.insuredMortgage, Math.max(0, asNumber(alternativeRate)), Math.max(5, asNumber(amortization, 25)) * 12);
  const alternativeInterest = simulateMortgage(result.insuredMortgage, Math.max(0, asNumber(alternativeRate)), alternativeMonthly, Math.max(5, asNumber(amortization, 25)) * 12).totalInterest;
  const comparisonBaseInterest = result.standardSchedule.totalInterest;

  const chartData = {
    labels: result.standardSchedule.labels,
    datasets: [
      {
        label: 'Standard balance path',
        data: result.standardSchedule.values,
        borderColor: '#94a3b8',
        backgroundColor: 'rgba(148, 163, 184, 0.08)',
        tension: 0.3,
        pointRadius: 2,
      },
      {
        label: 'Your balance path',
        data: result.activeSchedule.values,
        borderColor: '#137B70',
        backgroundColor: 'rgba(19, 123, 112, 0.12)',
        fill: true,
        tension: 0.3,
        pointRadius: 2,
      },
    ],
  };

  return (
    <main className="eft-calculator-page eft-workspace mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
      <SEO
        title="Mortgage Calculator Canada 2026: Payments, CMHC & Stress Test"
        description="Free Canadian mortgage payment calculator for 2026. Compare monthly or biweekly payments, down payments, CMHC insurance, closing costs and rate stress tests."
        canonical="https://easyfinancetools.com/tools/mortgage-calculator"
      />
      <ToolPageSchema
        name="Mortgage Calculator Canada 2026"
        description="Canadian mortgage planning tool for payment math, CMHC, stress-test context, closing costs, and payoff scenarios."
        canonical="https://easyfinancetools.com/tools/mortgage-calculator"
        category="FinanceApplication"
      />

      <header className="mb-7 max-w-4xl">
          <div className="mb-5 inline-flex rounded-full bg-slate-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-secondary dark:bg-slate-800">
            Mortgage planning for Canadian buyers
          </div>
          <h1 className="eft-display text-3xl font-extrabold text-primary dark:text-white sm:text-4xl md:text-5xl">Mortgage payment calculator</h1>
          <p className="mt-4 max-w-3xl text-lg text-slate-600 dark:text-slate-300">
            Estimate your payment, interest and closing costs, then compare mortgage rates and stress-test pressure.
          </p>

      </header>
      <a href="#mortgage-quick-results" className="focus-ring mb-5 flex items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-primary dark:border-teal-900 dark:bg-teal-950/40 dark:text-white lg:hidden">
        <span><span className="block text-xs font-semibold">{result.frequencyDetails.label} estimate</span><strong className="eft-metric mt-1 block text-xl">{result.invalid ? 'Check inputs' : formatCurrency(result.frequencyDetails.scheduledPayment,0)}</strong></span>
        <span className="shrink-0 font-bold text-secondary">See results ↓</span>
      </a>
      <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(350px,.84fr)]" aria-label="Mortgage calculator inputs and results">
        <aside className="eft-surface h-fit p-5 sm:p-7">
          <h2 className="text-xl font-bold text-primary dark:text-accent">Start with your mortgage numbers</h2>
          <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
            Enter the home price, down payment and rate to update the estimate.
          </p>

          <div className="mt-6 space-y-5">
            <InputField label="Home price" value={homePrice} onChange={(event) => setHomePrice(parseNumericInput(event.target.value))} step="1000" min="0" suffix="CAD" />
            <InputField
              label="Down payment"
              value={downPayment}
              onChange={(event) => setDownPayment(parseNumericInput(event.target.value))}
              step="1000"
              min="0"
              suffix="CAD"
              helpText="If you are still building the down payment, compare this page with your FHSA and TFSA plan before deciding what is realistic."
            />
            <InputField label="Quoted rate" value={rate} onChange={(event) => setRate(parseNumericInput(event.target.value))} step="0.05" min="0" suffix="%" />
            <SelectField
              label="Amortization"
              value={amortization}
              onChange={(event) => setAmortization(Number(event.target.value))}
              options={[5, 10, 15, 20, 25, 30].map((item) => ({ value: item, label: `${item} years` }))}
            />
            {result.insured && amortization === 30 ? <label className="flex items-start gap-3 text-sm"><input id="mortgage-30-year-eligibility" type="checkbox" checked={qualifiesFor30Years} onChange={e=>setQualifiesFor30Years(e.target.checked)} className="mt-1"/>I confirm a qualifying first-time buyer or newly built home for insured 30-year amortization. A 0.20 percentage-point insurance surcharge applies; lender eligibility must be verified.</label> : null}
            <SelectField
              label="Province"
              value={province}
              onChange={(event) => setProvince(event.target.value)}
              options={Object.entries(HOUSING_PROVINCE_DETAILS).map(([value, item]) => ({ value, label: item.label }))}
              helpText="Used for land transfer tax planning. Municipal taxes, rebates, and product-specific rules can still change the real closing number."
            />

            <details className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900">
              <summary className="cursor-pointer text-sm font-bold text-primary dark:text-white">More payment options (frequency and prepayments)</summary>
              <div className="mt-4 space-y-5">
            <SelectField
              label="Payment frequency"
              value={frequency}
              onChange={(event) => setFrequency(event.target.value)}
              options={[
                { value: 'monthly', label: 'Monthly' },
                { value: 'biweekly', label: 'Bi-weekly' },
                { value: 'accelerated', label: 'Accelerated bi-weekly' },
                { value: 'weekly', label: 'Weekly' },
              ]}
            />
            <InputField
              label="Extra monthly prepayment"
              value={extraMonthlyPayment}
              onChange={(event) => setExtraMonthlyPayment(parseNumericInput(event.target.value))}
              step="50"
              min="0"
              suffix="CAD"
              helpText="Use this for recurring prepayments. Accelerated bi-weekly is modeled separately as one extra monthly payment per year."
            />
              </div>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Payment frequency and prepayments change the schedule and total interest. Expand to compare them.</p>
            </details>
          </div>
        </aside>
        <div id="mortgage-quick-results" className="eft-surface scroll-mt-24 p-5 sm:p-7 lg:sticky lg:top-24" aria-label="Estimated mortgage results" aria-live="polite">
          <p className="eft-eyebrow">LIVE PAYMENT ESTIMATE · CAD</p>
          <h2 className="mt-2 text-xl font-extrabold text-primary dark:text-white">Payment, borrowing cost, and rate pressure</h2>
          {result.invalid ? <p role="alert" className="mt-4 rounded-xl border border-amber-300 p-4 text-sm font-semibold">{result.invalidReason}</p> : <><div className="mt-4 grid gap-3">
            <MetricCard
              label={result.frequencyDetails.label}
              value={formatCurrency(result.frequencyDetails.scheduledPayment, 0)}
              hint={`Mortgage balance including insurance: ${formatCurrency(result.insuredMortgage)}`}
              tone="primary"
            />
            <MetricCard
              label="Total interest"
              value={formatCurrency(result.totalInterest)}
              hint={`Projected payoff in about ${result.payoffYears.toFixed(1)} years.`}
            />
            <MetricCard
              label="Closing-cost estimate"
              value={formatCurrency(result.closingCosts)}
              hint={`Land transfer tax in ${HOUSING_PROVINCE_DETAILS[province]?.label || 'your province'}: ${formatCurrency(result.landTransferTax)}`}
              tone="warning"
            />
            <MetricCard
              label="Stress-test payment"
              value={formatCurrency(result.stressPayment)}
              hint={`Qualifying rate used: ${formatPercent(result.stressRate, 2)}`}
              tone="success"
            />
          </div>
          <p className="mt-4 text-xs leading-6 text-slate-600 dark:text-slate-300">Planning estimate only. Closing costs exclude sales tax on mortgage insurance premiums. Qualifying-rate treatment and insurance depend on lender, province, product and borrower eligibility.</p>
          <a href="#mortgage-rate-comparison" className="focus-ring mt-4 inline-flex min-h-11 items-center text-sm font-bold text-secondary hover:underline">Compare mortgage rates ↓</a></>}
        </div>
      </section>
      {!result.invalid && <section id="mortgage-in-depth" className="mt-10 scroll-mt-24" aria-label="Mortgage methodology and detailed analysis">
        <div className="mb-6 border-b border-slate-200 pb-5 dark:border-slate-700">
          <p className="eft-eyebrow">UNDERSTAND YOUR PAYMENT</p>
          <h2 className="mt-1 text-2xl font-extrabold text-primary dark:text-white">Down payments, mortgage insurance and rate comparisons</h2>
          <ToolByline lastUpdated={CONTENT_LAST_REVIEWED} reviewer="Reviewed against Canadian mortgage rules" />
        </div>
        <section aria-labelledby="mortgage-helpful-questions" className="eft-surface mb-6 p-5 sm:p-7">
          <p className="eft-eyebrow">BEYOND THE PAYMENT</p>
          <h3 id="mortgage-helpful-questions" className="mt-2 text-xl font-extrabold text-primary dark:text-white">How much mortgage can you afford in Canada?</h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
            A mortgage payment estimate tells you what the borrowed amount may cost; it does not tell you what a lender will approve.
            Compare your down payment, debt payments, property taxes and other housing costs before choosing a home price.
          </p>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <h4 className="font-bold text-primary dark:text-white">CMHC insurance and down payment</h4>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">If you put down less than 20% on an eligible purchase, mortgage default insurance usually applies. This tool includes a simplified premium in the loan estimate.</p>
              <TrackedLink articleSlug="mortgage_calculator" ctaLabel="cmhc_to_fhsa" to="/tools/fhsa-calculator" className="mt-3 inline-block text-sm font-bold text-secondary hover:underline">Plan a first-home down payment →</TrackedLink>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <h4 className="font-bold text-primary dark:text-white">Mortgage qualification versus payment</h4>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">The stress-test figure is a planning benchmark, not preapproval. Income, debts, property costs and lender policy can change your available borrowing amount.</p>
              <TrackedLink articleSlug="mortgage_calculator" ctaLabel="payment_to_affordability" to="/tools/mortgage-affordability-calculator" className="mt-3 inline-block text-sm font-bold text-secondary hover:underline">Check mortgage affordability →</TrackedLink>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <h4 className="font-bold text-primary dark:text-white">Biweekly payments and prepayments</h4>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Changing payment frequency or making permitted extra payments can reduce interest, but the impact depends on your mortgage terms and allowed prepayment privileges.</p>
              <TrackedLink articleSlug="mortgage_calculator" ctaLabel="calculator_to_prepayment_guide" to="/blog/pay-off-mortgage-faster-canada" className="mt-3 inline-block text-sm font-bold text-secondary hover:underline">Read the prepayment guide →</TrackedLink>
            </div>
          </div>
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">This calculator omits some municipal taxes and rebates, property-tax cash flow and lender-specific fees. Confirm figures with your lender and local authorities.</p>
        </section>
          <div className="mt-6">
            <EducationalDisclaimer />
            <OfficialSourceNote
              body="Mortgage payments, insurance, and qualification context should be checked against official Canadian consumer guidance and lender documents."
              sources={[mortgageOfficialSources[0], mortgageOfficialSources[2], mortgageOfficialSources[3]]}
            />
            <ContributorReviewBox className="mt-4" />
            <SourceVerificationBlock
              className="mt-4"
              lastUpdated={CONTENT_LAST_REVIEWED}
              sources={[mortgageOfficialSources[0], mortgageOfficialSources[2], mortgageOfficialSources[3]]}
              checked={["Mortgage payment and stress-test caveats", "CMHC insurance source reference", "Closing-cost limitation wording", "Related affordability links"]}
              limitations={["Final approval depends on lender underwriting, credit profile, property details, and current product rules.", "The calculator does not replace a lender quote, mortgage broker review, or legal closing-cost statement."]}
            />
            <CalculatorDecisionCheck className="mt-4" />
          </div>



          <section id="mortgage-rate-comparison" className="eft-surface scroll-mt-24 mt-6 p-5 sm:p-7">
            <h2 className="text-xl font-bold text-primary dark:text-accent">Compare two mortgage rates</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Both scenarios use the same principal and amortization, with standard monthly payments and no prepayments. Taxes, insurance, closing costs and renewal changes are excluded from this comparison.</p>
            <label htmlFor="alternative-mortgage-rate" className="mt-4 block text-sm font-semibold">Scenario B annual mortgage interest rate (%)</label>
            <input id="alternative-mortgage-rate" value={alternativeRate} type="number" min="0" max="30" step="0.1" onChange={e=>setAlternativeRate(parseNumericInput(e.target.value))} className="mt-2 w-full max-w-xs rounded-lg border border-slate-300 p-3 dark:border-slate-600 dark:bg-slate-900" />
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900">
                <p className="text-xs font-semibold uppercase text-slate-500">Scenario A · {Number(asNumber(rate)).toFixed(2)}%</p>
                <p className="mt-2 text-2xl font-bold text-primary dark:text-accent">{formatCurrency(result.baseMonthlyPayment)}/month</p>
                <p className="mt-2 text-sm">Lifetime interest: {formatCurrency(comparisonBaseInterest)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900">
                <p className="text-xs font-semibold uppercase text-slate-500">Scenario B · {Number(asNumber(alternativeRate)).toFixed(2)}%</p>
                <p className="mt-2 text-2xl font-bold text-primary dark:text-accent">{formatCurrency(alternativeMonthly)}/month</p>
                <p className="mt-2 text-sm">Lifetime interest: {formatCurrency(alternativeInterest)}</p>
              </div>
            </div>
            <p className="mt-4 text-sm font-semibold">Scenario B monthly payment difference: {formatCurrency(alternativeMonthly - result.baseMonthlyPayment)} (signed difference) · Lifetime interest difference: {formatCurrency(alternativeInterest - comparisonBaseInterest)}.</p>
          </section>

          <InlineSourceTrust
            label="Mortgage rule references"
            note="Stress-test, mortgage-insurance, and rate-context notes reference Canadian consumer and housing sources."
            sources={[mortgageOfficialSources[0], mortgageOfficialSources[2]]}
          />

          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            <WhyThisToolExists>
              This tool exists because the payment is only one part of a Canadian mortgage decision. Insurance, closing costs, renewal risk, and prepayment behaviour can change the real pressure.
            </WhyThisToolExists>
            <WhatCanBreakThisEstimate>
              Lender underwriting, property tax, condo fees, insurance, penalties, rate holds, and renewal rates can make a real offer differ from this estimate.
            </WhatCanBreakThisEstimate>
            <StressTestYourInputs>
              Increase the rate by one or two points and lower the amortization. If the budget breaks quickly, the listing price may be doing too much work.
            </StressTestYourInputs>
          </div>

          <CalculatorResultGuidance
            className="mt-8"
            whatThisResultMeans={`This estimate may help you compare the scheduled payment, stress-tested payment, closing-cost cash, and insurance impact before deciding whether this home price is realistic.`}
            assumptions={[
              `Home price is ${formatCurrency(asNumber(homePrice))} with a ${formatCurrency(asNumber(downPayment))} down payment.`,
              `Payment math uses a ${formatPercent(asNumber(rate), 2)} quoted rate and ${amortization}-year amortization.`,
              `Closing costs include land transfer tax estimates plus standard legal/title and inspection assumptions.`,
            ]}
            canadianTaxCaveat="Mortgage approval depends on lender underwriting, debt ratios, credit profile, property details, and current qualification rules. This calculator is an educational estimate only."
            sources={[mortgageOfficialSources[0], mortgageOfficialSources[2], mortgageOfficialSources[3]]}
            relatedCalculator={{ label: 'Mortgage Affordability Calculator', href: '/tools/mortgage-affordability-calculator' }}
            nextStepLinks={[
              { label: 'Review the mortgage affordability reality check', href: '/blog/mortgage-affordability-reality-check-canada' },
              { label: 'Compare rent vs buy tradeoffs', href: '/blog/rent-vs-buy-canada' },
            ]}
          />

          <RelatedContent
            className="mt-8"
            title="Related mortgage decisions"
            intro="Use these next if the payment estimate looks possible but the approval or buying decision still needs pressure-testing."
            items={[
              { type: 'calculator', title: 'Mortgage Affordability Calculator', href: '/tools/mortgage-affordability-calculator', body: 'Estimate a purchase-price range from income, debts, down payment, and stress-test assumptions.' },
              { type: 'guide', title: 'Mortgage affordability reality check', href: '/blog/mortgage-affordability-reality-check-canada', body: 'Understand why approval can be based on a higher qualifying rate than the contract rate.' },
              { type: 'guide', title: 'Rent vs buy in Canada', href: '/blog/rent-vs-buy-canada', body: 'Compare ownership costs against flexibility and opportunity cost.' },
            ]}
            trackingContext="mortgage_calculator_related_content"
          />

          <div className="surface-card mt-8 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-primary dark:text-accent">Balance path and payoff tradeoff</h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Compare the standard amortization path against the payment plan you entered.
                </p>
              </div>
              <div className="rounded-full bg-slate-100 px-4 py-1.5 text-sm font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                Interest saved vs standard: {formatCurrency(result.interestSaved)}
              </div>
            </div>

            <div className="mt-6">
              <Line
                data={chartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'bottom' },
                    tooltip: {
                      callbacks: {
                        label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(Number(ctx.raw))}`,
                      },
                    },
                  },
                  scales: {
                    y: {
                      ticks: {
                        callback: (value) => formatCurrency(Number(value)),
                      },
                    },
                  },
                }}
                height={320}
              />
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="surface-card p-5">
              <p className="text-sm font-semibold text-primary dark:text-accent">Plain-English interpretation</p>
              <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{result.interpretation}</p>
            </div>
            <div className="surface-card p-5">
              <p className="text-sm font-semibold text-primary dark:text-accent">Down-payment position</p>
              <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                You are putting down {formatPercent(result.downPaymentPct * 100)}. The usual minimum for this purchase price is {formatCurrency(result.minimumDownPayment)}.
              </p>
            </div>
            <div className="surface-card p-5">
              <p className="text-sm font-semibold text-primary dark:text-accent">Rate-shock reminder</p>
              <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                Qualifying at the stress-test rate adds about {formatCurrency(result.finalMonthlyBuffer)} to the payment benchmark versus the contract-rate payment.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-4">
            <ResultInsightCard title="Affordability is about pressure, not only payment size" tone="blue">
              <p>
                The contract payment is the starting point. The stronger decision check is whether the payment still works after closing costs, stress-test pressure, renewal risk, property tax, insurance, repairs, and loss of flexibility are considered together.
              </p>
            </ResultInsightCard>
            <ScenarioBreakdown
              title="What this mortgage result is really comparing"
              rows={[
                {
                  label: 'Regular payment',
                  value: formatCurrency(result.frequencyDetails.scheduledPayment),
                  body: 'The scheduled payment based on the frequency and mortgage assumptions entered.',
                },
                {
                  label: 'Stress-test pressure',
                  value: formatCurrency(result.rateShockIncrease),
                  body: 'Extra monthly payment benchmark between the contract-rate payment and stress-test payment.',
                },
                {
                  label: 'Interest saved',
                  value: formatCurrency(result.interestSaved),
                  body: 'Estimated interest reduction from the extra-payment and frequency assumptions.',
                },
              ]}
            />
            <OptimizationTips
              title="Ways to stress-test the mortgage decision"
              items={[
                { title: 'Run a lower-price scenario', body: 'A slightly cheaper home can improve approval room, emergency cash, and renewal resilience more than a tiny rate change.' },
                { title: 'Keep closing cash separate', body: 'Down payment is not the only cash need. Land transfer tax, legal costs, moving costs, inspections, and repairs can matter immediately.' },
                { title: 'Compare amortization tradeoffs', body: 'A longer amortization can lower the payment but may increase total interest and extend risk into future renewals.' },
                { title: 'Link it to FHSA planning', body: 'If the home goal is still being funded, compare the mortgage result with FHSA room and timing before locking the purchase path.' },
              ]}
            />
          </div>

          <section className="eft-surface mt-10 p-5 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">2026 mortgage checklist</p>
            <h2 className="mt-2 text-2xl font-bold text-primary dark:text-accent">Use the payment result as a decision checkpoint</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[
                'Confirm that your down payment clears the minimum and still leaves emergency cash after closing costs.',
                'Model the mortgage again at a slightly higher renewal rate before deciding the payment is comfortable.',
                'Check whether accelerated payments or a small recurring prepayment improve the plan more than stretching the amortization.',
                'Compare the ownership plan against FHSA, TFSA, and rent-vs-buy alternatives before treating the home as the only goal.',
              ].map((item) => (
                <div key={item} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
                  {item}
                </div>
              ))}
            </div>
          </section>

          <section className="mt-10 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-gray-800">
              <h2 className="text-xl font-bold text-primary dark:text-accent">How this mortgage tool works</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                It estimates the insured mortgage balance, converts the quoted Canadian rate into an effective monthly rate, and projects the payment path over the chosen amortization.
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-gray-800">
              <h2 className="text-xl font-bold text-primary dark:text-accent">When this is most useful</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                Use it when you are close to a purchase decision, comparing down-payment sizes, or trying to understand whether faster payments matter more than negotiating a slightly lower rate.
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-gray-800">
              <h2 className="text-xl font-bold text-primary dark:text-accent">Common mistakes</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                Buyers often focus on the contract-rate payment and ignore closing costs, insurance premiums, renewal risk, and the fact that the stress test may still limit approval even if the monthly payment looks manageable.
              </p>
            </div>
          </section>

          <div className="mt-10 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-gray-800">
            <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-700">
              <h2 className="text-2xl font-bold text-primary dark:text-accent">Year-by-year balance view</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">A quick way to see how slowly early principal falls and why prepayments can matter.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-900/60">
                  <tr>
                    <th className="px-6 py-3 font-semibold text-slate-600 dark:text-slate-300">Year</th>
                    <th className="px-6 py-3 font-semibold text-slate-600 dark:text-slate-300">Remaining balance</th>
                    <th className="px-6 py-3 font-semibold text-slate-600 dark:text-slate-300">Cumulative interest</th>
                  </tr>
                </thead>
                <tbody>
                  {result.activeSchedule.yearlyBreakdown.map((row) => (
                    <tr key={row.year} className="border-t border-slate-100 dark:border-slate-700">
                      <td className="px-6 py-3 text-slate-700 dark:text-slate-200">Year {row.year}</td>
                      <td className="px-6 py-3 text-slate-700 dark:text-slate-200">{formatCurrency(row.balance)}</td>
                      <td className="px-6 py-3 text-slate-700 dark:text-slate-200">{formatCurrency(row.totalInterest)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
      </section>}

      <CalculatorCaseStudy
        title="Ontario buyer testing a $650,000 purchase before talking to a lender"
        scenario="A buyer is considering a $650,000 home with a $65,000 down payment, 25-year amortization, and a 5.0% fixed-rate assumption. They want to know whether the payment, CMHC insurance, and closing costs still fit the household plan."
        inputs={[
          'Province: Ontario',
          'Purchase price: $650,000',
          'Down payment: $65,000',
          'Rate and amortization: 5.0% over 25 years',
        ]}
        result="The calculator estimates the mortgage payment, insured-mortgage impact, land transfer tax, and total interest path."
        interpretation="The payment is only one part of affordability. If closing cash or stress-test pressure is tight, the next step is the affordability tool rather than simply shopping for a slightly lower rate."
        limitation="Real approvals depend on credit, debts, property type, lender rules, insurance eligibility, municipal taxes, and exact closing costs."
      />

      <MethodologyPanel
        title="How this mortgage planner works"
        updated={CONTENT_LAST_REVIEWED}
        summary="This page uses Canadian semi-annual mortgage-rate math, a simplified insured-mortgage premium estimate, province-level land transfer tax rules, and a payment-path simulation to show how the mortgage behaves over time."
        assumptions={[
          'Fixed-rate mortgage math is converted to an effective monthly rate using a semi-annual compounding convention.',
          'Mortgage insurance is estimated using a simplified premium schedule and is only applied when the down payment is below 20% and the purchase is within insurable limits. Eligible insured amortizations over 25 years add 0.20 percentage points to the premium rate.',
          'Closing costs include provincial land transfer tax, a default legal/title estimate, and a basic home-inspection estimate. Municipal transfer taxes, insurance-premium sales taxes and rebates are not modeled here.',
          'The stress-test comparison uses the greater of the contract rate plus 2% or the 5.25% minimum qualifying rate.',
        ]}
        sources={[
          { label: 'CMHC: Mortgage loan insurance for consumers', href: 'https://www.cmhc-schl.gc.ca/consumers/home-buying/mortgage-loan-insurance-for-consumers/what-is-cmhc-mortgage-loan-insurance' },
          { label: 'OSFI Guideline B-20: Residential mortgage underwriting practices and procedures', href: 'https://www.osfi-bsif.gc.ca/en/guidance/guidance-library/residential-mortgage-underwriting-practices-procedures-guideline-b-20' },
          { label: 'Government of Canada: Making mortgages more affordable', href: 'https://www.canada.ca/en/department-finance/news/2024/09/delivering-the-boldest-mortgage-reforms-in-decades.html' },
        ]}
        note="Educational planning estimate only. Always confirm lender-specific rates, underwriting, and closing-cost details before making an offer."
      />

      <SourceList
        title="Official mortgage sources to verify"
        intro="Use these Canadian mortgage references to confirm insurance, affordability, rate, and consumer-protection context before relying on a payment estimate."
        sources={mortgageOfficialSources}
      />

      <ReferenceSection
        title="Sources and review notes"
        intro="These are the first places to verify if you are using the result for a real purchase decision or a content update."
        references={[
          {
            label: 'CMHC mortgage insurance rules',
            body: 'Use this to verify insured-mortgage eligibility, premium treatment, and home-buyer guidance.',
            href: 'https://www.cmhc-schl.gc.ca/',
          },
          {
            label: 'OSFI stress-test guidance',
            body: 'Useful when checking how approval may differ from the contract-rate payment you see in the tool.',
            href: 'https://www.osfi-bsif.gc.ca/',
          },
          {
            label: 'Provincial and municipal closing-cost rules',
            body: 'Land transfer tax, rebates, and municipal treatment can change the cash needed to close.',
          },
          {
            label: 'Lender or broker quote sheet',
            body: 'This is the real-world check for posted rate, discount, product restrictions, and prepayment privileges.',
          },
        ]}
        note="If you publish lender examples, product names, or province-specific closing-cost guides, refresh them manually before shipping content updates."
      />

      <ActionableNextSteps
        toolName="mortgage_payment_decision_tool"
        title="Use the payment estimate to choose the right next move"
        intro="The best next step usually depends on whether the bottleneck is the payment itself, the down payment, or the stress-test approval margin."
        meaning={result.invalid ? result.invalidReason : result.interpretation}
        steps={[
          'If the closing-cost number is the blocker, revisit FHSA, TFSA, or cash-management planning before stretching for the home price.',
          'If the stress-test payment is the blocker, run the affordability tool before you keep rate-shopping.',
          'If the payment is comfortable but interest is heavy, test a recurring prepayment or accelerated schedule before taking a longer amortization.',
        ]}
        actions={[
          {
            href: '/tools/mortgage-affordability-calculator',
            title: 'Check approval range next',
            body: 'Move from payment math into income, debt-ratio, and stress-test qualification planning.',
            ctaLabel: 'mortgage_affordability_next',
          },
          {
            href: '/tools/rent-vs-buy',
            title: 'Compare owning against renting',
            body: 'Use the home and payment assumptions here inside a richer rent-vs-buy decision workflow.',
            ctaLabel: 'rent_vs_buy_next',
          },
          {
            href: '/tools/fhsa-calculator',
            title: 'Pressure-test the down-payment plan',
            body: 'If the payment works but the cash to close is tight, compare the purchase against your FHSA strategy.',
            ctaLabel: 'fhsa_next',
          },
        ]}
        referral={{
          placement: 'mortgage_tool_next_steps',
          badge: 'Optional next step',
          title: 'Compare account options after the affordability check',
          highlight: 'account options',
          description: 'If the purchase is not immediate, compare FHSA, TFSA, and cash options for the down payment before stretching for the home today.',
          details: 'Provider terms, promotions, eligibility, and fees can change. Verify details with the provider before opening or funding an account.',
          fitHeading: 'Why this may fit',
          fitPoints: [
            'Useful if you still need to grow the down payment before buying.',
            'Works better after a real savings plan, not as a reason to rush into an account.',
          ],
          buttonLabel: 'Review provider details',
        }}
      />

      <FAQ items={MORTGAGE_FAQS} />
    </main>
  );
}
